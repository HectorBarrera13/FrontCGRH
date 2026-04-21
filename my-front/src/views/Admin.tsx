import { useCallback, useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import PageTitle from "../components/PageTitle";
import UploadCard from "../components/UploadCard";
import SearchBar from "../components/SearchBar";

// ─── Types ────────────────────────────────────────────────────────────────────

type FileItem = {
  id: number;
  name: string;
  date: string;
  status: "pending" | "processing" | "completed" | "error" | "rolled_back";
  recordsDeleted?: number;
};

type UploadApiItem = {
  id: number;
  file_name?: string;
  date?: string;
  created_at?: string;
  status?: string;
};

type UploadErrorItem = {
  row?: number;
  employee_number?: string;
  file?: string;
  error: string;
};

type PayrollRecordItem = {
  id: number;
  folio: string;
  employee_number?: string;
  employee_name?: string;
  payment_date?: string;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS = [
  {
    id: "cfdi",
    label: "CFDI",
    color: "#EC4899",
    bg: "#FDF2F8",
    accept: ".pdf,.xml",
  },
  {
    id: "far",
    label: "FAR",
    color: "#6366F1",
    bg: "#EEF2FF",
    accept: ".xlsx,.xls",
  },
  {
    id: "caja_ahorro",
    label: "Caja de ahorro",
    color: "#14B8A6",
    bg: "#F0FDFA",
    accept: ".xlsx,.xls",
  },
  {
    id: "fondo_vivienda",
    label: "Fondo de vivienda",
    color: "#F59E0B",
    bg: "#FFFBEB",
    accept: ".csv,.txt",
  },
  {
    id: "empleados",
    label: "Empleados",
    color: "#3FD1CF",
    bg: "#FFFBEB",
    accept: ".csv,.txt",
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

// Mapeo de roles admin a tabs permitidos
const ROLE_TAB_MAP: Record<string, TabId> = {
  Admin_CFDI: "cfdi",
  Admin_FAR: "far",
  Admin_Caja: "caja_ahorro",
  Admin_Vivienda: "fondo_vivienda",
  Admin_Empleados: "empleados",
};

const useAuth = (): { activeRole: string } => ({ activeRole: "Coordinador" });

const MOCK_UPLOADS: Record<TabId, UploadApiItem[]> = {
  cfdi: [
    {
      id: 1001,
      file_name: "CFDI_MARZO_2026.xml",
      date: "2026-03-10",
      status: "completed",
    },
    {
      id: 1002,
      file_name: "CFDI_ABRIL_2026.pdf",
      date: "2026-04-09",
      status: "processing",
    },
  ],
  far: [
    {
      id: 2001,
      file_name: "FAR_Q1_2026.xlsx",
      date: "2026-04-02",
      status: "completed",
    },
  ],
  caja_ahorro: [
    {
      id: 3001,
      file_name: "CAJA_AHORRO_MARZO.xlsx",
      date: "2026-03-25",
      status: "completed",
    },
  ],
  fondo_vivienda: [
    {
      id: 4001,
      file_name: "VIVIENDA_BIMESTRE_2.csv",
      date: "2026-04-15",
      status: "error",
    },
  ],
  empleados: [
    {
      id: 5001,
      file_name: "EMPLEADOS_ACTIVOS_2026.csv",
      date: "2026-04-05",
      status: "completed",
    },
  ],
};

let mockPayrollStore: PayrollRecordItem[] = [
  {
    id: 1,
    folio: "NOM-2026-00031",
    employee_number: "1042",
    employee_name: "Juan Pérez García",
    payment_date: "2026-03-15",
  },
  {
    id: 2,
    folio: "NOM-2026-00032",
    employee_number: "1091",
    employee_name: "María López Ramírez",
    payment_date: "2026-03-30",
  },
  {
    id: 3,
    folio: "NOM-2026-00033",
    employee_number: "1117",
    employee_name: "Carlos Hernández Soto",
    payment_date: "2026-04-15",
  },
];

async function GetBenefitUploads(tab: TabId) {
  return {
    data: {
      data: {
        data: MOCK_UPLOADS[tab],
      },
    },
  };
}

async function SearchPayrollRecords(params: {
  folio?: string;
  employee_number?: string;
  per_page: number;
}) {
  const query = (params.folio || params.employee_number || "").toLowerCase();
  const filtered = mockPayrollStore.filter((item) => {
    const inFolio = item.folio.toLowerCase().includes(query);
    const inEmployee = (item.employee_number || "")
      .toLowerCase()
      .includes(query);
    return inFolio || inEmployee;
  });

  return {
    data: {
      data: {
        data: filtered.map((item) => ({
          id: item.id,
          folio: item.folio,
          payment_date: item.payment_date,
          employee: {
            employee_number: item.employee_number,
            nombres: item.employee_name?.split(" ")[0],
            primer_apellido: item.employee_name?.split(" ")[1],
            segundo_apellido: item.employee_name?.split(" ")[2],
          },
        })),
      },
    },
  };
}

async function RollbackPayrollUpload(uploadId: number) {
  MOCK_UPLOADS.cfdi = MOCK_UPLOADS.cfdi.map((item) =>
    item.id === uploadId ? { ...item, status: "rolled_back" } : item,
  );
}

async function RollbackEmployeesUpload(uploadId: number) {
  MOCK_UPLOADS.empleados = MOCK_UPLOADS.empleados.map((item) =>
    item.id === uploadId ? { ...item, status: "rolled_back" } : item,
  );
}

async function RollbackBenefitsUpload(uploadId: number) {
  const tabs: TabId[] = ["far", "caja_ahorro", "fondo_vivienda"];
  tabs.forEach((tab) => {
    MOCK_UPLOADS[tab] = MOCK_UPLOADS[tab].map((item) =>
      item.id === uploadId ? { ...item, status: "rolled_back" } : item,
    );
  });
}

async function UploadPayrollFiles(files: File[]) {
  const file = files[0];
  const hasError = file?.name.toLowerCase().includes("error");
  MOCK_UPLOADS.cfdi = [
    {
      id: Date.now(),
      file_name: file.name,
      date: new Date().toISOString(),
      status: hasError ? "error" : "completed",
    },
    ...MOCK_UPLOADS.cfdi,
  ];

  return {
    data: {
      message: hasError
        ? "Carga procesada con errores."
        : "Archivo cargado exitosamente.",
      data: {
        errors: hasError
          ? [
              {
                row: 4,
                employee_number: "1042",
                file: file.name,
                error: "Formato inválido en el campo de importe.",
              },
            ]
          : [],
      },
    },
  };
}

async function UploadEmployeesFile(file: File) {
  const hasError = file.name.toLowerCase().includes("error");
  MOCK_UPLOADS.empleados = [
    {
      id: Date.now(),
      file_name: file.name,
      date: new Date().toISOString(),
      status: hasError ? "error" : "completed",
    },
    ...MOCK_UPLOADS.empleados,
  ];

  return {
    data: {
      message: hasError
        ? "Carga procesada con errores."
        : "Archivo cargado exitosamente.",
      data: {
        errors: hasError
          ? [
              {
                row: 2,
                employee_number: "1091",
                file: file.name,
                error: "RFC inválido.",
              },
            ]
          : [],
      },
    },
  };
}

async function UploadBenefitsFile(file: File, tab: TabId) {
  const hasError = file.name.toLowerCase().includes("error");
  MOCK_UPLOADS[tab] = [
    {
      id: Date.now(),
      file_name: file.name,
      date: new Date().toISOString(),
      status: hasError ? "error" : "completed",
    },
    ...MOCK_UPLOADS[tab],
  ];

  return {
    data: {
      message: hasError
        ? "Carga procesada con errores."
        : "Archivo cargado exitosamente.",
      data: {
        errors: hasError
          ? [
              {
                row: 5,
                employee_number: "1117",
                file: file.name,
                error: "No coincide el período de aportación.",
              },
            ]
          : [],
      },
    },
  };
}

async function DeletePayrollRecord(payrollId: number) {
  mockPayrollStore = mockPayrollStore.filter((item) => item.id !== payrollId);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAcceptLabel(accept: string): string {
  return accept.toUpperCase().replace(/\./g, "").replace(/,/g, " o ");
}

function formatDate(raw: string): string {
  return new Date(raw).toLocaleDateString("es-MX");
}

function normalizeUploadErrors(rawErrors: unknown[]): UploadErrorItem[] {
  return rawErrors
    .filter((item) => typeof item === "object" && item !== null)
    .map((item) => {
      const errorItem = item as Record<string, unknown>;
      return {
        row: typeof errorItem.row === "number" ? errorItem.row : undefined,
        employee_number:
          typeof errorItem.employee_number === "string"
            ? errorItem.employee_number
            : undefined,
        file: typeof errorItem.file === "string" ? errorItem.file : undefined,
        error:
          typeof errorItem.error === "string"
            ? errorItem.error
            : "Error desconocido.",
      };
    });
}

function buildErrorLogContent(
  tabLabel: string,
  errors: UploadErrorItem[],
  summary: string,
) {
  const header = [
    `Log de errores - ${tabLabel}`,
    `Fecha: ${new Date().toLocaleString("es-MX")}`,
    "",
    `Resumen: ${summary}`,
    `Total de errores: ${errors.length}`,
    "",
    "Detalle:",
  ];

  const details = errors.map((err, index) => {
    const line = index + 1;
    const rowText = err.row ? `Fila ${err.row}` : "Fila N/A";
    const employeeText = err.employee_number
      ? `Empleado ${err.employee_number}`
      : "Empleado N/A";
    const fileText = err.file ? `Archivo ${err.file}` : "Archivo N/A";
    return `${line}. ${rowText} | ${employeeText} | ${fileText} | ${err.error}`;
  });

  return [...header, ...details].join("\n");
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TabBar({
  activeTab,
  onChange,
  allowedTab,
}: {
  activeTab: TabId;
  onChange: (id: TabId) => void;
  allowedTab?: TabId;
}) {
  return (
    <div className="flex border-b border-gray-100 overflow-x-auto px-6">
      {TABS.map((t) => {
        const isDisabled = allowedTab && t.id !== allowedTab;
        return (
          <button
            key={t.id}
            onClick={() => !isDisabled && onChange(t.id)}
            disabled={isDisabled}
            className={`
              flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all whitespace-nowrap -mb-px
              ${
                isDisabled
                  ? "opacity-40 cursor-not-allowed text-gray-300 border-transparent"
                  : activeTab === t.id
                    ? "border-indigo-600 font-semibold text-gray-900 bg-gray-400/10"
                    : "border-transparent text-gray-400 hover:text-gray-700"
              }
            `}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: t.color }}
            />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function getStatusIcon(status: FileItem["status"]): React.ReactNode {
  switch (status) {
    case "completed":
      return <CheckCircle size={14} className="text-green-500" />;
    case "pending":
    case "processing":
      return <Clock size={14} className="text-blue-500" />;
    case "error":
      return <AlertCircle size={14} className="text-red-500" />;
    case "rolled_back":
      return <Trash2 size={14} className="text-gray-400" />;
    default:
      return null;
  }
}

function getStatusLabel(status: FileItem["status"]): string {
  switch (status) {
    case "completed":
      return "Completado";
    case "pending":
      return "Pendiente";
    case "processing":
      return "Procesando";
    case "error":
      return "Error";
    case "rolled_back":
      return "Revertido";
    default:
      return "Desconocido";
  }
}

function FileRow({
  file,
  tab,
  onRollback,
  isRollingBack,
}: {
  file: FileItem;
  tab: (typeof TABS)[number];
  onRollback: (id: number) => void;
  isRollingBack: boolean;
}) {
  const canRollback = file.status === "completed" && !isRollingBack;

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${
        file.status === "rolled_back"
          ? "border-gray-100 bg-gray-50"
          : "border-gray-100 hover:bg-gray-50"
      }`}
    >
      <FileText size={15} className="text-gray-300 shrink-0" />

      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-700 truncate">{file.name}</p>
        <p className="text-xs text-gray-400">{file.date}</p>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        {getStatusIcon(file.status)}
        <span>{getStatusLabel(file.status)}</span>
      </div>

      <span
        className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
        style={{ background: tab.bg, color: tab.color }}
      >
        {tab.label}
      </span>

      <button
        onClick={() => onRollback(file.id)}
        disabled={!canRollback}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg transition-colors shrink-0 ${
          canRollback
            ? "text-red-400 border border-red-100 hover:bg-red-50"
            : "text-gray-300 border border-gray-200 cursor-not-allowed bg-gray-50"
        }`}
        title={
          !canRollback
            ? "Solo se pueden revertir cargas completadas"
            : "Revertir carga"
        }
      >
        <Trash2 size={12} className="mr-0.5" />
        {isRollingBack ? "Revertiendo..." : "Revertir"}
      </button>
    </div>
  );
}

function FileList({
  files,
  loading,
  tab,
  onRollback,
  rollingBackId,
}: {
  files: FileItem[];
  loading: boolean;
  tab: (typeof TABS)[number];
  onRollback: (id: number) => void;
  rollingBackId: number | null;
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <p className="text-sm text-gray-400">Cargando historial...</p>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <FileText size={28} className="text-gray-200 mb-2" />
        <p className="text-sm text-gray-400">Sin archivos cargados</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {files.map((file) => (
        <FileRow
          key={file.id}
          file={file}
          tab={tab}
          onRollback={onRollback}
          isRollingBack={rollingBackId === file.id}
        />
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Admin() {
  const navigate = useNavigate();
  const { activeRole } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("far");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [rollingBackId, setRollingBackId] = useState<number | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmFileId, setConfirmFileId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadErrors, setUploadErrors] = useState<UploadErrorItem[]>([]);
  const [payrollSearch, setPayrollSearch] = useState("");
  const [searchingPayrolls, setSearchingPayrolls] = useState(false);
  const [payrollResults, setPayrollResults] = useState<PayrollRecordItem[]>([]);
  const [payrollSearchMessage, setPayrollSearchMessage] = useState("");
  const [deletingPayrollId, setDeletingPayrollId] = useState<number | null>(
    null,
  );

  // Validación de acceso: solo Coordinador y Admin_*
  useEffect(() => {
    if (activeRole !== "Coordinador" && !activeRole?.startsWith("Admin_")) {
      navigate("/");
    }
  }, [activeRole, navigate]);

  // Determinar el tab permitido según el rol
  const allowedTab = ROLE_TAB_MAP[activeRole!] as TabId | undefined;

  // Si es admin específico, forzar su tab
  useEffect(() => {
    if (allowedTab && activeTab !== allowedTab) {
      setActiveTab(allowedTab);
    }
  }, [allowedTab, activeTab]);

  const tab = TABS.find((t) => t.id === activeTab)!;

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await GetBenefitUploads(activeTab);
      const raw: UploadApiItem[] = res.data?.data?.data ?? [];

      setFiles(
        raw.map((item) => ({
          id: item.id,
          name: item.file_name ?? `Carga #${item.id}`,
          date: formatDate(
            item.date ?? item.created_at ?? new Date().toISOString(),
          ),
          status: (item.status || "pending") as FileItem["status"],
        })),
      );
    } catch (error) {
      console.error("Error cargando historial:", error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  // Fetch file history whenever the active tab changes
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (activeTab !== "cfdi") {
      setPayrollSearch("");
      setPayrollResults([]);
      setPayrollSearchMessage("");
      setSearchingPayrolls(false);
      return;
    }

    const query = payrollSearch.trim();

    if (query.length < 2) {
      setPayrollResults([]);
      setPayrollSearchMessage("");
      setSearchingPayrolls(false);
      return;
    }

    const debounce = setTimeout(async () => {
      setSearchingPayrolls(true);
      setPayrollSearchMessage("");

      try {
        const params: {
          folio?: string;
          employee_number?: string;
          per_page: number;
        } = { per_page: 20 };

        if (/^\d{1,5}$/.test(query)) {
          params.employee_number = query;
        } else {
          params.folio = query;
        }

        const response = await SearchPayrollRecords(params);
        const raw = response.data?.data?.data ?? [];

        const normalized: PayrollRecordItem[] = raw.map(
          (record: {
            id: number;
            folio?: string;
            payment_date?: string;
            employee?: {
              employee_number?: string;
              nombres?: string;
              primer_apellido?: string;
              segundo_apellido?: string;
            };
          }) => ({
            id: record.id,
            folio: record.folio ?? `Nómina #${record.id}`,
            payment_date: record.payment_date,
            employee_number: record.employee?.employee_number,
            employee_name: [
              record.employee?.nombres,
              record.employee?.primer_apellido,
              record.employee?.segundo_apellido,
            ]
              .filter(Boolean)
              .join(" "),
          }),
        );

        setPayrollResults(normalized);

        if (normalized.length === 0) {
          setPayrollSearchMessage("Sin resultados para la búsqueda actual.");
        }
      } catch (error) {
        console.error("Error buscando nóminas:", error);
        setPayrollResults([]);
        setPayrollSearchMessage("No se pudieron obtener los resultados.");
      } finally {
        setSearchingPayrolls(false);
      }
    }, 350);

    return () => clearTimeout(debounce);
  }, [activeTab, payrollSearch]);

  const handleRollbackClick = (id: number) => {
    setConfirmFileId(id);
    setShowConfirmModal(true);
  };

  const handleConfirmRollback = async () => {
    if (confirmFileId === null) return;

    setShowConfirmModal(false);
    setRollingBackId(confirmFileId);

    try {
      if (activeTab === "cfdi") {
        await RollbackPayrollUpload(confirmFileId);
      } else if (activeTab === "empleados") {
        await RollbackEmployeesUpload(confirmFileId);
      } else {
        await RollbackBenefitsUpload(confirmFileId);
      }

      // Actualizar el archivo en la lista
      setFiles((prev) =>
        prev.map((f) =>
          f.id === confirmFileId ? { ...f, status: "rolled_back" } : f,
        ),
      );
    } catch (error) {
      console.error("Error revertiendo carga:", error);
    } finally {
      setRollingBackId(null);
      setConfirmFileId(null);
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setUploadErrors([]);
    setUploadMessage("");

    try {
      let response;

      if (activeTab === "cfdi") {
        response = await UploadPayrollFiles([file]);
      } else if (activeTab === "empleados") {
        response = await UploadEmployeesFile(file);
      } else {
        response = await UploadBenefitsFile(file, activeTab);
      }

      const root = (response?.data ?? {}) as Record<string, unknown>;
      const payload =
        typeof root.data === "object" && root.data !== null
          ? (root.data as Record<string, unknown>)
          : root;
      const rawErrors = Array.isArray(payload.errors)
        ? payload.errors
        : Array.isArray(root.errors)
          ? (root.errors as unknown[])
          : [];

      const normalizedErrors = normalizeUploadErrors(rawErrors);
      setUploadErrors(normalizedErrors);
      setUploadMessage(
        (typeof root.message === "string" ? root.message : "") ||
          `Carga procesada. Registros con error: ${normalizedErrors.length}.`,
      );

      await loadHistory();
    } catch (error: unknown) {
      const apiError = error as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            errors?: unknown[];
            data?: { errors?: unknown[] };
          };
        };
      };

      const message =
        apiError.response?.data?.message ||
        apiError.response?.data?.error ||
        "No se pudo subir el archivo.";

      const fallbackErrors =
        apiError.response?.data?.data?.errors ||
        apiError.response?.data?.errors ||
        [];

      const normalizedErrors = Array.isArray(fallbackErrors)
        ? normalizeUploadErrors(fallbackErrors)
        : [];

      setUploadErrors(normalizedErrors);
      setUploadMessage(message);
      console.error("Error subiendo archivo:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadErrorLogTxt = () => {
    if (uploadErrors.length === 0) return;
    const content = buildErrorLogContent(
      tab.label,
      uploadErrors,
      uploadMessage,
    );
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `log_errores_${activeTab}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadErrorLogPdf = () => {
    if (uploadErrors.length === 0) return;
    handleDownloadErrorLogTxt();
  };

  const handleDeletePayroll = async (payrollId: number) => {
    const confirmDelete = window.confirm(
      "¿Seguro que deseas eliminar esta nómina? Esta acción no se puede deshacer.",
    );

    if (!confirmDelete) return;

    setDeletingPayrollId(payrollId);

    try {
      await DeletePayrollRecord(payrollId);
      setPayrollResults((prev) => prev.filter((item) => item.id !== payrollId));
      setPayrollSearchMessage("Nómina eliminada exitosamente.");
    } catch (error) {
      console.error("Error eliminando nómina:", error);
      setPayrollSearchMessage("No se pudo eliminar la nómina.");
    } finally {
      setDeletingPayrollId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageTitle title="Administración" />

      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-6 py-8">
          {/* Panel principal — ocupa todo el ancho */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header del panel */}
            <div className="px-6 pt-5 pb-4 border-b border-gray-50">
              <p className="text-base font-bold text-gray-900">
                Gestión de Archivos
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Sube y administra los archivos por tipo de beneficio
              </p>
            </div>

            {/* Tabs de navegación */}
            <TabBar
              activeTab={activeTab}
              onChange={setActiveTab}
              allowedTab={allowedTab}
            />

            {/* Cuerpo del tab activo: dos columnas */}
            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Columna izquierda — subir archivo (2/3) */}
              <div className="lg:col-span-2 flex flex-col gap-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Cargar archivo
                </p>
                <UploadCard
                  title={`Cargar archivo ${tab.label}`}
                  accept={tab.accept}
                  onUpload={handleUpload}
                  disabled={uploading}
                  onRemove={() => {
                    setUploadMessage("");
                    setUploadErrors([]);
                  }}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{ background: tab.bg }}
                    >
                      <Upload size={26} style={{ color: tab.color }} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700">
                        Arrastra tu archivo aquí
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatAcceptLabel(tab.accept)} · Máx. 10 MB
                      </p>
                    </div>
                  </div>
                </UploadCard>

                {(uploadMessage || uploadErrors.length > 0) && (
                  <div className="rounded-xl border border-gray-100 bg-white p-4">
                    {uploadMessage && (
                      <p className="text-sm text-gray-700">{uploadMessage}</p>
                    )}

                    {uploadErrors.length > 0 && (
                      <>
                        <p className="text-xs font-semibold text-red-600 mt-3 mb-2">
                          Errores detectados: {uploadErrors.length}
                        </p>
                        <div className="max-h-40 overflow-auto space-y-1 pr-1">
                          {uploadErrors.map((err, index) => (
                            <p
                              key={`${index}-${err.error}`}
                              className="text-xs text-gray-600"
                            >
                              {index + 1}.{" "}
                              {err.row ? `Fila ${err.row}` : "Fila N/A"} ·{" "}
                              {err.employee_number
                                ? `Empleado ${err.employee_number}`
                                : "Empleado N/A"}
                              {err.file ? ` · Archivo ${err.file}` : ""} ·{" "}
                              {err.error}
                            </p>
                          ))}
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={handleDownloadErrorLogTxt}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            Descargar TXT
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadErrorLogPdf}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            Descargar PDF
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Columna derecha — historial (1/3) */}
              <div className="lg:col-span-1 flex flex-col gap-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Historial de subidas
                </p>
                <FileList
                  files={files}
                  loading={loading}
                  tab={tab}
                  onRollback={handleRollbackClick}
                  rollingBackId={rollingBackId}
                />

                {activeTab === "cfdi" && (
                  <div className="mt-2 rounded-xl border border-gray-100 bg-white p-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                      Buscar nóminas
                    </p>

                    <SearchBar
                      placeholder="Buscar por folio o número de empleado..."
                      value={payrollSearch}
                      onChange={setPayrollSearch}
                    />

                    {payrollSearch.trim().length > 0 &&
                      payrollSearch.trim().length < 2 && (
                        <p className="text-xs text-gray-400 mt-3">
                          Escribe al menos 2 caracteres para buscar.
                        </p>
                      )}

                    {searchingPayrolls && (
                      <p className="text-xs text-gray-400 mt-3">
                        Buscando nóminas...
                      </p>
                    )}

                    {!searchingPayrolls && payrollSearchMessage && (
                      <p className="text-xs text-gray-500 mt-3">
                        {payrollSearchMessage}
                      </p>
                    )}

                    {!searchingPayrolls && payrollResults.length > 0 && (
                      <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
                        {payrollResults.map((record) => (
                          <div
                            key={record.id}
                            className="rounded-lg border border-gray-100 px-3 py-2"
                          >
                            <p className="text-xs font-semibold text-gray-700 truncate">
                              {record.folio}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5 truncate">
                              {record.employee_number
                                ? `Empleado ${record.employee_number}`
                                : "Empleado N/A"}
                              {record.employee_name
                                ? ` · ${record.employee_name}`
                                : ""}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {record.payment_date
                                ? `Pago: ${formatDate(record.payment_date)}`
                                : "Sin fecha de pago"}
                            </p>

                            <button
                              type="button"
                              onClick={() => handleDeletePayroll(record.id)}
                              disabled={deletingPayrollId === record.id}
                              className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg text-red-500 border border-red-100 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Trash2 size={12} />
                              {deletingPayrollId === record.id
                                ? "Eliminando..."
                                : "Eliminar nómina"}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm mx-4">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="text-red-600" size={20} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Revertir carga
                </h3>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm text-gray-600 mb-2">
                ¿Estás seguro de que deseas revertir esta carga?
              </p>
              <p className="text-xs text-gray-500">
                Se eliminarán todos los registros asociados y el archivo será
                marcado como revertido. Esta acción no se puede deshacer.
              </p>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmRollback}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Revertir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

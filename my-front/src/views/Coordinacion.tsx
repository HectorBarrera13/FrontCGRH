import { useState, useMemo } from "react";
import PageTitle from "../components/PageTitle";
import SearchBar from "../components/SearchBar";
import UserCard from "../components/UserCard";
import RoleSelector from "../components/RoleSelector";
import DynamicTable from "../components/Table";
import { Search, UserCircle2, Save, CheckCircle2 } from "lucide-react";

// Mock auth
const useAuth = (): { activeRole: string } => ({ activeRole: "Coordinador" });

// Mock de roles disponibles
const MOCK_AVAILABLE_ROLES = [
  {
    id: "admin_cfdi",
    value: "Admin_CFDI",
    name: "Admin CFDI",
    description: "Administrador de comprobantes fiscales",
  },
  {
    id: "admin_far",
    value: "Admin_FAR",
    name: "Admin FAR",
    description: "Administrador de fondo de ahorro para retiro",
  },
  {
    id: "admin_caja",
    value: "Admin_Caja",
    name: "Admin Caja de Ahorro",
    description: "Administrador de caja de ahorro",
  },
  {
    id: "admin_vivienda",
    value: "Admin_Vivienda",
    name: "Admin Vivienda",
    description: "Administrador de fondo de vivienda",
  },
  {
    id: "admin_empleados",
    value: "Admin_Empleados",
    name: "Admin Empleados",
    description: "Administrador de catálogo de empleados",
  },
];

// Mock de usuarios
const MOCK_USERS: CoordUser[] = [
  {
    id: 1,
    employee_number: "1042",
    rfc: "PERG800515H42",
    curp: "PERG800515HDFRPN09",
    institutional_email: "juan.perez@cgrh.mx",
    telefono: "+52 55 1234 5678",
    full_name: "Juan Pérez García",
    has_user_account: true,
    status: "activo",
    roles: ["admin_cfdi"],
  },
  {
    id: 2,
    employee_number: "1091",
    rfc: "LOPX890320FA2",
    curp: "LOPX890320HDFPRL05",
    institutional_email: "maria.lopez@cgrh.mx",
    telefono: "+52 55 2345 6789",
    full_name: "María López Ramírez",
    has_user_account: true,
    status: "activo",
    roles: ["admin_far", "admin_caja"],
  },
  {
    id: 3,
    employee_number: "1117",
    rfc: "HESX850712HA3",
    curp: "HESX850712HDFRRD08",
    institutional_email: "carlos.hernandez@cgrh.mx",
    telefono: "+52 55 3456 7890",
    full_name: "Carlos Hernández Soto",
    has_user_account: false,
    status: "inactivo",
    roles: [],
  },
  {
    id: 4,
    employee_number: "2001",
    rfc: "GUNX760428FL8",
    curp: "GUNX760428HDFRRN02",
    institutional_email: "gustavo.nunez@cgrh.mx",
    telefono: "+52 55 4567 8901",
    full_name: "Gustavo Núñez Flores",
    has_user_account: true,
    status: "activo",
    roles: ["admin_vivienda"],
  },
];

type CoordUser = {
  id: number;
  employee_number: string;
  rfc: string;
  curp: string;
  institutional_email: string;
  telefono: string;
  full_name: string;
  has_user_account: boolean;
  status: string;
  roles: string[];
};

export default function Coordinacion() {
  const { activeRole } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [selectedUser, setSelectedUser] = useState<CoordUser | null>(null);

  // Filtrar usuarios por búsqueda
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return MOCK_USERS;
    const q = search.toLowerCase();
    return MOCK_USERS.filter(
      (u) =>
        u.employee_number.includes(q) ||
        u.full_name.toLowerCase().includes(q) ||
        u.rfc.toLowerCase().includes(q) ||
        u.institutional_email.toLowerCase().includes(q),
    );
  }, [search]);

  // Detecta si hay cambios pendientes sin guardar
  const hasUnsavedChanges =
    selectedUser !== null &&
    JSON.stringify([...selectedRoles].sort()) !==
      JSON.stringify([...(selectedUser.roles ?? [])].sort());

  const handleRowSelect = (userId: number) => {
    const user = MOCK_USERS.find((u) => u.id === userId);
    if (user) {
      setSelectedUser(user);
      setSelectedRoles([...user.roles]);
      setSaveSuccess(false);
    }
  };

  const handleSaveRoles = () => {
    if (!selectedUser) return;
    setIsUpdating(true);

    window.setTimeout(() => {
      const userIndex = MOCK_USERS.findIndex((u) => u.id === selectedUser.id);
      if (userIndex !== -1) {
        MOCK_USERS[userIndex].roles = [...selectedRoles];
      }
      setSaveSuccess(true);
      setIsUpdating(false);
    }, 400);
  };

  const headers = ["Clave de empleado", "Nombre", "Status", "Visualizar"];

  const tableData = filteredUsers.map((u) => ({
    clave: (
      <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-primary">
        {u.employee_number}
      </span>
    ),
    nombre: (
      <span className="text-gray-700 text-sm font-medium">{u.full_name}</span>
    ),
    status: (
      <span
        className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
          u.status === "activo"
            ? "bg-green-50 text-green-600"
            : "bg-red-50 text-red-600"
        }`}
      >
        {u.status === "activo" ? "Activo" : "Inactivo"}
      </span>
    ),
    visualizar: (
      <button
        className="text-white hover:bg-accent bg-primary px-2 py-1 rounded cursor-pointer transition-colors duration-200"
        onClick={(e) => {
          e.stopPropagation();
          handleRowSelect(u.id);
        }}
      >
        Ver detalles
      </button>
    ),
  }));

  const handleRoleChange = (newRoles: string[]) => {
    setSelectedRoles(newRoles);
    setSaveSuccess(false);
  };

  return (
    <div className="flex flex-col">
      <PageTitle title="Coordinación" />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6 space-y-5">
          {activeRole === "Coordinador" ? (
            <>
              {/* ── SEARCH ── */}
              <SearchBar
                placeholder="Buscar por clave, nombre, RFC o email..."
                value={search}
                onChange={(e) => setSearch(e)}
              />

              {/* ── TABLE CARD ── */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-gray-800">
                      Usuarios encontrados
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {filteredUsers.length} usuario
                      {filteredUsers.length !== 1 ? "s" : ""} encontrado
                      {filteredUsers.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {filteredUsers.length > 0 ? (
                  <DynamicTable
                    headers={headers}
                    data={tableData}
                    onRowSelect={handleRowSelect}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <div className="w-11 h-11 bg-gray-50 rounded-2xl flex items-center justify-center mb-3">
                      <Search size={18} className="text-gray-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">
                      Sin resultados
                    </p>
                    <p className="text-xs text-gray-300 mt-1">
                      Intenta con otro nombre, clave o RFC
                    </p>
                  </div>
                )}
              </div>

              {/* ── DIVIDER ── */}
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Detalle del usuario
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* ── USER DETAIL ── */}
              {selectedUser ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                  {/* User card ocupa 2/3 */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50">
                      <h3 className="text-sm font-bold text-gray-800">
                        Información personal
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Datos del empleado seleccionado
                      </p>
                    </div>
                    <div className="p-6">
                      <UserCard
                        user={{
                          clave_empleado: selectedUser.employee_number,
                          rfc: selectedUser.rfc,
                          nombres: selectedUser.full_name.split(" ")[0],
                          primer_apellido:
                            selectedUser.full_name.split(" ")[1] || "",
                          segundo_apellido:
                            selectedUser.full_name.split(" ")[2] || "",
                          telefono: selectedUser.telefono || "No disponible",
                          email:
                            selectedUser.institutional_email || "No disponible",
                          roles: selectedUser.roles,
                        }}
                      />
                    </div>
                  </div>

                  {/* Role selector ocupa 1/3 */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-gray-800">
                          Roles asignados
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Gestiona los permisos del usuario
                        </p>
                      </div>

                      {/* Indicador de cambios pendientes */}
                      {hasUnsavedChanges && (
                        <span className="text-[10px] font-semibold text-amber-500 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          Sin guardar
                        </span>
                      )}
                    </div>

                    <div className="p-5 space-y-4">
                      <div
                        className={
                          isUpdating ? "opacity-50 pointer-events-none" : ""
                        }
                      >
                        <RoleSelector
                          label=""
                          availableRoles={MOCK_AVAILABLE_ROLES}
                          selectedRoles={selectedRoles}
                          onChange={handleRoleChange}
                        />
                      </div>

                      {/* Botón guardar */}
                      <button
                        onClick={handleSaveRoles}
                        disabled={isUpdating || !hasUnsavedChanges}
                        className={`
                          w-full py-2 px-4 rounded-xl text-sm font-semibold
                          flex items-center justify-center gap-2
                          transition-all active:scale-95
                          ${
                            saveSuccess
                              ? "bg-green-50 text-green-600 border border-green-200 cursor-default"
                              : hasUnsavedChanges
                                ? "bg-primary text-white hover:bg-primary/90"
                                : "bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed"
                          }
                          disabled:opacity-60
                        `}
                      >
                        {isUpdating ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            <span className="animate-pulse">Guardando...</span>
                          </>
                        ) : saveSuccess ? (
                          <>
                            <CheckCircle2 size={14} />
                            Cambios guardados
                          </>
                        ) : (
                          <>
                            <Save size={14} />
                            Guardar cambios
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 px-5 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm text-sm text-gray-400">
                  <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
                    <UserCircle2 size={18} className="text-gray-300" />
                  </div>
                  Selecciona un usuario en la tabla para ver su información.
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-3 px-5 py-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-700">
              <span className="font-medium">Acceso restringido.</span>
              No tienes permisos para acceder a esta sección.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

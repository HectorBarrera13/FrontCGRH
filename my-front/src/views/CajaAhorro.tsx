import DynamicTable from "../components/Table";
import { PaginationBar } from "../components/PaginationBar";
import PageTitle from "../components/PageTitle";

type CajaAhorroData = {
  id: number;
  employee_number: string;
  name: string;
  last_name: string;
  second_last_name: string;
  end_date: string;
  opening_balance: string;
  period_contributions: string;
  period_withdrawals: string;
  period_returns: string;
  closing_balance: string;
  vested_rights: string;
};

const NO_DATA_MSG =
  "En la Caja de Ahorro de la UADY pueden afiliarse:\n\n" +
  "• Personal activo (Académico, Administrativo, Manual y Directivo).\n" +
  "• Personal Jubilado.\n\n" +
  "Formato de incorporación: https://uady.mx/trabajadores/cajadeahorro";

export default function CajaAhorro() {
  const cajaAhorroData: CajaAhorroData[] = [
    {
      id: 1,
      employee_number: "EMP001",
      name: "Juan",
      last_name: "Pérez",
      second_last_name: "García",
      end_date: "10/03/2026",
      opening_balance: "50000.00",
      period_contributions: "5000.00",
      period_withdrawals: "1000.00",
      period_returns: "2500.00",
      closing_balance: "56500.00",
      vested_rights: "45000.00",
    },
    {
      id: 2,
      employee_number: "EMP001",
      name: "Juan",
      last_name: "Pérez",
      second_last_name: "García",
      end_date: "10/02/2026",
      opening_balance: "75000.00",
      period_contributions: "7500.00",
      period_withdrawals: "0.00",
      period_returns: "3750.00",
      closing_balance: "86250.00",
      vested_rights: "68000.00",
    },
    {
      id: 3,
      employee_number: "EMP001",
      name: "Juan",
      last_name: "Pérez",
      second_last_name: "García",
      end_date: "10/01/2026",
      opening_balance: "60000.00",
      period_contributions: "6000.00",
      period_withdrawals: "500.00",
      period_returns: "3000.00",
      closing_balance: "68500.00",
      vested_rights: "55000.00",
    },
  ];

  const formatDate = (dateString: string) => {
    return dateString.split("T")[0];
  };

  const formatCurrency = (value: string | number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(Number(value));
  };

  const headers = [
    "Clave de empleado",
    "Fecha de aportación",
    "Abonos",
    "Retiros",
    "Saldo de Ahorro",
    "Descargar",
  ];

  const tableData = cajaAhorroData.map((item) => ({
    employee_number: (
      <span className="font-semibold">{item.employee_number}</span>
    ),
    end_date: (
      <span className="text-gray-500">{formatDate(item.end_date)}</span>
    ),
    period_contributions: (
      <span className="text-gray-500">
        {formatCurrency(item.period_contributions)}
      </span>
    ),
    period_withdrawals: (
      <span className="text-gray-500">
        {formatCurrency(item.period_withdrawals)}
      </span>
    ),
    closing_balance: (
      <span className="text-gray-700 font-bold">
        {formatCurrency(item.closing_balance)}
      </span>
    ),
    view: (
      <button
        className="text-white hover:bg-accent bg-primary px-2 py-1 rounded cursor-pointer transition-colors duration-200"
        onClick={(e) => {
          e.stopPropagation();
          handleDownload(item.id);
        }}
      >
        Descargar
      </button>
    ),
  }));

  const handleDownload = (id: number) => {
    console.log("Descargando reporte para:", id);
  };

  return (
    <div className="flex">
      <div className="flex-1 flex flex-col">
        <PageTitle title="Movimientos Caja de Ahorro" />

        <div className="flex items-center justify-between px-4 py-2 w-[90%] mx-auto">
          {/* Tabla */}
          <PaginationBar
            currentPage={1}
            totalPages={3}
            onPageChange={(page) => console.log("Cambiando a página:", page)}
          />
          <button className="invisible">Descargar seleccionados</button>
        </div>
        <DynamicTable
          headers={headers}
          data={tableData}
          noDataMessage={NO_DATA_MSG}
        />
      </div>
    </div>
  );
}

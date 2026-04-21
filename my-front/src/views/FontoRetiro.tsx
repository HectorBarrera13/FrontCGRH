import DynamicTable from "../components/Table";
import { PaginationBar } from "../components/PaginationBar";
import PageTitle from "../components/PageTitle";

type FarData = {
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

export default function FondoRetiroReports() {
  const farData: FarData[] = [
    {
      id: 1,
      employee_number: "EMP001",
      name: "Juan",
      last_name: "Pérez",
      second_last_name: "García",
      end_date: "10/03/2026",
      opening_balance: "50000.00",
      period_contributions: "1200.00",
      period_withdrawals: "50000.00",
      period_returns: "5000.00",
      closing_balance: "1000.00",
      vested_rights: "2500.00",
    },
    {
      id: 2,
      employee_number: "EMP001",
      name: "Juan",
      last_name: "Pérez",
      second_last_name: "García",
      end_date: "10/02/2026",
      opening_balance: "75000.00",
      period_contributions: "1200.00",
      period_withdrawals: "75000.00",
      period_returns: "7500.00",
      closing_balance: "0.00",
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
      period_contributions: "1200.00",
      period_withdrawals: "60000.00",
      period_returns: "6000.00",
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
    "Clave Empleado",
    "Fecha de aportación",
    "Abonos",
    "Retiros",
    "Saldo de Ahorro",
    "Descargar",
  ];

  const tableData = farData.map((item) => ({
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
        <PageTitle title=" Movimientos Fondo de Ahorro para el Retiro" />

        <div className="flex items-center justify-between px-4 py-2 w-[90%] mx-auto">
          {/* Tabla */}
          <PaginationBar
            currentPage={1}
            totalPages={4}
            onPageChange={(p) => console.log("Cambiar a página:", p)}
          />
          <button className="invisible">Descargar seleccionados</button>
        </div>
        <DynamicTable headers={headers} data={tableData} />
      </div>
    </div>
  );
}

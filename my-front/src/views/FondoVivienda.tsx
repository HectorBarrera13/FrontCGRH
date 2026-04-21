import PageTitle from "../components/PageTitle";
import DynamicTable from "../components/Table";
import { PaginationBar } from "../components/PaginationBar";

type FondoViviendaData = {
  id: number;
  saldo_total: number;
  updated_at: string;
};

export default function FondoVivienda() {
  const fondoViviendaData: FondoViviendaData[] = [
    {
      id: 12345,
      saldo_total: 150000.75,
      updated_at: "2024-06-15T14:30:00Z",
    },
    {
      id: 12345,
      saldo_total: 120000.5,
      updated_at: "2024-05-10T09:15:00Z",
    },
    {
      id: 12345,
      saldo_total: 180000.0,
      updated_at: "2024-04-20T16:45:00Z",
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
    "Fecha de actualización",
    "Saldo total de todos los fondos",
    "Descargar",
  ];

  const tableData = fondoViviendaData.map((item) => ({
    employee_number: item.id,
    updated_at: formatDate(item.updated_at),
    total_balance: formatCurrency(item.saldo_total),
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

  const handleDownload = async (viviendaId: number) => {
    console.log("Descargando datos para vivienda ID:", viviendaId);
  };

  return (
    <div className="flex">
      <div className="flex-1 flex flex-col">
        <PageTitle title="Movimientos Fondo de Vivienda" />

        <div className="flex items-center justify-between px-4 py-2 w-[90%] mx-auto">
          {/* Tabla */}
          <PaginationBar
            currentPage={1}
            totalPages={4}
            onPageChange={(page) => console.log("Cambiando a página:", page)}
          />
          <button className="invisible">Descargar seleccionados</button>
        </div>
        <DynamicTable headers={headers} data={tableData} />
      </div>
    </div>
  );
}

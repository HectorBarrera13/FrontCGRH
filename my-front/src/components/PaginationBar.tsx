import { useMemo } from "react";

type PaginationBarProps = {
  currentPage: number; // 1-based
  totalPages: number;
  pagesToShow?: number[];
  onPageChange: (page: number) => void;

  // opcional
  onItemsPerPageChange?: (n: number) => void;
  itemsPerPage?: number;
  itemsPerPageOptions?: number[];
  maxVisiblePages?: number; // ej 5, 7
  className?: string;
};

export function PaginationBar({
  currentPage,
  totalPages,
  pagesToShow,
  onPageChange,
  maxVisiblePages = 5,
  className = "",
}: PaginationBarProps) {
  const pages = useMemo(() => {
    if (pagesToShow && pagesToShow.length > 0) {
      return pagesToShow;
    }

    const windowSize = Math.max(3, maxVisiblePages);
    if (totalPages <= windowSize) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const side = Math.floor((windowSize - 1) / 2);
    let start = currentPage - side;
    let end = currentPage + side;

    if (start < 2) {
      start = 2;
      end = start + (windowSize - 3);
    }
    if (end > totalPages - 1) {
      end = totalPages - 1;
      start = end - (windowSize - 3);
    }

    const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    const result: (number | "…")[] = [1];
    if (start > 2) result.push("…");
    result.push(...middle);
    if (end < totalPages - 1) result.push("…");
    result.push(totalPages);

    return result;
  }, [totalPages, currentPage, maxVisiblePages, pagesToShow]);

  const go = (p: number) => onPageChange(p);

  return (
    <div className={`flex gap-2 sm:flex-col sm:items-left ${className}`}>
      {/* controls */}
      <div className="inline-flex items-center gap-1">
        <button
          onClick={() => {
            go(currentPage - 1);
          }}
          disabled={currentPage === 1}
          className="px-2 py-1 text-sm rounded-md border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Prev
        </button>

        {pages.map((p, idx) =>
          p === "…" ? (
            <span
              key={`dots-${idx}`}
              className="px-2 py-1 text-sm text-gray-400"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => go(p)}
              className={`min-w-9 px-2 py-1 text-sm rounded-md border ${
                p === currentPage
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
              }`}
            >
              {p}
            </button>
          ),
        )}

        <button
          onClick={() => go(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-2 py-1 text-sm rounded-md border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}

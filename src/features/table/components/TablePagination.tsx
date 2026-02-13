import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Select } from "@/shared/ui/select";

const PAGE_SIZE_OPTIONS = [
  { value: "10", label: "10 per page" },
  { value: "25", label: "25 per page" },
  { value: "50", label: "50 per page" },
  { value: "100", label: "100 per page" },
  { value: "9999", label: "All" },
];

interface TablePaginationProps {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function TablePagination({
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const effectivePage = Math.min(currentPage, totalPages);
  const start = (effectivePage - 1) * pageSize;
  const end = Math.min(start + pageSize, totalItems);
  const hasPrev = effectivePage > 1;
  const hasNext = effectivePage < totalPages;

  const goToFirst = () => onPageChange(1);
  const goToPrev = () => onPageChange(effectivePage - 1);
  const goToNext = () => onPageChange(effectivePage + 1);
  const goToLast = () => onPageChange(totalPages);

  const handleSizeChange = (value: string) => {
    const size = value === "9999" ? totalItems : Number(value);
    onPageSizeChange(size);
    onPageChange(1);
  };

  const pageSizeValue =
    pageSize >= totalItems ? "9999" : String(pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 bg-slate-50/50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-sm text-slate-600">
          Showing{" "}
          <span className="font-medium text-slate-900">
            {totalItems === 0 ? 0 : start + 1}
          </span>
          {" – "}
          <span className="font-medium text-slate-900">{end}</span>
          {" of "}
          <span className="font-medium text-slate-900">{totalItems}</span>
        </p>
        <Select
          value={pageSizeValue}
          onChange={handleSizeChange}
          options={PAGE_SIZE_OPTIONS}
          className="w-[130px]"
        />
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={goToFirst}
          disabled={!hasPrev}
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={goToPrev}
          disabled={!hasPrev}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="min-w-[100px] px-3 text-center text-sm text-slate-600">
          Page <span className="font-medium text-slate-900">{effectivePage}</span> of{" "}
          <span className="font-medium text-slate-900">{totalPages}</span>
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={goToNext}
          disabled={!hasNext}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={goToLast}
          disabled={!hasNext}
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import type { Employee } from "@/shared/lib/filter-engine";
import { getValueAtPath } from "@/shared/lib/filter-engine";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import { Card, CardContent } from "@/shared/ui/card";
import { ArrowUpDown, ArrowUp, ArrowDown, Inbox } from "lucide-react";
import { TablePagination } from "./TablePagination";
import { useMemo, useState, useCallback } from "react";

const DEFAULT_PAGE_SIZE = 10;

interface DataTableProps {
  data: Employee[];
}

function getCellValue(record: Employee, key: string): unknown {
  return getValueAtPath(
    record as unknown as Record<string, unknown>,
    key
  );
}

function formatSalary(value: unknown): string {
  if (value == null || typeof value !== "number") return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCell(key: string, value: unknown): React.ReactNode {
  if (value == null) return <span className="text-slate-400">—</span>;
  if (typeof value === "boolean") {
    return (
      <span
        className={
          value
            ? "inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
            : "inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
        }
      >
        {value ? "Yes" : "No"}
      </span>
    );
  }
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  if (key === "salary") return formatSalary(value);
  return String(value);
}

const COLUMN_KEYS = [
  "name",
  "email",
  "department",
  "role",
  "salary",
  "joinDate",
  "isActive",
  "skills",
  "address.city",
  "address.state",
  "projects",
  "lastReview",
  "performanceRating",
] as const;

const COLUMN_LABELS: Record<(typeof COLUMN_KEYS)[number], string> = {
  name: "Name",
  email: "Email",
  department: "Department",
  role: "Role",
  salary: "Salary",
  joinDate: "Join Date",
  isActive: "Active",
  skills: "Skills",
  "address.city": "City",
  "address.state": "State",
  projects: "Projects",
  lastReview: "Last Review",
  performanceRating: "Rating",
};

function createColumns(): ColumnDef<Employee, unknown>[] {
  return COLUMN_KEYS.map((key) => ({
    id: key,
    accessorFn: (row) => getCellValue(row, key),
    header: COLUMN_LABELS[key],
    cell: ({ row }) => formatCell(key, getCellValue(row.original, key)),
    sortingFn: (rowA, rowB) => {
      const a = rowA.getValue(key);
      const b = rowB.getValue(key);
      const aNum = typeof a === "number" ? a : null;
      const bNum = typeof b === "number" ? b : null;
      if (aNum !== null && bNum !== null) return aNum - bNum;
      const aStr = String(a ?? "");
      const bStr = String(b ?? "");
      return aStr.localeCompare(bStr, undefined, { numeric: true });
    },
  }));
}

export function DataTable({ data }: DataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });

  const columns = useMemo(() => createColumns(), []);

  const cycleSort = useCallback((columnId: string) => {
    setSorting((prev) => {
      const current = prev.find((s) => s.id === columnId);
      if (!current) return [{ id: columnId, desc: false }];
      if (current.desc) return [];
      return [{ id: columnId, desc: true }];
    });
  }, []);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
    manualSorting: false,
    pageCount: -1,
  });

  const { pageIndex, pageSize } = table.getState().pagination;
  const rowModel = table.getRowModel();
  const totalItems = table.getPrePaginationRowModel().rows.length;

  if (data.length === 0) {
    return (
      <Card className="overflow-hidden border-slate-200/90 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Inbox className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No results</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            No employees match the current filters. Try changing or removing some
            conditions.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-slate-200/90 shadow-sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-slate-200/80 bg-slate-50/80 hover:bg-slate-50/80"
              >
                {headerGroup.headers.map((header) => {
                  const colId = header.column.id;
                  const sortDir = sorting.find((s) => s.id === colId);
                  return (
                    <TableHead
                      key={header.id}
                      className="sticky top-0 z-10 cursor-pointer select-none whitespace-nowrap border-slate-200/80 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-600"
                      onClick={() => cycleSort(colId)}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {sortDir ? (
                          sortDir.desc ? (
                            <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
                          ) : (
                            <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </span>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rowModel.rows.map((row, i) => (
              <TableRow
                key={row.id}
                className={
                  i % 2 === 0
                    ? "border-slate-100 bg-white"
                    : "border-slate-100 bg-slate-50/30"
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="whitespace-nowrap border-slate-100 px-4 py-3 text-sm text-slate-700"
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <TablePagination
        totalItems={totalItems}
        pageSize={pageSize}
        currentPage={pageIndex + 1}
        onPageChange={(page) => table.setPageIndex(page - 1)}
        onPageSizeChange={(size) => {
          table.setPageSize(size);
          table.setPageIndex(0);
        }}
      />
    </Card>
  );
}

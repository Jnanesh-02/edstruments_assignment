import { Database, Filter } from "lucide-react";

interface RecordCountsProps {
  total: number;
  filtered: number;
}

export function RecordCounts({ total, filtered }: RecordCountsProps) {
  const isFiltered = total !== filtered;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-sm">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <Database className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">Total records</p>
          <p className="text-lg font-semibold tabular-nums text-slate-900">
            {total}
          </p>
        </div>
      </div>
      {isFiltered && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-2.5 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <Filter className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-indigo-700">Showing</p>
            <p className="text-lg font-semibold tabular-nums text-indigo-900">
              {filtered}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

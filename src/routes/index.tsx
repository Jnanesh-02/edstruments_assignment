import { FilterBuilder } from "@/features/filters";
import { DataTable, RecordCounts } from "@/features/table";
import { useEmployees } from "@/features/employees";
import { useMemo, useState, useEffect, useRef } from "react";
import { applyFilters } from "@/shared/lib/filter-engine";
import {
  FIELD_DEFINITIONS,
  setFieldOptionsFromData,
  validateConditions,
} from "@/shared/lib/filter-engine";
import type { FilterCondition } from "@/shared/lib/filter-engine";
import { useForm } from "react-hook-form";
import type { FilterFormValues } from "@/shared/lib/filter-engine";
import { Loader2, AlertCircle, Download } from "lucide-react";
import {
  exportToCsv,
  exportToJson,
  downloadBlob,
  getExportFilename,
} from "@/shared/lib/export-data";
import { Button } from "@/shared/ui/button";

const STORAGE_KEY = "employee-directory-filters";

function loadStoredConditions(): FilterCondition[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is FilterCondition =>
          c != null &&
          typeof c === "object" &&
          typeof (c as FilterCondition).fieldKey === "string" &&
          (c as FilterCondition).fieldKey !== "" &&
          typeof (c as FilterCondition).operator === "string" &&
          (c as FilterCondition).operator !== ""
      )
      .map((c) => ({
        ...c,
        id:
          typeof (c as FilterCondition).id === "string"
            ? (c as FilterCondition).id
            : crypto.randomUUID(),
      }));
  } catch {
    return [];
  }
}

function saveStoredConditions(conditions: FilterCondition[]): void {
  try {
    if (conditions.length === 0) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conditions));
    }
  } catch {
    // ignore
  }
}

export function IndexPage() {
  const { data: employees = [], isLoading, isError, error } = useEmployees();
  const [appliedConditions, setAppliedConditions] = useState<FilterCondition[]>(
    []
  );

  const fieldDefs = useMemo(
    () => setFieldOptionsFromData(FIELD_DEFINITIONS, employees),
    [employees]
  );

  const filtered = useMemo(
    () => applyFilters(employees, appliedConditions, fieldDefs),
    [employees, appliedConditions, fieldDefs]
  );

  const form = useForm<FilterFormValues>({
    defaultValues: { conditions: [] },
  });

  const hasHydrated = useRef(false);
  useEffect(() => {
    if (hasHydrated.current || fieldDefs.length === 0) return;
    const stored = loadStoredConditions();
    if (stored.length > 0) {
      form.reset({ conditions: stored });
      setAppliedConditions(stored);
    }
    hasHydrated.current = true;
  }, [fieldDefs, form]);

  const onApply = form.handleSubmit((values) => {
    const { valid, errors } = validateConditions(values.conditions, fieldDefs);
    if (!valid) {
      Object.entries(errors).forEach(([i, message]) => {
        form.setError(`conditions.${Number(i)}.value`, {
          type: "validate",
          message,
        });
      });
      return;
    }
    setAppliedConditions(values.conditions);
    saveStoredConditions(values.conditions);
  });

  const onClear = () => {
    form.reset({ conditions: [] });
    setAppliedConditions([]);
    saveStoredConditions([]);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" aria-hidden />
        <p className="text-slate-600 font-medium">Loading employees...</p>
        <p className="text-sm text-slate-500">Preparing your data</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto max-w-2xl p-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-red-200/80 bg-red-50/80 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <h2 className="font-semibold text-red-900">Failed to load data</h2>
              <p className="text-sm text-red-700">
                {error?.message ?? "Unknown error"}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Employee directory
          </h1>
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-0.5 text-sm font-medium text-indigo-800">
            Dynamic filters
          </span>
        </div>
        <p className="max-w-2xl text-slate-600">
          Add one or more filters below and click Apply to narrow the table. Clear all to reset.
        </p>
      </header>

      <FilterBuilder
        form={form}
        fieldDefinitions={fieldDefs}
        onApply={onApply}
        onClear={onClear}
      />

      <div className="flex flex-wrap items-center gap-4" role="region" aria-label="Results and export">
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {filtered.length === employees.length
            ? `Showing all ${employees.length} employees`
            : `Showing ${filtered.length} of ${employees.length} employees`}
        </div>
        <RecordCounts total={employees.length} filtered={filtered.length} />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              downloadBlob(
                exportToCsv(filtered),
                getExportFilename("csv"),
                "text/csv;charset=utf-8"
              );
            }}
            className="gap-1.5"
            aria-label="Export filtered data as CSV"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              downloadBlob(
                exportToJson(filtered),
                getExportFilename("json"),
                "application/json"
              );
            }}
            className="gap-1.5"
            aria-label="Export filtered data as JSON"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
        </div>
      </div>

      <DataTable data={filtered} />
    </div>
  );
}

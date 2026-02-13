import { useFieldArray } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import type { FilterFormValues } from "@/shared/lib/filter-engine";
import type { FieldDefinition } from "@/shared/lib/filter-engine";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Filter, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { FilterRow } from "./FilterRow";

interface FilterBuilderProps {
  form: UseFormReturn<FilterFormValues>;
  fieldDefinitions: FieldDefinition[];
  onApply: () => void;
  onClear: () => void;
}

export function FilterBuilder({
  form,
  fieldDefinitions,
  onApply,
  onClear,
}: FilterBuilderProps) {
  const { control, formState } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "conditions",
  });
  const prevFieldsLength = useRef(fields.length);

  useEffect(() => {
    if (fields.length > prevFieldsLength.current) {
      const newIndex = fields.length - 1;
      const focusId = `filter-field-${newIndex}`;
      const timer = setTimeout(() => {
        document.getElementById(focusId)?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
    prevFieldsLength.current = fields.length;
  }, [fields.length]);

  const addCondition = () => {
    append({
      id: crypto.randomUUID(),
      fieldKey: "",
      operator: "",
      value: undefined,
    });
  };

  const errors = formState.errors?.conditions;
  const hasErrors = !!errors && Array.isArray(errors);

  return (
    <Card className="overflow-visible border-slate-200/90 shadow-sm">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <Filter className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <CardTitle className="text-base text-slate-900">Build filters</CardTitle>
            <p className="text-xs text-slate-500">
              {fields.length === 0
                ? "Add a condition to filter the table"
                : `${fields.length} condition${fields.length === 1 ? "" : "s"}`
              }
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCondition}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add filter
          </Button>
          <Button type="button" size="sm" onClick={onApply} className="gap-1.5">
            Apply
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="gap-1.5 text-slate-600"
          >
            <Trash2 className="h-4 w-4" />
            Clear all
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-visible space-y-4 pt-5">
        {fields.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <Plus className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-600">No filters yet</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Click &quot;Add filter&quot; to choose a field, operator, and value.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addCondition}
              className="mt-4 gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add filter
            </Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {fields.map((field, index) => (
              <li key={field.id}>
                <FilterRow
                  control={control}
                  setValue={form.setValue}
                  field={field}
                  index={index}
                  fieldDefinitions={fieldDefinitions}
                  onRemove={() => remove(index)}
                  error={
                    hasErrors && errors?.[index]
                      ? String(
                          errors[index]?.value?.message ?? errors[index]
                        )
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

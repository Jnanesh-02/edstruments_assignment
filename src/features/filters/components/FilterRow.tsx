import { useWatch, Controller } from "react-hook-form";
import type { Control, FieldArrayWithId, UseFormSetValue } from "react-hook-form";
import type { FilterFormValues, FilterCondition } from "@/shared/lib/filter-engine";
import type { FieldDefinition } from "@/shared/lib/filter-engine";
import {
  getOperatorsForFieldType,
  getDefaultOperator,
} from "@/shared/lib/filter-engine";
import { getFieldDefinition } from "@/shared/lib/filter-engine/field-definitions";
import { Button } from "@/shared/ui/button";
import { DropdownSelect } from "@/shared/ui/dropdown-select";
import { Label } from "@/shared/ui/label";
import { Trash2 } from "lucide-react";
import {
  TextFilterInput,
  NumberFilterInput,
  DateFilterInput,
  AmountRangeFilterInput,
  SingleSelectFilterInput,
  MultiSelectFilterInput,
  BooleanFilterInput,
} from "./inputs";

interface FilterRowProps {
  control: Control<FilterFormValues>;
  setValue: UseFormSetValue<FilterFormValues>;
  field: FieldArrayWithId<FilterFormValues, "conditions">;
  index: number;
  fieldDefinitions: FieldDefinition[];
  onRemove: () => void;
  error?: string;
}

export function FilterRow({
  control,
  setValue,
  field: _field,
  index,
  fieldDefinitions,
  onRemove,
  error,
}: FilterRowProps) {
  const fieldKey = useWatch({ control, name: `conditions.${index}.fieldKey` });
  const operator = useWatch({ control, name: `conditions.${index}.operator` });
  const def = fieldKey
    ? getFieldDefinition(fieldKey, fieldDefinitions)
    : undefined;
  const operatorOptions = def
    ? getOperatorsForFieldType(def.type)
    : [{ value: "", label: "Operator" }];

  const fieldLabelId = `filter-field-label-${index}`;
  const fieldId = `filter-field-${index}`;
  const operatorLabelId = `filter-operator-label-${index}`;
  const operatorId = `filter-operator-${index}`;
  const valueLabelId = `filter-value-label-${index}`;

  return (
    <div
      className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
      data-filter-row-index={index}
    >
      <div className="min-w-[160px] space-y-1.5">
        <Label id={fieldLabelId} htmlFor={fieldId} className="text-xs font-medium text-slate-500">
          Field
        </Label>
        <DropdownSelect
          id={fieldId}
          aria-labelledby={fieldLabelId}
          value={fieldKey}
          onChange={(value) => {
            const newDef = getFieldDefinition(value, fieldDefinitions);
            const defaultOp = newDef
              ? getDefaultOperator(newDef.type)
              : "";
            setValue(`conditions.${index}.operator`, defaultOp);
            setValue(`conditions.${index}.value`, undefined);
            setValue(`conditions.${index}.fieldKey`, value);
          }}
          options={fieldDefinitions.map((d) => ({ value: d.key, label: d.label }))}
          placeholder="Select field"
        />
      </div>
      <div className="min-w-[180px] space-y-1.5">
        <Label id={operatorLabelId} htmlFor={operatorId} className="text-xs font-medium text-slate-500">
          Operator
        </Label>
        <DropdownSelect
          id={operatorId}
          aria-labelledby={operatorLabelId}
          value={operator}
          onChange={(newOp) => {
            setValue(`conditions.${index}.operator`, newOp);
            if (def && (def.type === "date" || def.type === "amount")) {
              setValue(`conditions.${index}.value`, undefined);
            }
          }}
          options={operatorOptions}
          placeholder="Operator"
        />
      </div>
      <div className="min-w-[220px] flex-1 space-y-1.5">
        {def && (
          <>
            <Label id={valueLabelId} className="text-xs font-medium text-slate-500">
              Value
            </Label>
            <Controller
              control={control}
              name={`conditions.${index}.value`}
              render={({ field: f, fieldState }) => (
                <FilterValueInput
                  fieldType={def.type}
                  operator={operator}
                  value={f.value}
                  onChange={f.onChange}
                  options={def.options ?? []}
                  error={fieldState.error?.message ?? error}
                />
              )}
            />
          </>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        aria-label="Remove filter"
        className="shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

interface FilterValueInputProps {
  fieldType: string;
  operator: string;
  value: FilterCondition["value"];
  onChange: (value: FilterCondition["value"]) => void;
  options: { label: string; value: string }[];
  error?: string;
}

function FilterValueInput({
  fieldType,
  operator,
  value,
  onChange,
  options,
  error,
}: FilterValueInputProps) {
  switch (fieldType) {
    case "text":
      return (
        <TextFilterInput
          value={value as string | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
    case "number":
      return (
        <NumberFilterInput
          value={value as number | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
    case "date":
      return (
        <DateFilterInput
          operator={operator}
          value={value as string | [string, string] | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
    case "amount":
      return operator === "between" ? (
        <AmountRangeFilterInput
          value={value as [number, number] | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      ) : (
        <NumberFilterInput
          value={
            Array.isArray(value)
              ? undefined
              : (value as number | undefined)
          }
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
    case "singleSelect":
      return (
        <SingleSelectFilterInput
          value={value as string | undefined}
          onChange={(v) => onChange(v)}
          options={options}
          error={error}
        />
      );
    case "multiSelect":
      return (
        <MultiSelectFilterInput
          value={value as string[] | undefined}
          onChange={(v) => onChange(v)}
          options={options}
          error={error}
        />
      );
    case "boolean":
      return (
        <BooleanFilterInput
          value={value as boolean | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
    default:
      return (
        <TextFilterInput
          value={value as string | undefined}
          onChange={(v) => onChange(v)}
          error={error}
        />
      );
  }
}

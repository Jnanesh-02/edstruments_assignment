import type { FilterCondition, FieldDefinition } from "./types";
import { getFieldDefinition } from "./field-definitions";

export type ValidationResult = { valid: boolean; message?: string };

function isEmpty(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  return false;
}

export function validateCondition(
  condition: FilterCondition,
  fieldDefs: FieldDefinition[]
): ValidationResult {
  const def = getFieldDefinition(condition.fieldKey, fieldDefs);
  if (!def) return { valid: true };
  if (!condition.fieldKey)
    return { valid: false, message: "Select a field" };
  if (!condition.operator)
    return { valid: false, message: "Select an operator" };

  const { type } = def;
  const v = condition.value;

  switch (type) {
    case "text":
      if (isEmpty(v)) return { valid: false, message: "Value is required" };
      if (
        condition.operator === "matchesRegex" ||
        condition.operator === "doesNotMatchRegex"
      ) {
        try {
          new RegExp(v as string);
        } catch {
          return { valid: false, message: "Invalid regex" };
        }
      }
      return { valid: true };
    case "singleSelect":
      if (isEmpty(v)) return { valid: false, message: "Value is required" };
      return { valid: true };

    case "number":
    case "amount":
      if (condition.operator === "between") {
        const range = v as [number, number] | undefined;
        if (!Array.isArray(range) || range.length !== 2)
          return { valid: false, message: "Enter min and max" };
        const [min, max] = range.map(Number);
        if (Number.isNaN(min) || Number.isNaN(max))
          return { valid: false, message: "Invalid numbers" };
        if (min > max)
          return { valid: false, message: "Min must be less than or equal to max" };
        return { valid: true };
      }
      if (v === undefined || v === null || v === "")
        return { valid: false, message: "Value is required" };
      if (Number.isNaN(Number(v)))
        return { valid: false, message: "Must be a number" };
      return { valid: true };

    case "date":
      if (condition.operator === "between") {
        const dateRange = v as [string, string] | undefined;
        if (!Array.isArray(dateRange) || dateRange.length !== 2)
          return { valid: false, message: "Select date range" };
        if (!dateRange[0] || !dateRange[1])
          return { valid: false, message: "Both dates required" };
        const d1 = new Date(dateRange[0]).getTime();
        const d2 = new Date(dateRange[1]).getTime();
        if (Number.isNaN(d1) || Number.isNaN(d2))
          return { valid: false, message: "Invalid date" };
        if (d1 > d2)
          return { valid: false, message: "From date must be before to date" };
        return { valid: true };
      }
      const singleDate = v as string | undefined;
      if (isEmpty(singleDate)) return { valid: false, message: "Date is required" };
      const dateStr = String(singleDate).trim();
      const t = new Date(dateStr).getTime();
      if (Number.isNaN(t))
        return { valid: false, message: "Invalid date" };
      return { valid: true };

    case "multiSelect":
      if (!Array.isArray(v) || v.length === 0)
        return { valid: false, message: "Select at least one option" };
      return { valid: true };

    case "boolean":
      if (v === undefined || v === null)
        return { valid: false, message: "Select Yes or No" };
      return { valid: true };

    default:
      return { valid: true };
  }
}

export function validateConditions(
  conditions: FilterCondition[],
  fieldDefs: FieldDefinition[]
): { valid: boolean; errors: Record<number, string> } {
  const errors: Record<number, string> = {};
  let valid = true;
  conditions.forEach((c, i) => {
    const r = validateCondition(c, fieldDefs);
    if (!r.valid) {
      valid = false;
      if (r.message) errors[i] = r.message;
    }
  });
  return { valid, errors };
}

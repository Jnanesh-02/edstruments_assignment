import type { Employee, FilterCondition, FieldDefinition } from "./types";
import { getFieldDefinition } from "./field-definitions";

/**
 * Get a nested value from an object using dot-notation path (e.g. "address.city").
 */
export function getValueAtPath(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function matchesText(
  cellValue: unknown,
  operator: string,
  filterValue: string | undefined
): boolean {
  if (filterValue === undefined || filterValue === "") return false;
  const str = String(cellValue ?? "");

  if (operator === "matchesRegex" || operator === "doesNotMatchRegex") {
    try {
      const re = new RegExp(filterValue, "i");
      const match = re.test(str);
      return operator === "matchesRegex" ? match : !match;
    } catch {
      return false;
    }
  }

  const search = filterValue.toLowerCase();
  const strLower = str.toLowerCase();
  switch (operator) {
    case "equals":
      return strLower === search;
    case "contains":
      return strLower.includes(search);
    case "startsWith":
      return strLower.startsWith(search);
    case "endsWith":
      return strLower.endsWith(search);
    case "doesNotContain":
      return !strLower.includes(search);
    default:
      return false;
  }
}

function matchesNumber(
  cellValue: unknown,
  operator: string,
  filterValue: unknown
): boolean {
  const num = Number(cellValue);
  if (Number.isNaN(num) && cellValue !== null && cellValue !== undefined)
    return false;
  if (operator === "between") {
    const range = filterValue as [number, number] | undefined;
    if (!Array.isArray(range) || range.length !== 2) return false;
    const [min, max] = range.map(Number);
    if (Number.isNaN(min) || Number.isNaN(max)) return false;
    return num >= min && num <= max;
  }
  const val = Number(filterValue);
  if (Number.isNaN(val)) return false;
  switch (operator) {
    case "equals":
      return num === val;
    case "gt":
      return num > val;
    case "lt":
      return num < val;
    case "gte":
      return num >= val;
    case "lte":
      return num <= val;
    default:
      return false;
  }
}

function parseDate(v: unknown): number {
  if (v instanceof Date) return v.getTime();
  if (typeof v === "number" && !Number.isNaN(v)) return v;
  const s = String(v ?? "").trim();
  if (!s) return Number.NaN;
  const t = new Date(s).getTime();
  return t;
}

function isSameDay(t1: number, t2: number): boolean {
  if (Number.isNaN(t1) || Number.isNaN(t2)) return false;
  const d1 = new Date(t1);
  const d2 = new Date(t2);
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function matchesDate(
  cellValue: unknown,
  operator: string,
  filterValue: unknown
): boolean {
  const cellTime = parseDate(cellValue);
  if (Number.isNaN(cellTime)) return false;

  if (operator === "between") {
    const range = filterValue as [string, string] | undefined;
    if (!Array.isArray(range) || range.length !== 2) return false;
    const [from, to] = range;
    const fromTime = parseDate(from);
    const toTime = parseDate(to);
    if (Number.isNaN(fromTime) || Number.isNaN(toTime)) return false;
    return cellTime >= fromTime && cellTime <= toTime;
  }

  const singleDate = typeof filterValue === "string" ? filterValue.trim() : "";
  if (!singleDate) return false;
  const filterTime = parseDate(filterValue);
  if (Number.isNaN(filterTime)) return false;

  switch (operator) {
    case "equals":
      return isSameDay(cellTime, filterTime);
    case "before":
      return cellTime < filterTime;
    case "after":
      return cellTime > filterTime;
    default:
      return false;
  }
}

function matchesSingleSelect(
  cellValue: unknown,
  operator: string,
  filterValue: string | undefined
): boolean {
  const cell = String(cellValue ?? "");
  const val = String(filterValue ?? "");
  if (operator === "is") return cell === val;
  if (operator === "isNot") return cell !== val;
  return false;
}

function matchesMultiSelect(
  cellValue: unknown,
  operator: string,
  filterValue: string[] | undefined
): boolean {
  const selected = Array.isArray(filterValue) ? filterValue : [];
  const cellArr = Array.isArray(cellValue) ? cellValue : [cellValue];
  const cellSet = new Set(cellArr.map(String));
  const hasAny = selected.some((s) => cellSet.has(s));
  if (operator === "in") return hasAny;
  if (operator === "notIn") return !hasAny;
  return false;
}

function matchesBoolean(
  cellValue: unknown,
  _operator: string,
  filterValue: boolean | undefined
): boolean {
  const cell = Boolean(cellValue);
  if (filterValue === undefined) return false;
  return cell === filterValue;
}

/**
 * Evaluate a single condition against a record.
 */
function conditionMatches(
  record: Employee,
  condition: FilterCondition,
  fieldDefs: FieldDefinition[]
): boolean {
  const def = getFieldDefinition(condition.fieldKey, fieldDefs) ?? {
    key: condition.fieldKey,
    label: condition.fieldKey,
    type: "text" as const,
  };
  const cellValue = getValueAtPath(
    record as unknown as Record<string, unknown>,
    condition.fieldKey
  );
  const { operator, value } = condition;

  switch (def.type) {
    case "text":
      return matchesText(cellValue, operator, value as string | undefined);
    case "number":
    case "amount":
      return matchesNumber(cellValue, operator, value);
    case "date":
      return matchesDate(cellValue, operator, value);
    case "singleSelect":
      return matchesSingleSelect(cellValue, operator, value as string | undefined);
    case "multiSelect":
      return matchesMultiSelect(cellValue, operator, value as string[] | undefined);
    case "boolean":
      return matchesBoolean(cellValue, operator, value as boolean | undefined);
    default:
      return matchesText(cellValue, operator, value as string | undefined);
  }
}

/**
 * Apply filters to data: AND between different fields, OR within the same field.
 * Group conditions by fieldKey. Conditions with the same fieldKey are OR'd;
 * different groups are AND'd. Uses getValueAtPath for nested (e.g. address.city)
 * and array fields (e.g. skills) with In/Not In semantics.
 */
export function applyFilters(
  data: Employee[],
  conditions: FilterCondition[],
  fieldDefs: FieldDefinition[]
): Employee[] {
  if (conditions.length === 0) return data;

  const byField = new Map<string, FilterCondition[]>();
  for (const c of conditions) {
    if (!c.fieldKey) continue;
    const list = byField.get(c.fieldKey) ?? [];
    list.push(c);
    byField.set(c.fieldKey, list);
  }

  return data.filter((record) => {
    for (const [, group] of byField) {
      const orResult = group.some((cond) =>
        conditionMatches(record, cond, fieldDefs)
      );
      if (!orResult) return false;
    }
    return true;
  });
}

import type { FieldType, FilterOperator } from "./types";

export const TEXT_OPERATORS = [
  { value: "equals", label: "Equals" },
  { value: "contains", label: "Contains" },
  { value: "startsWith", label: "Starts With" },
  { value: "endsWith", label: "Ends With" },
  { value: "doesNotContain", label: "Does Not Contain" },
  { value: "matchesRegex", label: "Matches regex" },
  { value: "doesNotMatchRegex", label: "Does not match regex" },
] as const;

export const NUMBER_OPERATORS = [
  { value: "equals", label: "Equals" },
  { value: "gt", label: "Greater Than" },
  { value: "lt", label: "Less Than" },
  { value: "gte", label: "Greater Than or Equal" },
  { value: "lte", label: "Less Than or Equal" },
  { value: "between", label: "Between" },
] as const;

export const DATE_OPERATORS = [
  { value: "equals", label: "On" },
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
  { value: "between", label: "Between" },
] as const;

export const AMOUNT_OPERATORS = [
  { value: "equals", label: "Equals" },
  { value: "gt", label: "Greater Than" },
  { value: "lt", label: "Less Than" },
  { value: "gte", label: "Greater Than or Equal" },
  { value: "lte", label: "Less Than or Equal" },
  { value: "between", label: "Between" },
] as const;

export const SINGLE_SELECT_OPERATORS = [
  { value: "is", label: "Is" },
  { value: "isNot", label: "Is Not" },
] as const;

export const MULTI_SELECT_OPERATORS = [
  { value: "in", label: "In" },
  { value: "notIn", label: "Not In" },
] as const;

export const BOOLEAN_OPERATORS = [{ value: "is", label: "Is" }] as const;

export type OperatorOption = { value: string; label: string };

const OPERATOR_MAP: Record<FieldType, readonly OperatorOption[]> = {
  text: TEXT_OPERATORS,
  number: NUMBER_OPERATORS,
  date: DATE_OPERATORS,
  amount: AMOUNT_OPERATORS,
  singleSelect: SINGLE_SELECT_OPERATORS,
  multiSelect: MULTI_SELECT_OPERATORS,
  boolean: BOOLEAN_OPERATORS,
};

/**
 * Returns the list of operators for a given field type.
 * Used to populate the operator dropdown when user selects a field.
 */
export function getOperatorsForFieldType(type: FieldType): OperatorOption[] {
  return [...OPERATOR_MAP[type]];
}

/**
 * Returns the default (first) operator for a field type.
 * Used when adding a new condition or when field type changes.
 */
export function getDefaultOperator(type: FieldType): FilterOperator {
  const opts = OPERATOR_MAP[type];
  return (opts[0]?.value ?? "equals") as FilterOperator;
}

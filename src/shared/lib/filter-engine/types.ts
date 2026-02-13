/**
 * Field types supported by the filter system.
 * Each type has a specific set of operators and value shape.
 */
export type FieldType =
  | "text"
  | "number"
  | "date"
  | "amount"
  | "singleSelect"
  | "multiSelect"
  | "boolean";

/** Text operators */
export type TextOperator =
  | "equals"
  | "contains"
  | "startsWith"
  | "endsWith"
  | "doesNotContain"
  | "matchesRegex"
  | "doesNotMatchRegex";

/** Number operators */
export type NumberOperator =
  | "equals"
  | "gt"
  | "lt"
  | "gte"
  | "lte"
  | "between";

/** Date operators (single date or range) */
export type DateOperator = "equals" | "before" | "after" | "between";

/** Amount operators (same as number: single value or range) */
export type AmountOperator = "equals" | "gt" | "lt" | "gte" | "lte" | "between";

/** Single select operators */
export type SingleSelectOperator = "is" | "isNot";

/** Multi-select operators */
export type MultiSelectOperator = "in" | "notIn";

/** Boolean operators */
export type BooleanOperator = "is";

/** Union of all operators */
export type FilterOperator =
  | TextOperator
  | NumberOperator
  | DateOperator
  | AmountOperator
  | SingleSelectOperator
  | MultiSelectOperator
  | BooleanOperator;

/** Value for range filters (date or amount) */
export type RangeValue = [string, string] | [number, number];

/** Filter condition value - union of possible value types per field */
export type FilterValue =
  | string
  | number
  | boolean
  | RangeValue
  | string[]
  | undefined;

/**
 * A single filter condition.
 * value is typed loosely so RHF and applyFilters can share the same shape;
 * runtime validation ensures correct value per field type.
 */
export interface FilterCondition {
  id: string;
  fieldKey: string;
  operator: string;
  value: FilterValue;
}

/** Option for select/multiSelect fields */
export interface FieldOption {
  label: string;
  value: string;
}

/** Field definition used for filter builder and table */
export interface FieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  operators?: FilterOperator[];
  options?: FieldOption[];
}

/** Employee entity matching the assessment sample structure */
export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  salary: number;
  joinDate: string;
  isActive: boolean;
  skills: string[];
  address: {
    city: string;
    state: string;
    country: string;
  };
  projects: number;
  lastReview: string;
  performanceRating: number;
}

/** Form values for React Hook Form (useFieldArray) */
export interface FilterFormValues {
  conditions: FilterCondition[];
}

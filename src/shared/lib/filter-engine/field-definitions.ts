import type { FieldDefinition } from "./types";

/**
 * Central field definitions for filter builder and table.
 * Includes nested paths (dot notation) and options for select fields.
 */
export const FIELD_DEFINITIONS: FieldDefinition[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "email", label: "Email", type: "text" },
  { key: "department", label: "Department", type: "singleSelect", options: [] },
  { key: "role", label: "Role", type: "singleSelect", options: [] },
  { key: "salary", label: "Salary", type: "amount" },
  { key: "joinDate", label: "Join Date", type: "date" },
  { key: "isActive", label: "Active", type: "boolean" },
  { key: "skills", label: "Skills", type: "multiSelect", options: [] },
  { key: "address.city", label: "City", type: "text" },
  { key: "address.state", label: "State", type: "text" },
  { key: "address.country", label: "Country", type: "text" },
  { key: "projects", label: "Projects", type: "number" },
  { key: "lastReview", label: "Last Review", type: "date" },
  { key: "performanceRating", label: "Performance Rating", type: "number" },
];

/**
 * Populate options for singleSelect/multiSelect from data.
 * Call after loading employees to get distinct values.
 */
export function setFieldOptionsFromData(
  definitions: FieldDefinition[],
  data: { department?: string; role?: string; skills?: string[] }[]
): FieldDefinition[] {
  const departments = new Set<string>();
  const roles = new Set<string>();
  const skills = new Set<string>();
  for (const row of data) {
    if (row.department) departments.add(row.department);
    if (row.role) roles.add(row.role);
    if (Array.isArray(row.skills)) row.skills.forEach((s) => skills.add(s));
  }
  return definitions.map((def) => {
    if (def.key === "department" && def.type === "singleSelect") {
      return {
        ...def,
        options: [...departments].sort().map((v) => ({ label: v, value: v })),
      };
    }
    if (def.key === "role" && def.type === "singleSelect") {
      return {
        ...def,
        options: [...roles].sort().map((v) => ({ label: v, value: v })),
      };
    }
    if (def.key === "skills" && def.type === "multiSelect") {
      return {
        ...def,
        options: [...skills].sort().map((v) => ({ label: v, value: v })),
      };
    }
    return def;
  });
}

export function getFieldDefinition(
  key: string,
  definitions: FieldDefinition[] = FIELD_DEFINITIONS
): FieldDefinition | undefined {
  return definitions.find((d) => d.key === key);
}

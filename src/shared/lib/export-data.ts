import type { Employee } from "./filter-engine";
import { getValueAtPath } from "./filter-engine";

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

function getCellValue(record: Employee, key: string): unknown {
  return getValueAtPath(
    record as unknown as Record<string, unknown>,
    key
  );
}

function formatCellForExport(_key: string, value: unknown): string {
  if (value == null) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function escapeCsvCell(value: string): string {
  if (!/[\n",]/.test(value)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function exportToJson(data: Employee[]): string {
  return JSON.stringify(data, null, 2);
}

export function exportToCsv(data: Employee[]): string {
  const headerRow = COLUMN_KEYS.map((k) => COLUMN_LABELS[k]);
  const lines = [headerRow.map(escapeCsvCell).join(",")];

  for (const row of data) {
    const cells = COLUMN_KEYS.map((key) => {
      const value = getCellValue(row, key);
      return escapeCsvCell(formatCellForExport(key, value));
    });
    lines.push(cells.join(","));
  }

  return lines.join("\n");
}

export function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function getExportFilename(extension: "csv" | "json"): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `employees-${y}-${m}-${d}.${extension}`;
}

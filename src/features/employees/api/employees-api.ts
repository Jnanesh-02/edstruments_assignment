import type { Employee } from "../types";

/**
 * Fetches employees from the mock data source.
 * In production this would call a real API; here we load from local JSON
 * (simulating mock-json-api behavior with static data).
 */
export async function fetchEmployees(): Promise<Employee[]> {
  const data = await import("@/data/employees.json");
  return data.default as Employee[];
}

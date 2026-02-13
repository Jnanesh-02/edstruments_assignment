import { useQuery } from "@tanstack/react-query";
import { fetchEmployees } from "../api/employees-api";

const EMPLOYEES_QUERY_KEY = ["employees"] as const;

export function useEmployees() {
  return useQuery({
    queryKey: EMPLOYEES_QUERY_KEY,
    queryFn: fetchEmployees,
  });
}

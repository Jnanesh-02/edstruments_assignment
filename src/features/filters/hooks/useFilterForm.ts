import { useForm, useFieldArray } from "react-hook-form";
import type { FilterFormValues, FilterCondition } from "@/shared/lib/filter-engine";

const defaultCondition = (): FilterCondition => ({
  id: crypto.randomUUID(),
  fieldKey: "",
  operator: "",
  value: undefined,
});

export function useFilterForm() {
  const form = useForm<FilterFormValues>({
    defaultValues: { conditions: [] },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "conditions",
  });

  const addCondition = () => {
    append(defaultCondition());
  };

  return { form, fields, append, remove, addCondition };
}

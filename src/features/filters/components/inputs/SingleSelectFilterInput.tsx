import { DropdownSelect } from "@/shared/ui/dropdown-select";
import type { SelectOption } from "@/shared/ui/select";

interface SingleSelectFilterInputProps {
  value: string | undefined;
  onChange: (value: string) => void;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
}

export function SingleSelectFilterInput({
  value,
  onChange,
  options,
  error,
  placeholder = "Select...",
}: SingleSelectFilterInputProps) {
  return (
    <div className="space-y-1">
      <DropdownSelect
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        aria-invalid={!!error}
      />
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

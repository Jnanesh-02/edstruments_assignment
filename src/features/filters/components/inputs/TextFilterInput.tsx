import { useState, useEffect } from "react";
import { Input } from "@/shared/ui/input";

const DEBOUNCE_MS = 350;

interface TextFilterInputProps {
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}

export function TextFilterInput({
  value,
  onChange,
  error,
  placeholder = "Enter value",
}: TextFilterInputProps) {
  const [localValue, setLocalValue] = useState(value ?? "");

  useEffect(() => {
    setLocalValue(value ?? "");
  }, [value]);

  useEffect(() => {
    const synced = value ?? "";
    if (localValue === synced) return;
    const timer = setTimeout(() => onChange(localValue), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [localValue, value, onChange]);

  return (
    <div className="space-y-1">
      <Input
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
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

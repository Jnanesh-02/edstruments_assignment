import { useState, useEffect } from "react";
import { Input } from "@/shared/ui/input";

const DEBOUNCE_MS = 350;

interface NumberFilterInputProps {
  value: number | string | undefined;
  onChange: (value: number | undefined) => void;
  error?: string;
  placeholder?: string;
}

export function NumberFilterInput({
  value,
  onChange,
  error,
  placeholder = "Number",
}: NumberFilterInputProps) {
  const strFromProp =
    value === undefined || value === null ? "" : String(value);
  const [localValue, setLocalValue] = useState(strFromProp);

  useEffect(() => {
    setLocalValue(strFromProp);
  }, [strFromProp]);

  useEffect(() => {
    if (localValue === strFromProp) return;
    const timer = setTimeout(() => {
      if (localValue === "") {
        onChange(undefined);
      } else {
        const n = Number(localValue);
        onChange(Number.isNaN(n) ? undefined : n);
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [localValue, strFromProp, onChange]);

  return (
    <div className="space-y-1">
      <Input
        type="number"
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

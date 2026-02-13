import { Switch } from "@/shared/ui/switch";
import { Label } from "@/shared/ui/label";

interface BooleanFilterInputProps {
  value: boolean | undefined;
  onChange: (value: boolean) => void;
  error?: string;
}

export function BooleanFilterInput({
  value,
  onChange,
  error,
}: BooleanFilterInputProps) {
  return (
    <div className="flex items-center gap-2 space-y-1">
      <Switch
        checked={value ?? false}
        onCheckedChange={onChange}
        aria-invalid={!!error}
      />
      <Label className="text-sm">{value ? "Yes" : "No"}</Label>
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

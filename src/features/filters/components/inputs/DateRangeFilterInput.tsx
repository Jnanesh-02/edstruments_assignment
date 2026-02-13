import { Input } from "@/shared/ui/input";

type DateRange = [string, string];

interface DateRangeFilterInputProps {
  value: DateRange | undefined;
  onChange: (value: DateRange) => void;
  error?: string;
}

export function DateRangeFilterInput({
  value,
  onChange,
  error,
}: DateRangeFilterInputProps) {
  const [from = "", to = ""] = value ?? [];
  return (
    <div className="flex flex-wrap items-center gap-2 space-y-1">
      <Input
        type="date"
        value={from}
        onChange={(e) => onChange([e.target.value, to])}
        aria-label="From date"
      />
      <span className="text-sm text-gray-500">to</span>
      <Input
        type="date"
        value={to}
        onChange={(e) => onChange([from, e.target.value])}
        aria-label="To date"
      />
      {error && (
        <p className="w-full text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

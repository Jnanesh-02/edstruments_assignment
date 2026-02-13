import { Input } from "@/shared/ui/input";

export type DateFilterValue = string | [string, string];

interface DateFilterInputProps {
  operator: string;
  value: DateFilterValue | undefined;
  onChange: (value: DateFilterValue) => void;
  error?: string;
}

export function DateFilterInput({
  operator,
  value,
  onChange,
  error,
}: DateFilterInputProps) {
  const isRange = operator === "between";

  if (isRange) {
    const [from = "", to = ""] = (Array.isArray(value) ? value : [undefined, undefined]) as [string, string];
    return (
      <div className="flex flex-wrap items-center gap-2 space-y-1">
        <Input
          type="date"
          value={from}
          onChange={(e) => onChange([e.target.value, to])}
          aria-label="From date"
        />
        <span className="text-sm text-slate-500">to</span>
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

  const singleValue = typeof value === "string" ? value : "";
  return (
    <div className="space-y-1">
      <Input
        type="date"
        value={singleValue}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Date"
      />
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

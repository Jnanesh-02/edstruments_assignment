import { Input } from "@/shared/ui/input";

type AmountRange = [number, number];

interface AmountRangeFilterInputProps {
  value: AmountRange | undefined;
  onChange: (value: AmountRange) => void;
  error?: string;
}

export function AmountRangeFilterInput({
  value,
  onChange,
  error,
}: AmountRangeFilterInputProps) {
  const [min, max] = value ?? [undefined, undefined];
  const minStr = min === undefined ? "" : String(min);
  const maxStr = max === undefined ? "" : String(max);
  return (
    <div className="flex flex-wrap items-center gap-2 space-y-1">
      <Input
        type="number"
        placeholder="Min"
        value={minStr}
        onChange={(e) => {
          const v = e.target.value;
          onChange([v === "" ? 0 : Number(v), max ?? 0]);
        }}
        aria-label="Min amount"
      />
      <span className="text-sm text-gray-500">to</span>
      <Input
        type="number"
        placeholder="Max"
        value={maxStr}
        onChange={(e) => {
          const v = e.target.value;
          onChange([min ?? 0, v === "" ? 0 : Number(v)]);
        }}
        aria-label="Max amount"
      />
      {error && (
        <p className="w-full text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

import { createPortal } from "react-dom";
import { Checkbox } from "@/shared/ui/checkbox";
import { useRef, useState, useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import type { SelectOption } from "@/shared/ui/select";

interface MultiSelectFilterInputProps {
  value: string[] | undefined;
  onChange: (value: string[]) => void;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
}

export function MultiSelectFilterInput({
  value = [],
  onChange,
  options,
  error,
  placeholder = "Select...",
}: MultiSelectFilterInputProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, minWidth: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const dropdownHeight = Math.min(240, options.length * 40 + 16);
      const openUpward = spaceBelow < dropdownHeight && rect.top > dropdownHeight;
      setPosition({
        left: rect.left,
        top: openUpward ? rect.top - dropdownHeight - 4 : rect.bottom + 4,
        minWidth: rect.width,
      });
    }
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      )
        return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const toggle = (optValue: string) => {
    const next = new Set(value ?? []);
    if (next.has(optValue)) next.delete(optValue);
    else next.add(optValue);
    onChange([...next]);
  };

  const label =
    value?.length && value.length > 0
      ? `${value.length} selected`
      : placeholder;

  const selected = new Set(value);

  const dropdownContent = open && (
    <div
      ref={panelRef}
      className="fixed z-[100] max-h-60 overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
      style={{
        top: position.top,
        left: position.left,
        minWidth: position.minWidth,
      }}
    >
      {options.length === 0 ? (
        <p className="px-3 py-2 text-sm text-slate-500">No options</p>
      ) : (
        options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50"
          >
            <Checkbox
              checked={selected.has(opt.value)}
              onCheckedChange={() => toggle(opt.value)}
            />
            {opt.label}
          </label>
        ))
      )}
    </div>
  );

  return (
    <div className="relative space-y-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 transition-smooth",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:border-indigo-400"
        )}
        aria-expanded={open}
        aria-invalid={!!error}
      >
        <span className="truncate">{label}</span>
        <span
          className={cn(
            "ml-2 shrink-0 text-slate-400 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden
        >
          ▼
        </span>
      </button>
      {typeof document !== "undefined" && createPortal(dropdownContent, document.body)}
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

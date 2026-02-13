import { createPortal } from "react-dom";
import { useRef, useState, useEffect } from "react";
import { cn } from "@/shared/lib/utils";

export interface DropdownSelectOption {
  value: string;
  label: string;
}

interface DropdownSelectProps {
  value: string | undefined;
  onChange: (value: string) => void;
  options: DropdownSelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  id?: string;
  "aria-invalid"?: boolean;
  "aria-labelledby"?: string;
}

export function DropdownSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-labelledby": ariaLabelledby,
}: DropdownSelectProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, minWidth: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const dropdownHeight = Math.min(280, options.length * 36 + 16);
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

  const selectedLabel = value
    ? options.find((o) => o.value === value)?.label ?? value
    : placeholder;

  const dropdownContent = open && (
    <div
      ref={panelRef}
      className="fixed z-[100] max-h-[280px] overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
      style={{
        top: position.top,
        left: position.left,
        minWidth: position.minWidth,
      }}
    >
      <button
        type="button"
        className={cn(
          "w-full px-3 py-2 text-left text-sm hover:bg-slate-50",
          !value && "text-slate-500"
        )}
        onClick={() => {
          onChange("");
          setOpen(false);
        }}
      >
        {placeholder}
      </button>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={cn(
            "w-full px-3 py-2 text-left text-sm hover:bg-slate-50",
            opt.value === value && "bg-indigo-50 font-medium text-indigo-800"
          )}
          onClick={() => {
            onChange(opt.value);
            setOpen(false);
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={ariaInvalid}
        aria-labelledby={ariaLabelledby}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 transition-smooth",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:border-indigo-400",
          "disabled:cursor-not-allowed disabled:opacity-50",
          !value && "text-slate-500",
          className
        )}
      >
        <span className="truncate">{selectedLabel}</span>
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
      {typeof document !== "undefined" &&
        createPortal(dropdownContent, document.body)}
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, List, type LucideIcon } from "lucide-react";

export type AdminOption = { value: string; label: string; icon: LucideIcon };

function positionOptions(button: HTMLButtonElement, list: HTMLDivElement) {
  const bounds = button.getBoundingClientRect();
  const viewportHeight = document.documentElement.clientHeight;
  const above = bounds.top - 14;
  const below = viewportHeight - bounds.bottom - 14;
  const opensBelow = below >= 240 || below >= above;

  list.style.left = `${bounds.left}px`;
  list.style.width = `${bounds.width}px`;
  list.style.top = opensBelow ? `${bounds.bottom + 6}px` : "auto";
  list.style.bottom = opensBelow ? "auto" : `${viewportHeight - bounds.top + 6}px`;
  list.style.maxHeight = `${Math.min(320, Math.max(0, opensBelow ? below : above))}px`;
}

export default function AdminSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  required,
}: {
  label: string;
  value: string;
  options: readonly AdminOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const SelectedIcon = selected?.icon ?? List;

  useEffect(() => {
    if (!open) return;
    function place() {
      if (button.current && list.current) positionOptions(button.current, list.current);
    }
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  function close() {
    list.current?.hidePopover();
    button.current?.focus({ preventScroll: true });
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    const rows = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    const searchOrder = rows.slice(index + 1).concat(rows.slice(0, index + 1));
    const next = {
      ArrowDown: rows[Math.min(index + 1, rows.length - 1)],
      ArrowUp: rows[Math.max(index - 1, 0)],
      Home: rows[0],
      End: rows.at(-1),
    }[event.key] ?? (
      event.key.length === 1 && event.key.trim() && !event.altKey && !event.ctrlKey && !event.metaKey
        ? searchOrder.find((row) => row.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()))
        : undefined
    );
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }

  return (
    <div className="admin-select-field" onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) list.current?.hidePopover?.();
    }}>
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <select
        className="admin-field admin-select admin-select-fallback"
        aria-labelledby={`${id}-label`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {!selected && <option value={value}>{placeholder}</option>}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <button
        ref={button}
        id={id}
        type="button"
        className="admin-field admin-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-labelledby={`${id}-label ${id}-value`}
        popoverTarget={`${id}-options`}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
      >
        <span className="admin-select-icon"><SelectedIcon size={16} aria-hidden="true" /></span>
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate text-left">{selected?.label ?? placeholder}</span>
        <ChevronDown size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
      </button>
      <div
        ref={list}
        id={`${id}-options`}
        className="admin-select-options"
        popover="auto"
        role="listbox"
        aria-labelledby={`${id}-label`}
        aria-required={required}
        onBeforeToggle={(event) => {
          if (event.newState === "open" && button.current) positionOptions(button.current, event.currentTarget);
        }}
        onToggle={(event) => {
          const showing = event.newState === "open";
          setOpen(showing);
          if (showing) {
            const active = event.currentTarget.querySelector<HTMLButtonElement>('[aria-selected="true"]')
              ?? event.currentTarget.querySelector("button");
            active?.focus();
          }
        }}
        onKeyDown={moveFocus}
      >
        {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => (
          <button
            key={optionValue}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={optionValue === value}
            className="admin-select-option"
            onClick={() => {
              close();
              onChange(optionValue);
            }}
          >
            <span className="admin-select-icon"><Icon size={16} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">{optionLabel}</span>
            {optionValue === value && <Check size={16} className="shrink-0 text-brand" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}

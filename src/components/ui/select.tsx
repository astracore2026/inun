"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  id?: string;
  labelledBy?: string;
  label?: string;
  name?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  variant?: "line" | "box";
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
};

export function Select({
  id,
  labelledBy,
  label,
  name,
  value,
  options,
  placeholder,
  variant = "line",
  invalid = false,
  required = false,
  describedBy,
  onChange,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = labelledBy ?? `${selectId}-label`;
  const listId = `${selectId}-list`;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);
  const triggerLabel = selected?.label ?? placeholder ?? "";

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function move(delta: number) {
    if (options.length === 0) return;
    const index = Math.max(
      0,
      options.findIndex((option) => option.value === value),
    );
    const next = options[(index + delta + options.length) % options.length];
    if (next) onChange(next.value);
  }

  return (
    <div className={`field-select ${variant === "box" ? "is-box" : ""}`}>
      {label ? (
        <label id={labelId} htmlFor={selectId}>
          {label}
        </label>
      ) : null}
      <div
        className={`select ${open ? "is-open" : ""}`}
        ref={rootRef}
      >
        {name ? <input type="hidden" name={name} value={value} /> : null}
        <button
          id={selectId}
          className="select-trigger"
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={`${labelId} ${selectId}`}
          aria-required={required ? "true" : undefined}
          aria-invalid={invalid ? "true" : undefined}
          aria-describedby={describedBy}
          onClick={() => setOpen((current) => !current)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              if (!open) setOpen(true);
              else move(1);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) setOpen(true);
              else move(-1);
            }
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setOpen((current) => !current);
            }
          }}
        >
          <span>{triggerLabel}</span>
          <span className="select-chevron" aria-hidden="true" />
        </button>
        {open ? (
          <ul
            className="select-list"
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value || option.label} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={isSelected ? "is-selected" : undefined}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import {
  forwardRef,
  useCallback,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
} from "react";
import {
  caretAfterDigitIndex,
  digitsOnly,
  formatUSPhone,
  normalizeUSPhoneDigits,
} from "@/lib/phone";
import { cn } from "@/lib/utils";

export type PhoneInputProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "inputMode">;

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { className, onChange, onBlur, defaultValue, required, value, ...props },
  ref,
) {
  const applyFormat = useCallback((el: HTMLInputElement) => {
    const start = el.selectionStart ?? 0;
    const digitsBeforeCaret = digitsOnly(el.value.slice(0, start)).length;
    const formatted = formatUSPhone(el.value);
    if (el.value !== formatted) {
      el.value = formatted;
      const nextCaret = caretAfterDigitIndex(formatted, digitsBeforeCaret);
      el.setSelectionRange(nextCaret, nextCaret);
    }
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    applyFormat(event.currentTarget);
    onChange?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const el = event.currentTarget;
    const formatted = formatUSPhone(el.value);
    if (el.value !== formatted) el.value = formatted;
    onBlur?.(event);
  }

  const initial =
    defaultValue !== undefined && defaultValue !== null && String(defaultValue).length > 0
      ? formatUSPhone(String(defaultValue))
      : undefined;
  const controlled = value !== undefined;

  return (
    <input
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete={props.autoComplete ?? "tel"}
      placeholder="(555) 555-5555"
      required={required}
      minLength={required ? 14 : undefined}
      title={required ? "Enter a 10-digit US phone number" : undefined}
      className={cn("tabular-nums", className)}
      onChange={handleChange}
      onBlur={handleBlur}
      {...(controlled ? { value } : { defaultValue: initial })}
      {...props}
    />
  );
});

export function formatPhoneForDisplay(raw: string): string {
  const digits = normalizeUSPhoneDigits(raw);
  return digits.length === 10 ? formatUSPhone(digits) : raw;
}
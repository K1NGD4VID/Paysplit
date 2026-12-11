"use client";
import { useFormStatus } from "react-dom";
import { Alert, Button } from ".";
import type { ComponentProps } from "react";

export function SubmitButton({ children, pendingText = "Please wait…", ...p }: ComponentProps<typeof Button> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending || p.disabled} aria-busy={pending} {...p}>{pending ? pendingText : children}</Button>;
}
export function FormMessage({ state }: { state?: { error?: string; ok?: string } }) {
  if (!state) return null;
  if (state.error) return <Alert tone="error">{state.error}</Alert>;
  if (state.ok) return <Alert tone="success">{state.ok}</Alert>;
  return null;
}

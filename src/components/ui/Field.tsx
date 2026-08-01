import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const base =
  "w-full rounded-lg border border-steel-200 bg-white px-4 py-3 text-sm text-navy-900 outline-none transition placeholder:text-steel-500/60 focus:border-flame-500 focus:ring-2 focus:ring-flame-500/20 disabled:opacity-60";

export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-navy-800">
        {label}
        {props.required && <span className="text-flame-600"> *</span>}
      </span>
      <input className={base} {...props} />
      {hint && <span className="mt-1 block text-xs text-steel-500">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-navy-800">
        {label}
        {props.required && <span className="text-flame-600"> *</span>}
      </span>
      <textarea rows={5} className={`${base} resize-y`} {...props} />
    </label>
  );
}

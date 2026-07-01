import { InputHTMLAttributes, LabelHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

interface FieldWrapperProps {
  label?: string;
  hint?: string;
  labelProps?: LabelHTMLAttributes<HTMLLabelElement>;
}

const fieldClasses =
  "w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-lg text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200";

type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldWrapperProps;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, labelProps, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-slate-700" {...labelProps}>
            {label}
          </label>
        )}
        <input ref={ref} id={id} className={clsx(fieldClasses, className)} {...props} />
        {hint && <span className="text-sm text-slate-500">{hint}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldWrapperProps;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, hint, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-slate-700">
            {label}
          </label>
        )}
        <textarea ref={ref} id={id} className={clsx(fieldClasses, className)} {...props} />
        {hint && <span className="text-sm text-slate-500">{hint}</span>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

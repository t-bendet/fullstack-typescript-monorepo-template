import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type AuthFieldProps = {
  field: {
    name: string;
    state: {
      value: string;
      meta: {
        isTouched: boolean;
        isValid: boolean;
        errors: Array<{ message?: string } | undefined>;
      };
    };
    handleBlur: () => void;
    handleChange: (value: string) => void;
  };
  label: string;
  type: "text" | "password" | "email";
  placeholder?: string;
  autoComplete: string;
  hintId?: string;
};

export function AuthField({
  field,
  label,
  type,
  placeholder,
  autoComplete,
  hintId,
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const { value, meta } = field.state;
  const invalid = meta.isTouched && !meta.isValid;
  const fieldLabel = <FieldLabel htmlFor={field.name}>{label}</FieldLabel>;
  const input = (
    <Input
      id={field.name}
      name={field.name}
      value={value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      autoComplete={autoComplete}
      aria-invalid={invalid}
      aria-describedby={
        [hintId, invalid && field.name + "-error"].filter(Boolean).join(" ") ||
        undefined
      }
      placeholder={placeholder}
      className={password ? "pr-16" : undefined}
      type={password && visible ? "text" : type}
      required
    />
  );
  return (
    <Field data-invalid={invalid}>
      {fieldLabel}
      {password ? (
        <div className="relative">
          {input}
          <button
            type="button"
            className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-slate-600 hover:text-slate-950"
            onClick={() => setVisible((value) => !value)}
            aria-controls={field.name}
            aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      ) : (
        input
      )}
      {invalid && (
        <FieldError id={field.name + "-error"} errors={meta.errors} />
      )}
    </Field>
  );
}

export function EmailField({ field }: Pick<AuthFieldProps, "field">) {
  return (
    <AuthField
      field={field}
      type="email"
      label="Email"
      autoComplete="email"
      placeholder="you@example.com"
    />
  );
}

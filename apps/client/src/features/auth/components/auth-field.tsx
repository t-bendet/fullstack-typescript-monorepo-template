import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";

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
  children?: ReactNode;
};

export function AuthField({
  field,
  label,
  type,
  placeholder,
  children,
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
      aria-invalid={invalid}
      placeholder={placeholder}
      className={password ? "pr-16" : undefined}
      type={password && visible ? "text" : type}
      required
    />
  );
  return (
    <Field data-invalid={invalid}>
      {children ? (
        <div className="flex flex-wrap justify-between">
          {fieldLabel}
          {children}
        </div>
      ) : (
        fieldLabel
      )}
      {password ? (
        <div className="relative">
          {input}
          <button
            type="button"
            className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer p-1 text-neutral-500/70 hover:text-neutral-700 focus-visible:outline-none"
            onClick={() => setVisible((value) => !value)}
            aria-pressed={visible}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      ) : (
        input
      )}
      {invalid && <FieldError errors={meta.errors} />}
    </Field>
  );
}

export function EmailField({ field }: Pick<AuthFieldProps, "field">) {
  return (
    <AuthField
      field={field}
      type="email"
      label="Email"
      placeholder="m@example.com"
    />
  );
}

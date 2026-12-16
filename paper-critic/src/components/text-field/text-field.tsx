import { useState, type ReactNode } from "react";
import style from "./text-field.module.css";

/** A requirement shown under a field, e.g. ["At least 8 characters", s => s.length >= 8]. */
export type Validation = [requirement: string, validate: (text: string) => boolean];

/** Label plus any input or select. `extra` sits at the right of the label. */
export function Field({ label, extra, children }: { label: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <label className={style.field}>
      <span className={style["label-row"]}>
        {label}
        {extra}
      </span>
      {children}
    </label>
  );
}

/** Puts two fields side by side (stacked on phones). */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className={style["field-row"]}>{children}</div>;
}

function FieldValidation({ requirement, text, validate }: { requirement: string; text: string; validate(s: string): boolean }) {
  if (text.length === 0) return null;
  const classes = [style.hint];
  if (!validate(text)) classes.push(style["hint-error"]);
  return <small className={classes.join(" ")}>{requirement}</small>;
}

type TextFieldProps = {
  label: string;
  /** Form field name; defaults to the label. */
  name?: string;
  autoComplete: string;
  /** "password" hides the text and adds a Show/Hide button; "hide" hides it without one. */
  type: "show" | "hide" | "password";
  validations?: Validation[];
  /** Pass text and setText to control the value from outside. */
  text?: string;
  setText?(s: string): void;
  /** Shown at the right of the label, e.g. a "Forgot password?" link. */
  children?: ReactNode;
};

export function TextField({
  label,
  name = label,
  autoComplete,
  type,
  validations = [],
  text,
  setText,
  children,
}: TextFieldProps) {
  const [ownText, setOwnText] = useState("");
  const [showPassword, setShowPassword] = useState(type === "show");
  const value = text ?? ownText;

  return (
    <Field label={label} extra={children}>
      <span className={style["password-wrap"]}>
        <input
          name={name}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          onChange={(e) => (setText ?? setOwnText)(e.target.value.trim())}
          required
        />
        {type === "password" && (
          <button
            type="button"
            className={style["show-button"]}
            onClick={() => setShowPassword((s) => !s)}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </span>

      {validations.map(([requirement, validate]) => (
        <FieldValidation key={requirement} requirement={requirement} text={value} validate={validate} />
      ))}
    </Field>
  );
}

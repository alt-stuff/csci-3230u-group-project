import type { FormEvent, ReactNode } from "react";
import style from "./auth-form.module.css";

type AuthFormProps = {
  onSubmit(event: FormEvent<HTMLFormElement>): void;
  submitLabel: string;
  isSubmitting: boolean;
  /** Green status message above the fields. */
  info?: string | null;
  /** Red error message above the button. */
  error?: string | null;
  children: ReactNode;
};

/** Form with the status message, fields, error and submit button. Disabled while submitting. */
export default function AuthForm({ onSubmit, submitLabel, isSubmitting, info, error, children }: AuthFormProps) {
  return (
    <form className={style.form} onSubmit={onSubmit}>
      <fieldset disabled={isSubmitting} className={style.fields}>
        {info && <p className={style.info} role="status">{info}</p>}

        {children}

        {error && <p className={style.error} role="alert">{error}</p>}

        <button type="submit" className={style.submit}>
          {isSubmitting ? "Please wait…" : submitLabel}
        </button>
      </fieldset>
    </form>
  );
}

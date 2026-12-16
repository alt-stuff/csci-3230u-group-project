import TextButton from "../text-button/text-button";
import style from "./auth-footer.module.css";

export type AuthMode = "sign-in" | "sign-up" | "confirm" | "forgot" | "reset";

type AuthFooterProps = {
  mode: AuthMode;
  onNavigate(mode: AuthMode): void;
  onResendCode(): void;
  isSubmitting: boolean;
};

/** Links under the form: switch between sign in / sign up, resend a code, or go back. */
export default function AuthFooter({ mode, onNavigate, onResendCode, isSubmitting }: AuthFooterProps) {
  return (
    <p className={style.footer}>
      {mode === "sign-in" && (
        <>
          New to Papercritic?{" "}
          <TextButton onClick={() => onNavigate("sign-up")}>Create an account</TextButton>
        </>
      )}

      {mode === "sign-up" && (
        <>
          Already have an account?{" "}
          <TextButton onClick={() => onNavigate("sign-in")}>Sign in</TextButton>
        </>
      )}

      {mode === "confirm" && (
        <>
          Didn't get it?{" "}
          <TextButton onClick={onResendCode} disabled={isSubmitting}>Send a new code</TextButton>
          {" · "}
        </>
      )}

      {(mode === "confirm" || mode === "forgot" || mode === "reset") && (
        <TextButton onClick={() => onNavigate("sign-in")}>Back to sign in</TextButton>
      )}
    </p>
  );
}

import { useRef, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import {
  autoSignIn,
  confirmResetPassword,
  confirmSignUp,
  resendSignUpCode,
  resetPassword,
  signIn,
  signUp,
} from "aws-amplify/auth";
import useCurrentUser from "./hooks/useCurrentUser";
import AuthCard from "./components/auth-card/auth-card";
import AuthTabs from "./components/auth-tabs/auth-tabs";
import AuthForm from "./components/auth-form/auth-form";
import AuthFooter, { type AuthMode } from "./components/auth-footer/auth-footer";
import TextButton from "./components/text-button/text-button";
import { FieldRow, TextField } from "./components/text-field/text-field";
import {
  AccountNote,
  BirthdayField,
  CodeField,
  ConfirmPasswordField,
  EmailField,
  GenderField,
  UsernameField,
} from "./components/sign-in-fields/sign-in-fields";
import { passwordRules } from "./components/sign-in-fields/password-rules";

type Mode = AuthMode;

const headings: Record<Mode, { title: string; subtitle: string; submit: string }> = {
  "sign-in": { title: "Welcome back", subtitle: "Sign in to pick up where you left off.", submit: "Sign in" },
  "sign-up": { title: "Create your account", subtitle: "Start tracking and reviewing the books you read.", submit: "Create account" },
  confirm: { title: "Check your email", subtitle: "Enter the code we sent you to confirm your account.", submit: "Confirm account" },
  forgot: { title: "Reset your password", subtitle: "Enter your username and we'll email you a code.", submit: "Send code" },
  reset: { title: "Choose a new password", subtitle: "Enter the code we emailed you and a new password.", submit: "Change password" },
};

type SignInProps = {
  /** Start on the sign-up form instead of sign-in. */
  initialMode?: "sign-in" | "sign-up";
};


export default function SignIn({ initialMode = "sign-in" }: SignInProps) {
  const navigate = useNavigate();
  const { user, isLoading } = useCurrentUser();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Carried between steps, e.g. from sign-up to the confirmation code.
  const [pendingUsername, setPendingUsername] = useState("");
  const pendingPassword = useRef("");
  const [passwordText, setPasswordText] = useState("");


  const isAuthTab = mode === "sign-in" || mode === "sign-up";
  const { title, subtitle, submit } = headings[mode];

  function goTo(next: Mode, message: string | null = null) {
    setMode(next);
    setError(null);
    setInfo(message);
  }

  /** Runs one Cognito call with the busy state and error message handled. */
  async function run(action: () => Promise<void>) {
    setIsSubmitting(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      if (err instanceof Error && err.name === "UserAlreadyAuthenticatedException") {
        navigate("/");
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signInAndContinue(username: string, password: string) {
    const { nextStep } = await signIn({ username, password });
    switch (nextStep.signInStep) {
      case "DONE":
        navigate("/");
        break;
      case "CONFIRM_SIGN_UP":
        // Amplify re-sends the code for unconfirmed accounts.
        setPendingUsername(username);
        pendingPassword.current = password;
        goTo("confirm", "Your account isn't confirmed yet. We've emailed you a new code.");
        break;
      default:
        setError(`This account needs a sign-in step this page doesn't support yet (${nextStep.signInStep}).`);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    const username = field("username").trim() || pendingUsername;

    switch (mode) {
      case "sign-in":
        void run(() => signInAndContinue(username, field("password")));
        break;

      case "sign-up": {
        const password = field("password");
        if (password !== field("confirmPassword")) {
          setError("Passwords don't match.");
          return;
        }
        void run(async () => {
          const { nextStep } = await signUp({
            username,
            password,
            options: {
              userAttributes: {
                email: field("email").trim(),
                birthdate: field("birthdate"), // YYYY-MM-DD, the format Cognito expects
                gender: field("gender"),
              },
              autoSignIn: true,
            },
          });
          setPendingUsername(username);
          pendingPassword.current = password;
          if (nextStep.signUpStep === "CONFIRM_SIGN_UP") {
            const sentTo = nextStep.codeDeliveryDetails.destination;
            goTo("confirm", sentTo ? `We sent a code to ${sentTo}.` : null);
          } else if (nextStep.signUpStep === "COMPLETE_AUTO_SIGN_IN") {
            await autoSignIn();
            navigate("/");
          } else {
            await signInAndContinue(username, password);
          }
        });
        break;
      }
      

      case "confirm":
        void run(async () => {
          const { nextStep } = await confirmSignUp({ username, confirmationCode: field("code").trim() });
          if (nextStep.signUpStep === "COMPLETE_AUTO_SIGN_IN") {
            await autoSignIn();
            navigate("/");
          } else if (pendingPassword.current) {
            await signInAndContinue(username, pendingPassword.current);
          } else {
            goTo("sign-in", "Account confirmed. You can sign in now.");
          }
        });
        break;

      case "forgot":
        void run(async () => {
          const { nextStep } = await resetPassword({ username });
          setPendingUsername(username);
          if (nextStep.resetPasswordStep === "CONFIRM_RESET_PASSWORD_WITH_CODE") {
            const sentTo = nextStep.codeDeliveryDetails.destination;
            goTo("reset", sentTo ? `We sent a code to ${sentTo}.` : null);
          } else {
            goTo("sign-in", "Your password has been reset. You can sign in now.");
          }
        });
        break;

      case "reset": {
        const newPassword = field("password");
        if (newPassword !== field("confirmPassword")) {
          setError("Passwords don't match.");
          return;
        }
        void run(async () => {
          await confirmResetPassword({ username, confirmationCode: field("code").trim(), newPassword });
          goTo("sign-in", "Password changed. Sign in with your new password.");
        });
        break;
      }
    }
  }

  function resendCode() {
    void run(async () => {
      await resendSignUpCode({ username: pendingUsername });
      setInfo("We've sent you a new code.");
    });
  }

  // Already signed in: there's nothing to do here.
  if (!isLoading && user) return <Navigate to="/" replace />;

  return (
    <AuthCard title={title} subtitle={subtitle}>
      {isAuthTab && <AuthTabs active={mode} onChange={(tab) => goTo(tab)} />}

      {/* key resets the fields when the step changes */}
      <AuthForm
        key={mode}
        onSubmit={handleSubmit}
        submitLabel={submit}
        isSubmitting={isSubmitting}
        info={info}
        error={error}
      >
        {(mode === "sign-in" || mode === "sign-up" || mode === "forgot") && (
          <UsernameField defaultValue={pendingUsername} />
        )}
        {(mode === "confirm" || mode === "reset") && <AccountNote username={pendingUsername} />}

        {mode === "sign-up" && (
          <>
            <EmailField />
            <FieldRow>
              <BirthdayField/>
              <GenderField/>
            </FieldRow>
          </>
        )}

        {mode === "sign-in" && (
          <TextField label="password" type="password" autoComplete="current-password" text={passwordText} setText={setPasswordText}>
            <TextButton onClick={() => goTo("forgot")}>Forgot password?</TextButton>
          </TextField>
        )}

        {(mode === "confirm" || mode === "reset") && <CodeField />}

        {mode === "sign-up" && (
          <TextField label="password" type="password" autoComplete="new-password" validations={passwordRules}>
            <TextButton onClick={() => goTo("forgot")}>Forgot password?</TextButton>
          </TextField>
        )}
        {mode === "reset" && (
          <TextField label="New Password" name="password" type="password" autoComplete="new-password" />
        )}
        {(mode === "sign-up" || mode === "reset") && <ConfirmPasswordField />}
      </AuthForm>

      <AuthFooter mode={mode} onNavigate={(next) => goTo(next)} onResendCode={resendCode} isSubmitting={isSubmitting} />
    </AuthCard>
  );
}

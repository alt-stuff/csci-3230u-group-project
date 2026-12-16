import { Field, FieldRow } from "../text-field/text-field";
import style from "./sign-in-fields.module.css";

export function UsernameField({ defaultValue }: { defaultValue?: string }) {
  return (
    <Field label="Username">
      <input name="username" type="text" autoComplete="username" defaultValue={defaultValue} required />
    </Field>
  );
}


export function AccountNote({ username }: { username: string }) {
  return (
    <p className={style.account}>
      Account: <strong>{username}</strong>
    </p>
  );
}

export function EmailField() {
  return (
    <Field label="Email">
      <input name="email" type="email" autoComplete="email" required />
    </Field>
  );
}

export function BirthdayField() { 
  return (
   <Field label="Birthday">
        <input
          name="birthdate"
          type="date"
          autoComplete="bday"
          min="1900-01-01"
          max={new Date().toISOString().slice(0, 10)}
          required
        />
    </Field>
  )
};


export function GenderField() {
  return (
    <Field label="Gender">
      <select name="gender" defaultValue="" required>
        <option value="" disabled>Select…</option>
        <option value="female">Female</option>
        <option value="male">Male</option>
        <option value="non-binary">Non-binary</option>
        <option value="other">Other</option>
        <option value="prefer not to say">Prefer not to say</option>
      </select>
    </Field>
  );
}

export function ConfirmPasswordField() {
  return (
    <Field label="Confirm password">
      <input name="confirmPassword" type="password" autoComplete="new-password" required />
    </Field>
  );
}

export function CodeField() {
  return (
    <Field label="Confirmation code">
      <input
        name="code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        required
      />
    </Field>
  );
}

import type { Validation } from "../text-field/text-field";

/** Cognito's default password policy, shown live under new-password fields. */
export const passwordRules: Validation[] = [
  ["At least 8 characters", (s) => s.length >= 8],
  ["At least 1 numeric", (s) => /\d/.test(s)],
  ["At least 1 capital letter", (s) => /[A-Z]/.test(s)],
  ["At least 1 lowercase letter", (s) => /[a-z]/.test(s)],
  ["At least 1 symbol", (s) => /[!@#$%^&*\-_]/.test(s)],
];

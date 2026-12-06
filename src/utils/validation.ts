/* Client-side validation mirroring backend/src/validators — gives instant
   feedback; the server remains the source of truth. */

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_+\-=[\]\\;'`~]).{8,}$/;
export const PK_PHONE_REGEX = /^(\+92|0092|0)?3\d{9}$/;
export const OTP_REGEX = /^\d{6}$/;

export type Errors<T> = Partial<Record<keyof T, string>>;

export const validators = {
  required: (label: string) => (v: unknown) =>
    v === undefined || v === null || String(v).trim() === "" ? `${label} is required` : undefined,
  email: (v: string) => (!EMAIL_REGEX.test(v.trim()) ? "Enter a valid email address" : undefined),
  strongPassword: (v: string) =>
    !STRONG_PASSWORD_REGEX.test(v)
      ? "Use 8+ characters with upper & lower case, a number and a symbol"
      : undefined,
  phone: (v: string) =>
    v && !PK_PHONE_REGEX.test(v.replace(/[\s-]/g, "")) ? "Enter a valid mobile number (03XXXXXXXXX)" : undefined,
  otp: (v: string) => (!OTP_REGEX.test(v) ? "Enter the 6-digit code" : undefined),
  positiveNumber: (label: string) => (v: string) =>
    v === "" || !Number.isFinite(Number(v)) || Number(v) <= 0 ? `${label} must be greater than 0` : undefined,
  nonNegativeInt: (label: string) => (v: string) =>
    v === "" || !Number.isInteger(Number(v)) || Number(v) < 0 ? `${label} must be a whole number` : undefined,
};

type Rule = (value: never) => string | undefined;

/* Run rules per field; returns only fields that failed */
export const validate = <T extends Record<string, unknown>>(
  values: T,
  rules: Partial<Record<keyof T, Rule[]>>
): Errors<T> => {
  const errors: Errors<T> = {};
  for (const key of Object.keys(rules) as (keyof T)[]) {
    for (const rule of rules[key] ?? []) {
      const msg = (rule as (v: unknown) => string | undefined)(values[key] ?? "");
      if (msg) {
        errors[key] = msg;
        break;
      }
    }
  }
  return errors;
};

export const hasErrors = (errors: object) => Object.values(errors).some(Boolean);

/* Password strength meter 0–4 for the signup screen */
export const passwordStrength = (pw: string) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

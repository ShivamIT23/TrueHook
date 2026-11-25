import { adminSignIn, adminSignOut } from "@/lib/api";
import type { AdminUser, AuthActionErrors } from "@/lib/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signInAction(
  email: string,
  password: string,
): Promise<{
  success: boolean;
  admin?: AdminUser;
  message?: string;
  errors?: AuthActionErrors;
}> {
  const errors: AuthActionErrors = {};

  if (!email || !email.trim()) {
    errors.email = ["Email is required."];
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = ["Please enter a valid operator email address."];
  }

  if (!password) {
    errors.password = ["Password is required."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "Please check your operator credentials.",
      errors,
    };
  }

  const result = await adminSignIn(email.trim(), password);
  if (!result.success || !result.admin) {
    return {
      success: false,
      message:
        result.error || "Authentication failed. Please verify credentials.",
      errors: {
        _form: [result.error || "Invalid operator credentials."],
      },
    };
  }

  return {
    success: true,
    admin: result.admin,
    message: "Operator authenticated successfully.",
  };
}

export async function signOutAction(): Promise<void> {
  await adminSignOut();
}

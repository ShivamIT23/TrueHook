import { AuthRouteShell } from "@/app/router/shared/Auth/AuthRouteShell";
import { SignUpForm } from "./components/SignUpForm";

export function SignUpRoute() {
  return (
    <AuthRouteShell>
      <SignUpForm />
    </AuthRouteShell>
  );
}

export default SignUpRoute;

import { AuthRouteShell } from "@/app/router/shared/Auth/AuthRouteShell";
import { SignInForm } from "./components/SignInForm";

export function SignInRoute() {
  return (
    <AuthRouteShell>
      <SignInForm />
    </AuthRouteShell>
  );
}

export default SignInRoute;

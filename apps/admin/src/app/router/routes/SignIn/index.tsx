import { BackgroundSVG } from "@/components/background/BackgroundSVG";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AdminSignInForm } from "./components/AdminSignInForm";

export function SignInRoute() {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground overflow-hidden">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <BackgroundSVG />
      <main className="relative z-10">
        <AdminSignInForm />
      </main>
    </div>
  );
}

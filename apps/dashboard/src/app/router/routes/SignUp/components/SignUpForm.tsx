import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { Button2 } from "@/components/ui/button2";
import { Heading } from "@/components/ui/heading";
import { SubPara } from "@/components/ui/sub-para";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiSignUp } from "@/lib/api";
import { AuthFooter } from "@/app/router/shared/Auth/AuthFooter";
import { TrueHookLogo } from "@/components/common/TrueHookLogo";
import { SIGN_UP_CONSTANTS } from "../constant";

export function SignUpForm() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setIsPending(true);

    try {
      const res = await apiSignUp(name, email, password);
      if (res.success && res.user) {
        setUser(res.user);
        navigate("/dashboard", { replace: true });
        return;
      }

      setErrorMsg(res.error || "Registration failed. Please try again.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-[calc(100vh-80px)] w-full flex-col items-center justify-center py-12">
      {/* Centered Auth Card */}
      <Card className="w-full max-w-110 rounded-none border-[#F3EEE3]/15 bg-[#010412]/90 p-8 shadow-2xl backdrop-blur-md">
        <CardHeader className="p-0">
          <TrueHookLogo className="mb-6 mx-auto" />
          <Heading as="h1" size="xl" className="text-center text-[#F3EEE3]">
            {SIGN_UP_CONSTANTS.title}
          </Heading>
          <SubPara size="sm" className="mt-1 mb-6 text-center text-[#F3EEE3]/60">
            {SIGN_UP_CONSTANTS.subtitle}
          </SubPara>
        </CardHeader>

        <CardContent className="p-0">
          {/* Form Error Alert */}
          {errorMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-none border border-[#D9541E]/40 bg-[#D9541E]/10 p-3 text-xs text-[#D9541E]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Field */}
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="text-xs font-semibold uppercase tracking-wider text-[#F3EEE3]/90"
              >
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Developer"
                disabled={isPending}
                className="h-10 rounded-none border-[#F3EEE3]/15 bg-[#141412] px-3 font-mono text-xs text-[#F3EEE3] placeholder:text-[#F3EEE3]/30 focus:border-[#D9541E] focus:ring-1 focus:ring-[#D9541E]"
              />
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-semibold uppercase tracking-wider text-[#F3EEE3]/90"
              >
                Work Email
              </Label>
              <Input
                id="email"
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@yourcompany.com"
                disabled={isPending}
                className="h-10 rounded-none border-[#F3EEE3]/15 bg-[#141412] px-3 font-mono text-xs text-[#F3EEE3] placeholder:text-[#F3EEE3]/30 focus:border-[#D9541E] focus:ring-1 focus:ring-[#D9541E]"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-xs font-semibold uppercase tracking-wider text-[#F3EEE3]/90"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  disabled={isPending}
                  className="h-10 rounded-none border-[#F3EEE3]/15 bg-[#141412] pr-10 pl-3 font-mono text-xs text-[#F3EEE3] placeholder:text-[#F3EEE3]/30 focus:border-[#D9541E] focus:ring-1 focus:ring-[#D9541E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#F3EEE3]/40 hover:text-[#F3EEE3]"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-1.5">
              <Label
                htmlFor="confirmPassword"
                className="text-xs font-semibold uppercase tracking-wider text-[#F3EEE3]/90"
              >
                Confirm Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  disabled={isPending}
                  className="h-10 rounded-none border-[#F3EEE3]/15 bg-[#141412] pr-10 pl-3 font-mono text-xs text-[#F3EEE3] placeholder:text-[#F3EEE3]/30 focus:border-[#D9541E] focus:ring-1 focus:ring-[#D9541E]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#F3EEE3]/40 hover:text-[#F3EEE3]"
                  tabIndex={-1}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit CTA */}
            <Button2
              type="submit"
              disabled={isPending}
              className="mt-6 w-full cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create Account with Email"
              )}
            </Button2>
          </form>

          {/* Switch to Sign In */}
          <div className="mt-6 text-center text-xs text-[#F3EEE3]/70 border-t border-[#F3EEE3]/10 pt-4">
            Already have an account?{" "}
            <Link
              to="/signin"
              className="font-semibold text-[#D9541E] hover:underline transition-colors ml-1"
            >
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>

      <AuthFooter actionText="Signing Up" />
    </div>
  );
}

import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApplication } from "@/app/providers/ApplicationContext";
import { BottomWaves } from "@/components/background/BottomWaves";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ApplicationSelector } from "./components/ApplicationSelector";

export function SelectApplicationRoute() {
  const { applications, selectedApp, isLoading } = useApplication();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isSwitching = searchParams.get("switch") === "true";

  useEffect(() => {
    // If not actively switching and an application is already active, navigate to /dashboard
    if (!isSwitching && selectedApp && !isLoading) {
      navigate("/dashboard", { replace: true });
    }
  }, [selectedApp, isSwitching, isLoading, navigate]);

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-canvas text-foreground">
      {/* Top Header: Logo on left, theme toggle & user avatar on right */}
      <DashboardHeader
        showLogo={true}
        showAppSwitcher={false}
      />

      {/* Main Content: Application Selector Card */}
      <main className="flex flex-1 items-center justify-center p-4">
        <ApplicationSelector initialApplications={applications} />
      </main>

      {/* Subtle bottom background curves */}
      <BottomWaves />
    </div>
  );
}

export default SelectApplicationRoute;

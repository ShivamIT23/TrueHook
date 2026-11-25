import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import { ApplicationsRoute } from "./routes/Applications";
import { DashboardRoute } from "./routes/Dashboard";
import { DeliveriesRoute } from "./routes/Deliveries";
import { EndpointsRoute } from "./routes/Endpoints";
import { EventTypesRoute } from "./routes/EventTypes";
import { EventsRoute } from "./routes/Events";
import { OverviewRoute } from "./routes/Overview";
import { SignInRoute } from "./routes/SignIn";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { adminUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { adminUser, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (adminUser) {
    return <Navigate to="/overview" replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/signin"
        element={
          <PublicRoute>
            <SignInRoute />
          </PublicRoute>
        }
      />
      <Route
        path="/overview"
        element={
          <ProtectedRoute>
            <OverviewRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute>
            <ApplicationsRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/endpoints"
        element={
          <ProtectedRoute>
            <EndpointsRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events"
        element={
          <ProtectedRoute>
            <EventsRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deliveries"
        element={
          <ProtectedRoute>
            <DeliveriesRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/event-types"
        element={
          <ProtectedRoute>
            <EventTypesRoute />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/overview" replace />} />
      <Route path="*" element={<Navigate to="/overview" replace />} />
    </Routes>
  );
}

import { Navigate, Route, Routes } from "react-router-dom";
import { useApplication } from "../providers/ApplicationContext";
import { useAuth } from "../providers/AuthProvider";
import {
  DashboardRoute,
  DeliveriesRoute,
  DeveloperAPIRoute,
  EndpointsRoute,
  EventTypesRoute,
  EventsRoute,
  HelpRoute,
  MyAccountRoute,
  SelectApplicationRoute,
  SettingsRoute,
  SignInRoute,
  SignUpRoute,
} from "./routes/index";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}

function AppProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const { selectedApp, isLoading: appLoading } = useApplication();

  if (authLoading || appLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (!selectedApp) {
    return <Navigate to="/?switch=true" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { selectedApp } = useApplication();

  if (isLoading) {
    return null;
  }

  if (user) {
    return <Navigate to={selectedApp ? "/dashboard" : "/"} replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/signin"
        element={
          <PublicRoute>
            <SignInRoute />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <SignUpRoute />
          </PublicRoute>
        }
      />

      {/* Root Application Selection Screen */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <SelectApplicationRoute />
          </ProtectedRoute>
        }
      />

      {/* Protected Customer Routes (Requires Selected Application) */}
      <Route
        path="/dashboard"
        element={
          <AppProtectedRoute>
            <DashboardRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/endpoints"
        element={
          <AppProtectedRoute>
            <EndpointsRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/events"
        element={
          <AppProtectedRoute>
            <EventsRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/deliveries"
        element={
          <AppProtectedRoute>
            <DeliveriesRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/event-type"
        element={
          <AppProtectedRoute>
            <EventTypesRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <AppProtectedRoute>
            <SettingsRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/my-account"
        element={
          <AppProtectedRoute>
            <MyAccountRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/help"
        element={
          <AppProtectedRoute>
            <HelpRoute />
          </AppProtectedRoute>
        }
      />
      <Route
        path="/developer-api"
        element={
          <AppProtectedRoute>
            <DeveloperAPIRoute />
          </AppProtectedRoute>
        }
      />

      {/* Legacy /applications alias redirects to root application selection */}
      <Route path="/applications" element={<Navigate to="/?switch=true" replace />} />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

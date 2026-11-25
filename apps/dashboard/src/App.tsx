import { BrowserRouter } from "react-router-dom";
import { ApplicationProvider } from "./app/providers/ApplicationContext";
import { AuthProvider } from "./app/providers/AuthProvider";
import { AppRouter } from "./app/router/routes";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { QueryProvider } from "./components/providers/QueryProvider";
import { SoundEffects } from "./components/ui/sound";
import { ThemeProvider } from "@truehook/ui/components/ui/theme-toggle";

export function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <ThemeProvider>
          <BrowserRouter>
            <AuthProvider>
              <ApplicationProvider>
                <AppRouter />
                <SoundEffects />
              </ApplicationProvider>
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}

export default App;

import { BrowserRouter } from "react-router-dom";
import { AdminAppProvider } from "./app/providers/AdminAppContext";
import { AuthProvider } from "./app/providers/AuthProvider";
import { AppRouter } from "./app/router/routes";
import { SoundEffects } from "./components/ui/sound";
import { ThemeProvider } from "./components/ui/theme-toggle";

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AdminAppProvider>
          <BrowserRouter>
            <AppRouter />
            <SoundEffects />
          </BrowserRouter>
        </AdminAppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

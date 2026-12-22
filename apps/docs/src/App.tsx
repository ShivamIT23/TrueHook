import { ThemeProvider } from "@truehook/ui/components/ui/theme-toggle";
import { BrowserRouter } from "react-router-dom";
import { AppRouter } from "@/app/router/routes";

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

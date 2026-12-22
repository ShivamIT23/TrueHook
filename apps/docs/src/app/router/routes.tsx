import { Navigate, Route, Routes } from "react-router-dom";
import { GuideRoute } from "./routes/Guide";
import { ReferenceRoute } from "./routes/Reference";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<GuideRoute />} />
      <Route path="/guides/:slug" element={<GuideRoute />} />
      <Route path="/reference" element={<ReferenceRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import { PublicOnly, RequireAuth } from "./routes/Guards";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Inicio from "./pages/Inicio";
import Ranking from "./pages/Ranking";
import Equipos from "./pages/Equipos";
import EquipoDetalle from "./pages/EquipoDetalle";
import Retos from "./pages/Retos";
import Resultados from "./pages/Resultados";
import Perfil from "./pages/Perfil";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Inicio />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/equipos" element={<Equipos />} />
          <Route path="/equipos/:equipoId" element={<EquipoDetalle />} />
          <Route path="/retos" element={<Retos />} />
          <Route path="/resultados" element={<Resultados />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

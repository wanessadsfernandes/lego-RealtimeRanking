import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { PlayerPage } from "./pages/PlayerPage";
import { StyleGuidePage } from "./pages/StyleGuidePage";
import { TelaoPage } from "./pages/TelaoPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TelaoPage />} />
        <Route path="/jogar/:sessionId" element={<PlayerPage />} />
        {import.meta.env.DEV && <Route path="/dev/estilos" element={<StyleGuidePage />} />}
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { api } from "./api/client.js";
import Layout from "./components/layout/Layout.jsx";
import GuestRoute from "./routes/GuestRoute.jsx";
import Home from "./pages/Home.jsx";
import Terms from "./pages/Terms.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  useEffect(() => {
    api("/health").catch(() => {});
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

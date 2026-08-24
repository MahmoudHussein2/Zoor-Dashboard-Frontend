import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./layout/AppLayout";

import Home from "./pages/Home";
import UserManagement from "./pages/UserManagement";
import TourGuideManagement from "./pages/TourGuideManagement";
import TripsManagement from "./pages/TripsManagement";
import CarRentalManagement from "./pages/CarRentalManagement";

import ProtectedRoute from "./auth/ProtectedRoute";

import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={<LoginPage />}
        />

        {/* PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/user-management"
              element={<UserManagement />}
            />

            <Route
              path="/tour-guide-management"
              element={<TourGuideManagement />}
            />

            <Route
              path="/trips-management"
              element={<TripsManagement />}
            />

            <Route
              path="/car-rental-management"
              element={<CarRentalManagement />}
            />

          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
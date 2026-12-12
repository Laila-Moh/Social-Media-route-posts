import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import PostDetails from "./pages/PostDetails.jsx";
import Profile from "./pages/Profile.jsx";

function Protected({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  return token ? children : <Navigate to="/login" replace />;
}

function Guest({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/signup" element={<Guest><Signup /></Guest>} />
          <Route path="/login" element={<Guest><Login /></Guest>} />
          <Route path="/" element={<Protected><Home /></Protected>} />
          <Route path="/posts/:id" element={<Protected><PostDetails /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

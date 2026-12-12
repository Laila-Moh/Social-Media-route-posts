import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">Route Posts</Link>
        <nav>
          {token ? (
            <>
              <NavLink to="/">Home</NavLink>
              <NavLink to="/profile">{user?.name || "Profile"}</NavLink>
              <button className="btn ghost" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

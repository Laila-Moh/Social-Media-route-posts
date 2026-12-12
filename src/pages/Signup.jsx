import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Signup() {
  const nav = useNavigate();
  const [f, setF] = useState({
    name: "", username: "", email: "", dateOfBirth: "", gender: "male", password: "", rePassword: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.password !== f.rePassword) return setError("Passwords do not match");
    setBusy(true);
    try {
      await api.signup(f);
      nav("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Create account</h2>
      {error && <p className="error">{error}</p>}
      <input placeholder="Full name" value={f.name} onChange={set("name")} required />
      <input placeholder="Username" value={f.username} onChange={set("username")} required />
      <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
      <label>Date of birth
        <input type="date" value={f.dateOfBirth} onChange={set("dateOfBirth")} required />
      </label>
      <select value={f.gender} onChange={set("gender")}>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      <input type="password" placeholder="Password (e.g. Aa@123456)" value={f.password} onChange={set("password")} required />
      <input type="password" placeholder="Confirm password" value={f.rePassword} onChange={set("rePassword")} required />
      <button className="btn" disabled={busy}>{busy ? "Creating…" : "Sign up"}</button>
      <p className="muted">Already have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}

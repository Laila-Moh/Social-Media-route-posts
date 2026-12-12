import { useEffect, useState, useCallback } from "react";
import { api, pickList } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PostCard, { Avatar, idOf } from "../components/PostCard.jsx";

function ChangePassword() {
  const { saveToken } = useAuth();
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const json = await api.changePassword({ password, newPassword });
      if (json?.data?.token) saveToken(json.data.token);
      setMsg({ type: "success", text: "Password changed successfully" });
      setPassword("");
      setNewPassword("");
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h3>Change password</h3>
      {msg.text && <p className={msg.type}>{msg.text}</p>}
      <input type="password" placeholder="Current password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
      <button className="btn">Update password</button>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const json = await api.userPosts(idOf(user));
      setPosts(pickList(json, "posts"));
    } catch (e) {
      // fall back to filtering the public listing
      try {
        const all = pickList(await api.posts(1, 100), "posts");
        setPosts(all.filter((p) => idOf(p.user || p.author || {}) === idOf(user)));
      } catch (e2) {
        setError(e2.message);
      }
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (!user) return <p className="center muted">Loading…</p>;
  return (
    <>
      <section className="card profile-head">
        <Avatar user={user} />
        <div>
          <h2>{user.name}</h2>
          <p className="muted">@{user.username} · {user.email}</p>
          <p className="muted small">{user.gender} {user.dateOfBirth && `· born ${String(user.dateOfBirth).slice(0, 10)}`}</p>
        </div>
      </section>
      <ChangePassword />
      <h3>My posts</h3>
      {error && <p className="error">{error}</p>}
      {posts.map((p) => (
        <PostCard key={idOf(p)} post={p} onChanged={load} onDeleted={(id) => setPosts((l) => l.filter((x) => idOf(x) !== id))} />
      ))}
      {!posts.length && !error && <p className="muted">You haven't posted yet.</p>}
    </>
  );
}

import { useEffect, useState, useCallback } from "react";
import { api, pickList } from "../api.js";
import PostCard, { idOf } from "../components/PostCard.jsx";
import PostForm from "../components/PostForm.jsx";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const json = await api.posts();
      setPosts(pickList(json, "posts"));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = async (data) => {
    await api.createPost(data);
    await load();
  };

  return (
    <>
      <PostForm onSubmit={create} />
      {loading && <p className="center muted">Loading posts…</p>}
      {error && <p className="error">{error}</p>}
      {posts.map((p) => (
        <PostCard key={idOf(p)} post={p} onChanged={load} onDeleted={(id) => setPosts((l) => l.filter((x) => idOf(x) !== id))} />
      ))}
      {!loading && !posts.length && !error && <p className="center muted">No posts yet.</p>}
    </>
  );
}

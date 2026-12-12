import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PostForm from "./PostForm.jsx";

export const authorOf = (x) => x?.user || x?.author || x?.createdBy || {};
export const idOf = (x) => x?._id || x?.id;

export function Avatar({ user }) {
  const photo = user?.photo || user?.profilePhoto;
  return photo ? (
    <img className="avatar" src={photo} alt="" />
  ) : (
    <div className="avatar ph">{(user?.name || "?").charAt(0).toUpperCase()}</div>
  );
}

export default function PostCard({ post, onChanged, onDeleted, detail = false }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const author = authorOf(post);
  const mine = user && idOf(author) === idOf(user);
  const id = idOf(post);

  const update = async (data) => {
    await api.updatePost(id, data);
    setEditing(false);
    onChanged?.();
  };

  const remove = async () => {
    if (!confirm("Delete this post?")) return;
    try {
      await api.deletePost(id);
      onDeleted?.(id);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <article className="card post">
      <div className="post-head">
        <Avatar user={author} />
        <div>
          <strong>{author.name || "Unknown"}</strong>
          <div className="muted small">{post.createdAt && new Date(post.createdAt).toLocaleString()}</div>
        </div>
        {mine && !editing && (
          <div className="actions">
            <button className="link" onClick={() => setEditing(true)}>Edit</button>
            <button className="link danger" onClick={remove}>Delete</button>
          </div>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      {editing ? (
        <PostForm initial={post} submitLabel="Save" onSubmit={update} onCancel={() => setEditing(false)} />
      ) : (
        <>
          {post.body && <p className="body">{post.body}</p>}
          {post.image && <img className="post-img" src={post.image} alt="" />}
        </>
      )}
      {!detail && (
        <Link to={`/posts/${id}`} className="muted small">
          View details &amp; comments{post.commentsCount != null ? ` (${post.commentsCount})` : ""}
        </Link>
      )}
    </article>
  );
}

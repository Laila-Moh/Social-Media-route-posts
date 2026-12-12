import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api, pickList, pickOne } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PostCard, { Avatar, authorOf, idOf } from "../components/PostCard.jsx";

function Comment({ postId, comment, postOwnerId, onChanged }) {
  const { user } = useAuth();
  const author = authorOf(comment) || {};
  const author2 = comment.commentCreator || author;
  const owner = author2._id ? author2 : author;
  const mine = user && idOf(owner) === idOf(user);
  const canDelete = mine || (user && postOwnerId === idOf(user));
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.content || "");
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.updateComment(postId, idOf(comment), { content: text });
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  };
  const remove = async () => {
    if (!confirm("Delete this comment?")) return;
    try {
      await api.deleteComment(postId, idOf(comment));
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="comment">
      <Avatar user={owner} />
      <div className="grow">
        <strong>{owner.name || "Unknown"}</strong>{" "}
        <span className="muted small">{comment.createdAt && new Date(comment.createdAt).toLocaleString()}</span>
        {error && <p className="error">{error}</p>}
        {editing ? (
          <form className="row" onSubmit={save}>
            <input className="grow" value={text} onChange={(e) => setText(e.target.value)} required />
            <button className="btn">Save</button>
            <button type="button" className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
          </form>
        ) : (
          <p className="body">{comment.content}</p>
        )}
        {comment.image && <img className="post-img" src={comment.image} alt="" />}
        {!editing && (
          <div className="actions-inline">
            {mine && <button className="link" onClick={() => setEditing(true)}>Edit</button>}
            {canDelete && <button className="link danger" onClick={remove}>Delete</button>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PostDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([api.post(id), api.comments(id)]);
      setPost(pickOne(p, "post"));
      setComments(pickList(c, "comments"));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api.createComment(id, { content: text });
      setText("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="center muted">Loading…</p>;
  return (
    <>
      <Link to="/" className="muted">← Back</Link>
      {error && <p className="error">{error}</p>}
      {post && <PostCard post={post} detail onChanged={load} onDeleted={() => nav("/")} />}
      <section className="card">
        <h3>Comments ({comments.length})</h3>
        <form className="row" onSubmit={addComment}>
          <input className="grow" placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn">Comment</button>
        </form>
        {comments.map((c) => (
          <Comment key={idOf(c)} postId={id} comment={c} postOwnerId={idOf(authorOf(post))} onChanged={load} />
        ))}
        {!comments.length && <p className="muted">No comments yet.</p>}
      </section>
    </>
  );
}

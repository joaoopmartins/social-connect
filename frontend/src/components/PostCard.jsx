import { useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, postService } from '../services/api.service';
import { getLoggedUserId } from '../utils/auth.utils';
import Avatar from './Avatar';
import Alert from './Alert';

const options = [['Public', 'Public'], ['Friends', 'Friends'], ['Private', 'Private']];

export function VisibilitySelect({ value, onChange }) {
    return <select className="form-select form-select-sm w-auto" aria-label="Visibility" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>;
}

export default function PostCard({ post, refresh }) {
    const mine = post.author_id === getLoggedUserId();
    const [editing, setEditing] = useState(false);
    const [content, setContent] = useState(post.content);
    const [visibility, setVisibility] = useState(post.visibility);
    const [open, setOpen] = useState(false);
    const [comments, setComments] = useState([]);
    const [draft, setDraft] = useState('');
    const [error, setError] = useState('');

    async function run(action) {
        setError('');
        try {
            await action();
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function loadComments() {
        setComments(await postService.comments(post.post_id));
    }

    async function toggleComments() {
        if (!open) await loadComments();
        setOpen(!open);
    }

    async function save() {
        await postService.update(post.post_id, { content, visibility });
        setEditing(false);
        await refresh();
    }

    async function addComment(event) {
        event.preventDefault();
        if (!draft.trim()) return;
        await postService.comment(post.post_id, draft);
        setDraft('');
        await loadComments();
    }

    return (
        <article className="card shadow-sm mb-3">
            <div className="card-body">
                <div className="d-flex align-items-center gap-2 mb-3">
                    <Avatar />
                    <div className="flex-grow-1">
                        <Link className="fw-bold text-decoration-none" to={`/profile/${post.author_id}`}>{post.first_name} {post.last_name}</Link>
                        <div className="small text-muted">{new Date(post.posted_at).toLocaleString('en-GB')} · {options.find(([key]) => key === post.visibility)?.[1]}</div>
                    </div>
                    {mine && <div className="d-flex gap-1">
                        <button className="btn btn-outline-primary btn-sm" onClick={() => { setContent(post.content); setVisibility(post.visibility); setEditing(!editing); }}><i className="bi bi-pencil" /></button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => { if (window.confirm('Delete this post?')) run(async () => { await postService.remove(post.post_id); await refresh(); }); }}><i className="bi bi-trash" /></button>
                    </div>}
                </div>
                <Alert message={error} />
                {editing ? <div className="d-grid gap-2">
                    <textarea className="form-control" value={content} maxLength="5000" onChange={e => setContent(e.target.value)} />
                    <VisibilitySelect value={visibility} onChange={setVisibility} />
                    <div className="d-flex gap-2">
                        <button className="btn btn-primary btn-sm" disabled={!content.trim()} onClick={() => run(save)}>Save</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                    </div>
                </div> : <p className="text-break" style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>}
                <div className="d-flex gap-2 border-top pt-2">
                    <button className={`btn btn-sm ${post.liked ? 'btn-primary' : 'btn-light'}`} onClick={() => run(async () => { await postService.like(post.post_id, !post.liked); await refresh(); })}>
                        <i className="bi bi-hand-thumbs-up me-1" /> Like ({post.likes_count})
                    </button>
                    <button className="btn btn-light btn-sm" onClick={() => run(toggleComments)}><i className="bi bi-chat me-1" /> Comment</button>
                </div>
                {open && <div className="mt-3">
                    {comments.map(comment => <div key={comment.comment_id} className="bg-light rounded p-2 mb-2">
                        <strong>{comment.first_name} {comment.last_name}</strong>
                        <p className="mb-1 text-break">{comment.content}</p>
                        <button className="btn btn-sm btn-outline-primary me-1" onClick={() => run(async () => { await postService.likeComment(comment.comment_id, !comment.liked); await loadComments(); })}>Like ({comment.likes_count})</button>
                        {comment.author_id === getLoggedUserId() && <button className="btn btn-sm btn-outline-danger" onClick={() => run(async () => { await postService.removeComment(comment.comment_id); await loadComments(); })}>Delete</button>}
                    </div>)}
                    <form className="d-flex gap-2" onSubmit={event => run(() => addComment(event))}>
                        <input className="form-control" placeholder="Write a comment" value={draft} maxLength="2000" onChange={e => setDraft(e.target.value)} />
                        <button className="btn btn-primary" disabled={!draft.trim()}>Send</button>
                    </form>
                </div>}
            </div>
        </article>
    );
}

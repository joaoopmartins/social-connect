import {
    useCallback,
    useEffect,
    useState
} from 'react';

import { Link } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Avatar from '../components/Avatar';
import Alert from '../components/Alert';

import PostCard, {
    VisibilitySelect
} from '../components/PostCard';

import {
    postService,
    friendService,
    errorMessage
} from '../services/api.service';

import useRefreshInterval from '../utils/useRefreshInterval';

export default function Feed() {
    const [posts, setPosts] = useState([]);
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);

    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState('Public');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const refresh = useCallback(async () => {
        const [publications, friendList, requestList] =
            await Promise.all([
                postService.list(),
                friendService.list(),
                friendService.requests()
            ]);

        setPosts(publications);
        setFriends(friendList);
        setRequests(requestList);
    }, []);

    const refreshFriendships = useCallback(async () => {
        const [friendList, requestList] = await Promise.all([
            friendService.list(),
            friendService.requests()
        ]);

        setFriends(friendList);
        setRequests(requestList);
    }, []);

    useEffect(() => {
        refresh()
            .catch(err => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, [refresh]);

    useRefreshInterval(refreshFriendships);

    async function publish(event) {
        event.preventDefault();

        if (!content.trim() || busy) return;

        setBusy(true);
        setError('');

        try {
            await postService.create({
                content,
                visibility
            });

            setContent('');
            await refresh();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function respond(id, status) {
        setError('');

        try {
            await friendService.respond(id, status);
            await refreshFriendships();
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    return (
        <>
            <Navbar />

            <div className="container mt-4">
                <Alert message={error} />

                <div className="row g-3">
                    <aside className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h5>
                                    Friend requests ({requests.length})
                                </h5>

                                {!requests.length && (
                                    <p className="text-muted small">
                                        No pending requests.
                                    </p>
                                )}

                                {requests.slice(0, 4).map(request => (
                                    <div
                                        key={request.friendship_id}
                                        className="mb-3"
                                    >
                                        <Link
                                            to={`/profile/${request.sender_id}`}
                                        >
                                            {request.first_name} {request.last_name}
                                        </Link>

                                        <div className="d-flex flex-wrap gap-1 mt-1">
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => respond(
                                                    request.friendship_id,
                                                    'Aceito'
                                                )}
                                            >
                                                Accept
                                            </button>

                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() => respond(
                                                    request.friendship_id,
                                                    'Recusado'
                                                )}
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <Link to="/friends">
                                    View all
                                </Link>
                            </div>
                        </div>
                    </aside>

                    <section className="col-md-6">
                        <form
                            className="card shadow-sm mb-3"
                            onSubmit={publish}
                        >
                            <div className="card-body">
                                <div className="d-flex gap-2 align-items-start">
                                    <Avatar size={50} />

                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        placeholder="What's on your mind?"
                                        value={content}
                                        maxLength="5000"
                                        onChange={event =>
                                            setContent(event.target.value)
                                        }
                                    />
                                </div>

                                <div className="d-flex justify-content-between mt-3">
                                    <VisibilitySelect
                                        value={visibility}
                                        onChange={setVisibility}
                                    />

                                    <button
                                        className="btn btn-primary"
                                        disabled={busy || !content.trim()}
                                    >
                                        Publish
                                    </button>
                                </div>
                            </div>
                        </form>

                        {loading && (
                            <p>Loading posts...</p>
                        )}

                        {!loading && !posts.length && (
                            <p className="text-muted">
                                No posts yet.
                            </p>
                        )}

                        {posts.map(post => (
                            <PostCard
                                key={post.post_id}
                                post={post}
                                refresh={refresh}
                            />
                        ))}
                    </section>

                    <aside className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h5>Friends</h5>

                                {!friends.length && (
                                    <p className="text-muted small">
                                        You have no friends yet.
                                    </p>
                                )}

                                {friends.slice(0, 4).map(friend => (
                                    <div
                                        key={friend.user_id}
                                        className="d-flex align-items-center gap-2 mb-2"
                                    >
                                        <Avatar />

                                        <Link
                                            to={`/profile/${friend.user_id}`}
                                        >
                                            {friend.first_name} {friend.last_name}
                                        </Link>
                                    </div>
                                ))}

                                <Link to="/friends">
                                    View all
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
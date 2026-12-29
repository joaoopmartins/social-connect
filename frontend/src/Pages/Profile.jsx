import {
    useCallback,
    useEffect,
    useState
} from 'react';

import {
    Link,
    useParams
} from 'react-router-dom';

import Navbar from '../components/Navbar';
import Avatar from '../components/Avatar';
import Alert from '../components/Alert';
import FriendshipActions from '../components/FriendshipActions';

import PostCard, {
    VisibilitySelect
} from '../components/PostCard';

import {
    userService,
    postService,
    friendService,
    errorMessage
} from '../services/api.service';

import {
    getLoggedUserId
} from '../utils/auth.utils';

import useRefreshInterval from '../utils/useRefreshInterval';

export default function Profile() {
    const { id } = useParams();
    const me = getLoggedUserId();

    const target = id ? Number(id) : me;
    const own = target === me;

    const [user, setUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [friends, setFriends] = useState([]);
    const [relationship, setRelationship] = useState(null);
    const [tab, setTab] = useState('posts');
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        const [profile, publications, friendList, status] =
            await Promise.all([
                own
                    ? userService.me()
                    : userService.get(target),

                postService.list(target),

                userService.friends(target),

                own
                    ? Promise.resolve(null)
                    : friendService.status(target)
            ]);

        setUser(profile);
        setForm(profile);
        setPosts(publications);
        setFriends(friendList);
        setRelationship(status);
    }, [own, target]);

    useEffect(() => {
        setLoading(true);
        setUser(null);
        setTab('posts');
        setEditing(false);
        setError('');

        refresh()
            .catch(err => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, [refresh]);

    useRefreshInterval(async () => {
        if (!own) {
            setRelationship(
                await friendService.status(target)
            );
        }
    });

    async function save(event) {
        event.preventDefault();

        setError('');

        try {
            await userService.update({
                first_name: form.first_name,
                last_name: form.last_name,
                user_privacy: form.user_privacy
            });

            setEditing(false);
            await refresh();
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function uploadAvatar(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (file.size > 1024 * 1024) {
            setError('The image must be no larger than 1 MB.');
            return;
        }

        try {
            const image = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

            await userService.avatar(image);
            await refresh();

            setError('');
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function removeAvatar() {
        try {
            await userService.removeAvatar();
            await refresh();
            setError('');
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    return (
        <>
            <Navbar />

            <div className="container py-4">
                <Alert message={error} />

                {loading ? (
                    <p>Loading profile...</p>
                ) : user && (
                    <>
                        <div className="card shadow-sm">
                            <div className="card-body d-flex flex-wrap align-items-center gap-3">
                                {user.avatar ? (
                                    <img
                                        src={user.avatar}
                                        width="100"
                                        height="100"
                                        className="rounded-circle"
                                        style={{ objectFit: 'cover' }}
                                        alt="Profile picture"
                                    />
                                ) : (
                                    <Avatar size={100} />
                                )}

                                <div className="flex-grow-1">
                                    <h2>
                                        {user.first_name} {user.last_name}
                                    </h2>

                                    {(own || user.can_view) && (
                                        <span className="text-muted">
                                            {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
                                        </span>
                                    )}
                                </div>

                                {own ? (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                            setForm(user);
                                            setEditing(!editing);
                                        }}
                                    >
                                        Edit profile
                                    </button>
                                ) : (
                                    <FriendshipActions
                                        userId={target}
                                        relationship={relationship}
                                        refresh={refresh}
                                    />
                                )}
                            </div>
                        </div>

                        {editing && own && (
                            <form
                                className="card card-body mt-3"
                                onSubmit={save}
                            >
                                <label className="form-label">
                                    First name
                                </label>

                                <input
                                    className="form-control mb-2"
                                    value={form.first_name || ''}
                                    maxLength="50"
                                    required
                                    onChange={event => setForm({
                                        ...form,
                                        first_name: event.target.value
                                    })}
                                />

                                <label className="form-label">
                                    Last name
                                </label>

                                <input
                                    className="form-control mb-2"
                                    value={form.last_name || ''}
                                    maxLength="50"
                                    required
                                    onChange={event => setForm({
                                        ...form,
                                        last_name: event.target.value
                                    })}
                                />

                                <label className="form-label">
                                    Profile privacy
                                </label>

                                <VisibilitySelect
                                    value={form.user_privacy}
                                    onChange={value => setForm({
                                        ...form,
                                        user_privacy: value
                                    })}
                                />

                                <label className="form-label mt-3">
                                    Profile picture
                                </label>

                                <input
                                    className="form-control"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={uploadAvatar}
                                />

                                {user.avatar && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger mt-2"
                                        onClick={removeAvatar}
                                    >
                                        Remove photo
                                    </button>
                                )}

                                <button
                                    className="btn btn-primary mt-3 align-self-start"
                                >
                                    Save changes
                                </button>
                            </form>
                        )}

                        {!own && !user.can_view ? (
                            <p className="mt-3 text-muted">
                                This profile has restricted access.
                            </p>
                        ) : (
                            <>
                                <div className="nav nav-tabs my-3">
                                    <button
                                        className={`nav-link ${tab === 'posts' ? 'active' : ''}`}
                                        onClick={() => setTab('posts')}
                                    >
                                        Posts
                                    </button>

                                    <button
                                        className={`nav-link ${tab === 'friends' ? 'active' : ''}`}
                                        onClick={() => setTab('friends')}
                                    >
                                        Friends
                                    </button>
                                </div>

                                {tab === 'posts' ? (
                                    <>
                                        {!posts.length && (
                                            <p>No visible posts.</p>
                                        )}

                                        {posts.map(post => (
                                            <PostCard
                                                key={post.post_id}
                                                post={post}
                                                refresh={refresh}
                                            />
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        {!friends.length && (
                                            <p>No friends to show.</p>
                                        )}

                                        {friends.map(friend => (
                                            <div
                                                key={friend.user_id}
                                                className="card card-body mb-2 d-flex flex-row align-items-center gap-2"
                                            >
                                                <Avatar />

                                                <Link to={`/profile/${friend.user_id}`}>
                                                    {friend.first_name} {friend.last_name}
                                                </Link>
                                            </div>
                                        ))}
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
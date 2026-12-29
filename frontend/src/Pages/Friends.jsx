import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Avatar from '../components/Avatar';
import Alert from '../components/Alert';
import FriendshipActions from '../components/FriendshipActions';
import {
    friendService,
    errorMessage
} from '../services/api.service';
import useRefreshInterval from '../utils/useRefreshInterval';

export default function Friends() {
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [sent, setSent] = useState([]);
    const [tab, setTab] = useState('friends');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        const [friendData, requestData, sentData] =
            await Promise.all([
                friendService.list(),
                friendService.requests(),
                friendService.sent()
            ]);

        setFriends(friendData);
        setRequests(requestData);
        setSent(sentData);
    }, []);

    useEffect(() => {
        refresh()
            .catch(err => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, [refresh]);

    useRefreshInterval(refresh);

    return (
        <>
            <Navbar />

            <div className="container py-4">
                <h2>Friends</h2>

                <Alert message={error} />

                <div className="nav nav-tabs mb-3">
                    <button
                        className={`nav-link ${tab === 'friends' ? 'active' : ''}`}
                        onClick={() => setTab('friends')}
                    >
                        My friends ({friends.length})
                    </button>

                    <button
                        className={`nav-link ${tab === 'requests' ? 'active' : ''}`}
                        onClick={() => setTab('requests')}
                    >
                        Received ({requests.length})
                    </button>

                    <button
                        className={`nav-link ${tab === 'sent' ? 'active' : ''}`}
                        onClick={() => setTab('sent')}
                    >
                        Sent ({sent.length})
                    </button>
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <>
                        {tab === 'friends' && (
                            <>
                                {!friends.length && (
                                    <p className="text-muted">
                                        You have no friends yet.
                                    </p>
                                )}

                                {friends.map(friend => (
                                    <div
                                        key={friend.user_id}
                                        className="card shadow-sm mb-2"
                                    >
                                        <div className="card-body d-flex flex-wrap align-items-center gap-2">
                                            <Avatar />

                                            <Link
                                                className="me-auto"
                                                to={`/profile/${friend.user_id}`}
                                            >
                                                {friend.first_name} {friend.last_name}
                                            </Link>

                                            <FriendshipActions
                                                userId={friend.user_id}
                                                relationship={friend}
                                                refresh={refresh}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}

                        {tab === 'requests' && (
                            <>
                                {!requests.length && (
                                    <p className="text-muted">
                                        No received requests.
                                    </p>
                                )}

                                {requests.map(request => (
                                    <div
                                        key={request.friendship_id}
                                        className="card shadow-sm mb-2"
                                    >
                                        <div className="card-body d-flex flex-wrap align-items-center gap-2">
                                            <Avatar />

                                            <Link
                                                className="me-auto"
                                                to={`/profile/${request.sender_id}`}
                                            >
                                                {request.first_name} {request.last_name}
                                            </Link>

                                            <FriendshipActions
                                                userId={request.sender_id}
                                                relationship={request}
                                                refresh={refresh}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}

                        {tab === 'sent' && (
                            <>
                                {!sent.length && (
                                    <p className="text-muted">
                                        No pending sent requests.
                                    </p>
                                )}

                                {sent.map(request => (
                                    <div
                                        key={request.friendship_id}
                                        className="card shadow-sm mb-2"
                                    >
                                        <div className="card-body d-flex flex-wrap align-items-center gap-2">
                                            <Avatar />

                                            <Link
                                                className="me-auto"
                                                to={`/profile/${request.receiver_id}`}
                                            >
                                                {request.first_name} {request.last_name}
                                            </Link>

                                            <FriendshipActions
                                                userId={request.receiver_id}
                                                relationship={request}
                                                refresh={refresh}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
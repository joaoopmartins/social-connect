import { useState } from 'react';
import { friendService, errorMessage } from '../services/api.service';
import { getLoggedUserId } from '../utils/auth.utils';
import Alert from './Alert';

export default function FriendshipActions({
    userId,
    relationship,
    refresh
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const me = getLoggedUserId();

    if (Number(userId) === Number(me)) {
        return null;
    }

    const incoming = relationship?.friend_id === me;
    const status = relationship?.friendship_status;

    async function run(action) {
        if (busy) return;

        setBusy(true);
        setError('');

        try {
            await action();
            await refresh();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="d-flex flex-column gap-2">
            <Alert message={error} />

            {status === 'Aceito' ? (
                <button
                    className="btn btn-outline-danger btn-sm"
                    disabled={busy}
                    onClick={() => run(() =>
                        friendService.remove(userId)
                    )}
                >
                    Remove friend
                </button>
            ) : status === 'Pendente' ? (
                incoming ? (
                    <div className="d-flex flex-wrap gap-2">
                        <button
                            className="btn btn-success btn-sm"
                            disabled={busy}
                            onClick={() => run(() =>
                                friendService.respond(
                                    relationship.friendship_id,
                                    'Aceito'
                                )
                            )}
                        >
                            Accept
                        </button>

                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={busy}
                            onClick={() => run(() =>
                                friendService.respond(
                                    relationship.friendship_id,
                                    'Recusado'
                                )
                            )}
                        >
                            Decline
                        </button>
                    </div>
                ) : (
                    <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={busy}
                        onClick={() => run(() =>
                            friendService.cancel(
                                relationship.friendship_id
                            )
                        )}
                    >
                        Cancel request
                    </button>
                )
            ) : (
                <button
                    className="btn btn-primary btn-sm"
                    disabled={busy}
                    onClick={() => run(() =>
                        friendService.add(userId)
                    )}
                >
                    Add friend
                </button>
            )}
        </div>
    );
}
import { Link } from 'react-router-dom';
import { getLoggedUserId } from '../utils/auth.utils';
import Avatar from './Avatar';
import FriendshipActions from './FriendshipActions';

export default function PeopleList({
    users,
    relationships,
    refresh
}) {
    const me = getLoggedUserId();

    return (
        <div className="row g-3">
            {users.map(user => {
                const relationship = relationships.find(item => {
                    const otherId = item.user_id === me
                        ? item.friend_id
                        : item.user_id;

                    return otherId === user.user_id;
                });

                return (
                    <div
                        key={user.user_id}
                        className="col-sm-6 col-lg-4"
                    >
                        <div className="card h-100 shadow-sm">
                            <div className="card-body d-flex flex-column gap-3">
                                <div className="d-flex align-items-center gap-2">
                                    <Avatar size={54} />

                                    <Link
                                        className="fw-bold"
                                        to={`/profile/${user.user_id}`}
                                    >
                                        {user.first_name} {user.last_name}
                                    </Link>
                                </div>

                                <FriendshipActions
                                    userId={user.user_id}
                                    relationship={relationship}
                                    refresh={refresh}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
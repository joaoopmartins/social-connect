import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import PeopleList from '../components/PeopleList';
import Alert from '../components/Alert';
import { userService, apiClient, errorMessage } from '../services/api.service';

export default function AllUsers() {
    const [users, setUsers] = useState([]);
    const [relations, setRelations] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    async function refresh() {
        const [u, r] = await Promise.all([userService.search(), apiClient.get('/friends/relationships')]);
        setUsers(u);
        setRelations(r.data);
    }

    useEffect(() => {
        refresh().catch(err => setError(errorMessage(err))).finally(() => setLoading(false));
    }, []);

    return <>
        <Navbar />
        <div className="container py-4">
            <h2>Users</h2>
            <Alert message={error} />
            {loading ? <p>Loading...</p> : <PeopleList users={users} relationships={relations} refresh={refresh} />}
        </div>
    </>;
}

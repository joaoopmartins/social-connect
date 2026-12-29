import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PeopleList from '../components/PeopleList';
import Alert from '../components/Alert';
import { userService, apiClient, errorMessage } from '../services/api.service';

export default function SearchPage() {
    const [params] = useSearchParams();
    const query = params.get('query') || '';
    const [users, setUsers] = useState([]);
    const [relations, setRelations] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        if (!query.trim()) { setUsers([]); return; }
        const [u, r] = await Promise.all([userService.search(query), apiClient.get('/friends/relationships')]);
        setUsers(u);
        setRelations(r.data);
    }, [query]);

    useEffect(() => {
        setLoading(true);
        setError('');
        refresh().catch(err => setError(errorMessage(err))).finally(() => setLoading(false));
    }, [refresh]);

    return <>
        <Navbar />
        <div className="container py-4">
            <h2>Results for “{query}”</h2>
            <Alert message={error} />
            {loading ? <p>Loading...</p> : users.length ? <PeopleList users={users} relationships={relations} refresh={refresh} /> : <p>No results.</p>}
        </div>
    </>;
}

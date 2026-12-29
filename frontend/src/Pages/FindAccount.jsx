import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService, errorMessage } from '../services/api.service';
import Alert from '../components/Alert';

export default function FindAccount() {
    const [form, setForm] = useState({ email: '', recovery_code: '', password: '' });
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const response = await authService.recover(form);
            setCode(response.recovery_code);
            setForm({ email: '', recovery_code: '', password: '' });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return <div className="container py-5">
        <div className="card card-body shadow-sm mx-auto" style={{ maxWidth: '30rem' }}>
            <h2>Recover account</h2>
            <Alert message={error} />
            {code ? <>
                <p>Password changed. Save your new recovery code.</p>
                <code className="text-break">{code}</code>
            </> : <form onSubmit={submit}>
                <p>Enter your email and the code you saved when you registered.</p>
                <input className="form-control mb-2" type="email" placeholder="Email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                <input className="form-control mb-2" placeholder="Recovery code" required value={form.recovery_code} onChange={e => setForm({ ...form, recovery_code: e.target.value.trim() })} />
                <input className="form-control mb-2" type="password" placeholder="New password" minLength="8" maxLength="128" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                <button className="btn btn-primary" disabled={busy}>Change password</button>
            </form>}
            <Link className="mt-3" to="/login">Back to login</Link>
        </div>
    </div>;
}

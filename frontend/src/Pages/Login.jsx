import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService, errorMessage } from '../services/api.service';
import Alert from '../components/Alert';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    async function submit(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const response = await authService.login(email, password);
            localStorage.setItem('token', response.token);
            navigate('/feed', { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="container d-flex flex-column flex-lg-row justify-content-center align-items-center min-vh-75 gap-4 py-5">
            <div className="text-center text-lg-start">
                <h1 className="text-primary fw-bold fs-0 d-flex align-items-center justify-content-center justify-content-lg-start gap-3">
                    <img src="/social-connect-icon.png" width="56" height="56" alt="" />
                    Social Connect
                </h1>
                <p className="fs-4">Connect with friends and the world around you on Social Connect.</p>
            </div>
            <form className="w-100 bg-white shadow rounded p-4" style={{ maxWidth: '28rem' }} onSubmit={submit}>
                <Alert message={error} />
                <input className="form-control my-3" type="email" placeholder="Email" aria-label="Email" value={email} onChange={e => setEmail(e.target.value)} required />
                <input className="form-control my-3" type="password" placeholder="Password" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} required />
                <button className="btn btn-primary w-100 my-3 fw-bold" disabled={busy}>Log in</button>
                <div className="text-center mb-3"><Link to="/find-account">Forgot your password?</Link></div>
                <div className="text-center"><Link className="btn btn-success fw-bold" to="/register">Create account</Link></div>
            </form>
        </div>
    );
}

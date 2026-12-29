import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService, errorMessage } from '../services/api.service';
import Alert from '../components/Alert';

export default function Register() {
    const [form, setForm] = useState({ first_name: '', last_name: '', birth_date: '', gender: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [code, setCode] = useState('');
    const navigate = useNavigate();

    function change(event) {
        setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
    }

    async function submit(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const response = await authService.register(form);
            setCode(response.recovery_code);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    if (code) return <div className="container py-5"><div className="card card-body shadow-sm mx-auto" style={{ maxWidth: '34rem' }}>
        <h3>Account created</h3><p>Keep this code in a safe place. You will need it to reset your password.</p>
        <code className="text-break">{code}</code><button className="btn btn-primary mt-3" onClick={() => navigate('/login')}>Continue to login</button>
    </div></div>;

    return (
        <div className="container d-flex flex-column align-items-center py-5">
            <h1 className="text-primary fw-bold">Social Connect</h1>
            <form className="bg-white shadow rounded p-4 w-100" style={{ maxWidth: '30rem' }} onSubmit={submit}>
                <h3 className="text-center fw-bold">Create a new account</h3>
                <Alert message={error} />
                <div className="row g-2">
                    <div className="col"><input className="form-control" name="first_name" placeholder="First name" maxLength="50" onChange={change} required /></div>
                    <div className="col"><input className="form-control" name="last_name" placeholder="Last name" maxLength="50" onChange={change} required /></div>
                </div>
                <label className="form-label mt-3" htmlFor="birth">Date of birth</label>
                <input id="birth" className="form-control" type="date" name="birth_date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} onChange={change} required />
                <label className="form-label mt-3" htmlFor="gender">Gender</label>
                <select id="gender" className="form-select" name="gender" value={form.gender} onChange={change} required>
                    <option value="">Select</option>
                    {[['Feminino', 'Female'], ['Masculino', 'Male'], ['Outro', 'Other']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <input className="form-control mt-3" type="email" name="email" placeholder="Email" maxLength="100" onChange={change} required />
                <input className="form-control mt-2" type="password" name="password" placeholder="Password" minLength="8" maxLength="128" onChange={change} required />
                <button className="btn btn-success w-100 mt-3" disabled={busy}>Sign up</button>
                <div className="text-center mt-3"><Link to="/login">Already have an account?</Link></div>
            </form>
        </div>
    );
}

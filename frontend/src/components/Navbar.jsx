import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth.utils';

export default function Navbar() {
    const [term, setTerm] = useState('');
    const navigate = useNavigate();

    function search(event) {
        event.preventDefault();
        navigate(`/search?query=${encodeURIComponent(term.trim())}`);
    }

    function signOut() {
        logout();
        navigate('/login', { replace: true });
    }

    return (
        <nav className="navbar navbar-expand-lg sticky-top bg-white border-bottom py-2">
            <div className="container-fluid d-flex flex-wrap gap-2 align-items-center">
                <Link className="navbar-brand d-flex align-items-center gap-2 text-primary fw-bold" to="/feed">
                    <img src="/social-connect-icon.png" width="40" height="40" alt="" /> Social Connect
                </Link>
                <form className="d-flex flex-grow-1" style={{ maxWidth: '22rem' }} onSubmit={search}>
                    <input className="form-control me-2" type="search" placeholder="Search people" aria-label="Search people"
                        value={term} onChange={event => setTerm(event.target.value)} />
                    <button className="btn btn-outline-primary" type="submit" aria-label="Search"><i className="bi bi-search" /></button>
                </form>
                <div className="d-flex flex-wrap align-items-center gap-1">
                    <NavLink className="nav-link" to="/feed">Home</NavLink>
                    <NavLink className="nav-link" to="/friends">Friends</NavLink>
                    <NavLink className="nav-link" to="/users">Users</NavLink>
                    <NavLink className="nav-link" to="/profile">Profile</NavLink>
                    <button className="btn btn-outline-secondary btn-sm" onClick={signOut}>Log out</button>
                </div>
            </div>
        </nav>
    );
}

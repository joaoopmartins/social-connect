import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Login from './Pages/Login';
import Register from './Pages/Register';
import FindAccount from './Pages/FindAccount';
import Feed from './Pages/Feed';
import Friends from './Pages/Friends';
import Profile from './Pages/Profile';
import SearchPage from './Pages/SearchPage';
import AllUsers from './Pages/AllUsers';
import RotaProtegida from './components/RotaProtegida';
import Footer from './components/Footer';

export default function App() {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const titles = { '/feed': 'Home', '/friends': 'Friends', '/register': 'Registration', '/login': 'Login', '/search': 'Search', '/profile': 'Profile', '/users': 'Users' };
        document.title = titles[location.pathname] ? `Social Connect - ${titles[location.pathname]}` : 'Social Connect';
    }, [location.pathname]);

    useEffect(() => {
        const expire = () => navigate('/login', { replace: true });
        window.addEventListener('session-expired', expire);
        return () => window.removeEventListener('session-expired', expire);
    }, [navigate]);

    const protectedPage = page => <RotaProtegida>{page}</RotaProtegida>;

    return (
        <div className="d-flex flex-column min-vh-100">
            <main className="flex-grow-1">
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/find-account" element={<FindAccount />} />
                    <Route path="/feed" element={protectedPage(<Feed />)} />
                    <Route path="/friends" element={protectedPage(<Friends />)} />
                    <Route path="/profile" element={protectedPage(<Profile />)} />
                    <Route path="/profile/:id" element={protectedPage(<Profile />)} />
                    <Route path="/users" element={protectedPage(<AllUsers />)} />
                    <Route path="/search" element={protectedPage(<SearchPage />)} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

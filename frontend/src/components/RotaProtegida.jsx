import { Navigate } from 'react-router-dom';
import { getLoggedUserId } from '../utils/auth.utils';

export default function RotaProtegida({ children }) {
    return getLoggedUserId() ? children : <Navigate to="/login" replace />;
}

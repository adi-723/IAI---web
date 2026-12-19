
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({
    allowedRoles,
    allowPasswordChange = false
}) {

    const {
        user,
        loading,
        mustChangePassword
    } = useAuth();

    const location = useLocation();

    if (loading) {
        return <p>Verificando sesión...</p>;
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Solo permite la ruta de cambio de contraseña
    // mientras el usuario tenga el cambio obligatorio.
    if (mustChangePassword && !allowPasswordChange) {
        return (
            <Navigate
                to="/cambiar-password"
                replace
            />
        );
    }

    // Si ya cambió su contraseña, no necesita volver a esta página.
    if (allowPasswordChange && !mustChangePassword) {
        return (
            <Navigate
                to={user.role === "Editor" ? "/admin/news" : "/admin"}
                replace
            />
        );
    }

    if (
        allowedRoles &&
        !allowedRoles.includes(user.role)
    ) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;

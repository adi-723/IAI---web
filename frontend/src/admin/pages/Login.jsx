
import { useState } from "react";

import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useAdminLanguage } from "../context/AdminLanguageContext";

import "../styles/Login.css";

function Login() {

    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();
    const { t } = useAdminLanguage();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Traducir algunos mensajes que devuelve el backend
    function translateError(message) {

        const errors = {
            "Correo o contraseña incorrectos.":
                t.login.errors.invalidCredentials,

            "Esta cuenta se encuentra deshabilitada.":
                t.login.errors.disabledAccount,

            "Debes verificar tu correo institucional.":
                t.login.errors.verifyEmail,

            "El rol de esta cuenta no está autorizado.":
                t.login.errors.unauthorizedRole
        };

        return errors[message] || message;
    }

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await login(email, password);

            // Si debe cambiar su contraseña temporal
            if (data.must_change_password) {

                navigate("/cambiar-password", {
                    replace: true
                });

                return;
            }

            // Volver a la ruta que intentó visitar
            const previousPath = location.state?.from?.pathname;

            if (previousPath) {

                navigate(previousPath, {
                    replace: true
                });

                return;
            }

            // Redirección según el rol
            if (data.user.role === "Administrador") {

                navigate("/admin", {
                    replace: true
                });

            } else if (data.user.role === "Editor") {

                navigate("/admin/news", {
                    replace: true
                });

            } else {

                navigate("/", {
                    replace: true
                });

            }

        } catch (error) {

            setError(translateError(error.message));

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="login-page">

            <div className="login-content">

                <Link to="/" className="login-back">
                    ← {t.login.back}
                </Link>

                <div className="login-card">

                    <div className="login-logo">
                        IAI
                    </div>

                    <h1>
                        {t.login.title}
                    </h1>

                    <p>
                        {t.login.description}
                    </p>

                    {error && (

                        <div className="login-error">
                            {error}
                        </div>

                    )}

                    <form onSubmit={handleSubmit}>

                        <label>
                            {t.login.email}
                        </label>

                        <input
                            type="email"
                            placeholder={t.login.emailPlaceholder}
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />

                        <label>
                            {t.login.password}
                        </label>

                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? t.login.loading
                                : t.login.submit}
                        </button>

                    </form>

                </div>

            </div>

        </div>

    );

}

export default Login;


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import "../styles/Login.css";

function ChangePassword() {

    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (newPassword.length < 8) {
            setError("La nueva contraseña debe tener al menos 8 caracteres.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Las contraseñas nuevas no coinciden.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                "http://localhost:5000/api/auth/changePassword.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                        confirmPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "No se pudo cambiar la contraseña."
                );
            }

            setSuccess(data.message);

            // La sesión actual queda autenticada con la contraseña nueva.
            // El backend ya actualizó must_change_password.
            // Recargamos el estado de sesión en el siguiente paso.

            window.location.href =
                user?.role === "Editor"
                    ? "/admin/news"
                    : "/admin";

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    return (

        <div className="login-page">

            <div className="login-content">

                <div className="login-card">

                    <div className="login-logo">
                        IAI
                    </div>

                    <h1>Cambiar contraseña</h1>

                    <p>
                        Por seguridad, debes crear una nueva contraseña
                        antes de continuar.
                    </p>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <p>{success}</p>
                    )}

                    <form onSubmit={handleSubmit}>

                        <label>Contraseña actual</label>

                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(event) =>
                                setCurrentPassword(event.target.value)
                            }
                            required
                        />

                        <label>Nueva contraseña</label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(event) =>
                                setNewPassword(event.target.value)
                            }
                            minLength={8}
                            required
                        />

                        <label>Confirmar nueva contraseña</label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(event.target.value)
                            }
                            minLength={8}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading
                                ? "Guardando..."
                                : "Cambiar contraseña"}
                        </button>

                    </form>

                </div>

            </div>

        </div>

    );
}

export default ChangePassword;

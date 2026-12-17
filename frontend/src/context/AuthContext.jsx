
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const AuthContext = createContext(null);

const API_URL = "http://localhost:5000/api/auth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [mustChangePassword, setMustChangePassword] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkSession() {
            try {
                const response = await fetch(`${API_URL}/me.php`, {
                    method: "GET",
                    credentials: "include"
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    setUser(data.user);
                    setMustChangePassword(
                        Boolean(data.must_change_password)
                    );
                } else {
                    setUser(null);
                    setMustChangePassword(false);
                }
            } catch (error) {
                console.error("Error al comprobar sesión:", error);
                setUser(null);
                setMustChangePassword(false);
            } finally {
                setLoading(false);
            }
        }

        checkSession();
    }, []);

    async function login(email, password) {
        const response = await fetch(`${API_URL}/login.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "No se pudo iniciar sesión"
            );
        }

        setUser(data.user);
        setMustChangePassword(
            Boolean(data.must_change_password)
        );

        return data;
    }

    async function logout() {
        const response = await fetch(`${API_URL}/logout.php`, {
            method: "POST",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "No se pudo cerrar sesión"
            );
        }

        setUser(null);
        setMustChangePassword(false);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                mustChangePassword,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}


import { useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";

import { useLanguage } from "../../context/LanguageContext";

import es from "../translations/es";
import en from "../translations/en";

import "../styles/AdminPages.css";

const API_URL = "http://localhost:5000/api/research";

function ResearchGroups() {

    const { language } = useLanguage();

    const t = language === "es" ? es : en;

    // Estados
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        summary: "",
        description: "",
        image: ""
    });

    // =====================================================
    // CARGAR GRUPOS DESDE LA BASE DE DATOS
    // =====================================================

    async function loadGroups() {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/getAll.php?language=${language}`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    (language === "es"
                        ? "No se pudieron cargar las investigaciones."
                        : "Could not load research groups.")
                );
            }

            setGroups(Array.isArray(data) ? data : []);

        } catch (err) {

            console.error("Error cargando investigaciones:", err);

            setError(
                err.message ||
                (language === "es"
                    ? "Error al conectar con el servidor."
                    : "Server connection error.")
            );

        } finally {

            setLoading(false);

        }
    }

    // Cargar nuevamente cuando cambie el idioma
    useEffect(() => {
        loadGroups();
    }, [language]);

    // =====================================================
    // CREAR INVESTIGACIÓN
    // =====================================================

    function handleInputChange(e) {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function createGroup(e) {

        e.preventDefault();

        try {

            setSaving(true);
            setFormError("");

            const response = await fetch(`${API_URL}/create.php`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...formData,
                    language
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    (language === "es"
                        ? "No se pudo crear la investigación."
                        : "Could not create the research group.")
                );
            }

            // Limpiar formulario.
            setFormData({
                name: "",
                summary: "",
                description: "",
                image: ""
            });

            // Cerrar formulario.
            setShowCreateForm(false);

            // Actualizar tabla.
            await loadGroups();

        } catch (err) {

            console.error("Error creando investigación:", err);

            setFormError(err.message);

        } finally {

            setSaving(false);

        }
    }

    // =====================================================
    // RENDERIZADO
    // =====================================================

    return (

        <AdminLayout>

            <div className="admin-page">

                {/* CABECERA */}

                <div className="admin-page-header">

                    <div>

                        <h1>
                            {t.research.title}
                        </h1>

                        <p>
                            {t.research.description}
                        </p>

                    </div>

                    <button
                        type="button"
                        className="admin-primary-button"
                        onClick={() => {
                            setFormError("");
                            setShowCreateForm(true);
                        }}
                    >
                        + {t.research.add}
                    </button>

                </div>

                {/* FORMULARIO PARA CREAR INVESTIGACIÓN */}

                {showCreateForm && (

                    <div className="admin-table-card" style={{ marginBottom: "24px" }}>

                        <h2>
                            {language === "es"
                                ? "Nueva investigación"
                                : "New research group"}
                        </h2>

                        <form onSubmit={createGroup}>

                            <div style={{ marginBottom: "16px" }}>
                                <label>
                                    {language === "es" ? "Nombre" : "Name"}
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    style={{ display: "block", width: "100%", marginTop: "6px" }}
                                />
                            </div>

                            <div style={{ marginBottom: "16px" }}>
                                <label>
                                    {language === "es" ? "Resumen" : "Summary"}
                                </label>

                                <textarea
                                    name="summary"
                                    value={formData.summary}
                                    onChange={handleInputChange}
                                    rows="3"
                                    style={{ display: "block", width: "100%", marginTop: "6px" }}
                                />
                            </div>

                            <div style={{ marginBottom: "16px" }}>
                                <label>
                                    {language === "es" ? "Descripción" : "Description"}
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="5"
                                    style={{ display: "block", width: "100%", marginTop: "6px" }}
                                />
                            </div>

                            <div style={{ marginBottom: "16px" }}>
                                <label>
                                    {language === "es" ? "Ruta de imagen" : "Image path"}
                                </label>

                                <input
                                    type="text"
                                    name="image"
                                    value={formData.image}
                                    onChange={handleInputChange}
                                    placeholder="/uploads/research/imagen.jpg"
                                    style={{ display: "block", width: "100%", marginTop: "6px" }}
                                />
                            </div>

                            {formError && (
                                <p className="admin-error-message">
                                    {formError}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="admin-primary-button"
                                disabled={saving}
                            >
                                {saving
                                    ? (language === "es" ? "Guardando..." : "Saving...")
                                    : (language === "es" ? "Guardar investigación" : "Save research group")}
                            </button>

                            <button
                                type="button"
                                className="admin-action-button"
                                onClick={() => setShowCreateForm(false)}
                                disabled={saving}
                                style={{ marginLeft: "12px" }}
                            >
                                {language === "es" ? "Cancelar" : "Cancel"}
                            </button>

                        </form>

                    </div>

                )}

                {/* CARGANDO */}

                {loading && (

                    <div className="admin-table-card">
                        <p>
                            {language === "es"
                                ? "Cargando grupos de investigación..."
                                : "Loading research groups..."}
                        </p>
                    </div>

                )}

                {/* ERROR */}

                {!loading && error && (

                    <div className="admin-table-card">

                        <p className="admin-error-message">
                            {error}
                        </p>

                        <button
                            type="button"
                            className="admin-primary-button"
                            onClick={loadGroups}
                        >
                            {language === "es"
                                ? "Reintentar"
                                : "Retry"}
                        </button>

                    </div>

                )}

                {/* TABLA */}

                {!loading && !error && (

                    <div className="admin-table-card">

                        <table className="admin-table">

                            <thead>

                                <tr>

                                    <th>
                                        {t.research.name}
                                    </th>

                                    <th>
                                        {t.research.researchers}
                                    </th>

                                    <th>
                                        {t.research.papers}
                                    </th>

                                    <th>
                                        {t.research.status}
                                    </th>

                                    <th>
                                        {t.research.actions}
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {groups.length === 0 ? (

                                    <tr>
                                        <td colSpan="5">
                                            {language === "es"
                                                ? "No hay grupos de investigación registrados."
                                                : "No research groups registered."}
                                        </td>
                                    </tr>

                                ) : (

                                    groups.map((group) => (

                                        <tr key={group.id}>

                                            <td>
                                                {group.name}
                                            </td>

                                            <td>
                                                {group.researchers_count}
                                            </td>

                                            <td>
                                                —
                                            </td>

                                            <td>

                                                {Number(group.active) === 1 ? (

                                                    <span className="status-active">
                                                        {t.research.active}
                                                    </span>

                                                ) : (

                                                    <span className="status-inactive">
                                                        {language === "es"
                                                            ? "Inactivo"
                                                            : "Inactive"}
                                                    </span>

                                                )}

                                            </td>

                                            <td>

                                                <button
                                                    type="button"
                                                    className="admin-action-button"
                                                    onClick={() => {
                                                        // Próximo paso: editar grupo.
                                                    }}
                                                >
                                                    {t.research.edit}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-delete-button"
                                                    onClick={() => {
                                                        // Próximo paso: eliminar grupo.
                                                    }}
                                                >
                                                    {t.research.delete}
                                                </button>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </AdminLayout>

    );
}

export default ResearchGroups;

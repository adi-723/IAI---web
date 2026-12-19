import { useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";

import { useLanguage } from "../../context/LanguageContext";

import es from "../translations/es";
import en from "../translations/en";

import "../styles/AdminPages.css";
import "../styles/AdminResearchGroups.css";

const API_URL = "http://localhost:5000/api/research";

function ResearchGroups() {

    const { language } = useLanguage();

    const t = language === "es" ? es : en;

    // =====================================================
    // ESTADOS
    // =====================================================

    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);
    const [deletingGroup, setDeletingGroup] = useState(null);

    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [imageFile, setImageFile] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        summary: "",
        description: "",
        image: ""
    });

    // =====================================================
    // TEXTOS SEGÚN IDIOMA
    // =====================================================

    const messages = {
        newTitle: language === "es"
            ? "Nueva investigación"
            : "New research group",

        editTitle: language === "es"
            ? "Editar investigación"
            : "Edit research group",

        newDescription: language === "es"
            ? "Completa la información de la investigación."
            : "Complete the research group information.",

        editDescription: language === "es"
            ? "Modifica la información de la investigación."
            : "Update the research group information.",

        name: language === "es" ? "Nombre" : "Name",
        summary: language === "es" ? "Resumen" : "Summary",
        description: language === "es" ? "Descripción" : "Description",
        image: language === "es" ? "Imagen" : "Image",

        cancel: language === "es" ? "Cancelar" : "Cancel",

        save: language === "es"
            ? "Guardar investigación"
            : "Save research group",

        saveChanges: language === "es"
            ? "Guardar cambios"
            : "Save changes",

        saving: language === "es" ? "Guardando..." : "Saving...",

        createSuccess: language === "es"
            ? "Investigación creada correctamente."
            : "Research group created successfully.",

        updateSuccess: language === "es"
            ? "Investigación actualizada correctamente."
            : "Research group updated successfully.",

        deleteTitle: language === "es"
            ? "Desactivar investigación"
            : "Deactivate research group",

        deleteQuestion: language === "es"
            ? "¿Estás seguro de que deseas desactivar esta investigación?"
            : "Are you sure you want to deactivate this research group?",

        deleteWarning: language === "es"
            ? "La investigación dejará de mostrarse en el sitio público, pero sus datos y asociaciones se conservarán."
            : "The research group will no longer appear on the public website, but its data and associations will be preserved.",

        confirmDelete: language === "es"
            ? "Sí, desactivar"
            : "Yes, deactivate",

        deleting: language === "es"
            ? "Desactivando..."
            : "Deactivating...",

        deleteSuccess: language === "es"
            ? "Investigación desactivada correctamente."
            : "Research group deactivated successfully.",
        
        deactivate: language === "es"
            ? "Desactivar"
            : "Deactivate",

        activate: language === "es"
            ? "Activar"
            : "Activate",

        activating: language === "es"
            ? "Activando..."
            : "Activating...",

        activateSuccess: language === "es"
            ? "Investigación activada correctamente."
            : "Research group activated successfully."
    };

    // =====================================================
    // LIMPIAR FORMULARIO
    // =====================================================

    function resetForm() {

        setFormData({
            name: "",
            summary: "",
            description: "",
            image: ""
        });

        setImageFile(null);
        setEditingGroup(null);
        setFormError("");

        const input = document.getElementById("research-image");

        if (input) {
            input.value = "";
        }

    }

    // =====================================================
    // CERRAR MODAL
    // =====================================================

    function closeForm() {

        if (saving || uploadingImage) return;

        setShowCreateForm(false);

        resetForm();

    }

    // =====================================================
    // CONTROLAR EL COMPORTAMIENTO DE LOS MODALES
    // =====================================================

    useEffect(() => {

        const modalOpen = showCreateForm || deletingGroup !== null;

        if (!modalOpen) return;

        function handleEscape(e) {

            if (e.key === "Escape" && !saving && !uploadingImage) {

                setShowCreateForm(false);
                setDeletingGroup(null);

                resetForm();

            }

        }

        document.body.style.overflow = "hidden";

        window.addEventListener("keydown", handleEscape);

        return () => {

            document.body.style.overflow = "";

            window.removeEventListener("keydown", handleEscape);

        };

    }, [showCreateForm, deletingGroup, saving, uploadingImage]);

    // =====================================================
    // CARGAR INVESTIGACIONES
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

    // Recargar cuando cambie el idioma

    useEffect(() => {

        loadGroups();

    }, [language]);

    // =====================================================
    // MANEJAR LOS CAMPOS DEL FORMULARIO
    // =====================================================

    function handleInputChange(e) {

        const { name, value } = e.target;

        setFormData(previousData => ({
            ...previousData,
            [name]: value
        }));

    }

    // =====================================================
    // ABRIR FORMULARIO PARA CREAR
    // =====================================================

    function openCreateForm() {

        resetForm();

        setShowCreateForm(true);

    }

    // =====================================================
    // ABRIR FORMULARIO PARA EDITAR
    // =====================================================

    function editGroup(group) {

        // No permitimos editar investigaciones inactivas.

        if (Number(group.active) !== 1) return;

        resetForm();

        setEditingGroup(group);

        setFormData({
            name: group.name || "",
            summary: group.summary || "",
            description: group.description || "",
            image: group.image || ""
        });

        setFormError("");

        setShowCreateForm(true);

    }

    // =====================================================
    // SELECCIONAR Y SUBIR IMAGEN
    // =====================================================

    async function handleImageChange(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert(
                language === "es"
                    ? "Selecciona un archivo de imagen."
                    : "Please select an image file."
            );

            event.target.value = "";

            return;

        }

        setImageFile(file);
        setUploadingImage(true);

        try {

            const imageData = new FormData();

            imageData.append("image", file);

            const response = await fetch(
                `${API_URL}/uploadImage.php`,
                {
                    method: "POST",
                    body: imageData
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    (language === "es"
                        ? "No se pudo subir la imagen."
                        : "Could not upload the image.")
                );

            }

            if (!data.image) {

                throw new Error(
                    language === "es"
                        ? "El servidor no devolvió la ruta de la imagen."
                        : "The server did not return the image path."
                );

            }

            setFormData(previousData => ({
                ...previousData,
                image: data.image
            }));

        } catch (err) {

            console.error("Error subiendo imagen:", err);

            alert(err.message);

            setImageFile(null);

            event.target.value = "";

        } finally {

            setUploadingImage(false);

        }

    }

    // =====================================================
    // QUITAR IMAGEN
    // =====================================================

    function removeImage() {

        setImageFile(null);

        setFormData(previousData => ({
            ...previousData,
            image: ""
        }));

        const input = document.getElementById("research-image");

        if (input) {
            input.value = "";
        }

    }

    // =====================================================
    // CREAR O ACTUALIZAR INVESTIGACIÓN
    // =====================================================

    async function saveGroup(e) {

        e.preventDefault();

        if (uploadingImage) return;

        try {

            setSaving(true);
            setFormError("");

            const isEditing = editingGroup !== null;

            const endpoint = isEditing
                ? `${API_URL}/update.php`
                : `${API_URL}/create.php`;

            const method = isEditing ? "PUT" : "POST";

            const body = {
                ...formData,
                language
            };

            // Si estamos editando, agregamos el ID.

            if (isEditing) {
                body.id = editingGroup.id;
            }

            const response = await fetch(endpoint, {
                method,
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error ||
                    data.message ||
                    (language === "es"
                        ? "No se pudo guardar la investigación."
                        : "Could not save the research group.")
                );

            }

            alert(
                isEditing
                    ? messages.updateSuccess
                    : messages.createSuccess
            );

            // Limpiar formulario.

            resetForm();

            // Cerrar modal.

            setShowCreateForm(false);

            // Actualizar tabla.

            await loadGroups();

        } catch (err) {

            console.error("Error guardando investigación:", err);

            setFormError(err.message);

        } finally {

            setSaving(false);

        }

    }

    // =====================================================
    // ABRIR CONFIRMACIÓN PARA DESACTIVAR
    // =====================================================

    function confirmDeleteGroup(group) {

        if (Number(group.active) !== 1) return;

        setDeletingGroup(group);

    }

    // =====================================================
    // DESACTIVAR INVESTIGACIÓN
    // =====================================================

    async function deleteGroup() {

        if (!deletingGroup) return;

        try {

            setSaving(true);

            const response = await fetch(
                `${API_URL}/delete.php`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        id: deletingGroup.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error ||
                    data.message ||
                    (language === "es"
                        ? "No se pudo desactivar la investigación."
                        : "Could not deactivate the research group.")
                );

            }

            alert(messages.deleteSuccess);

            setDeletingGroup(null);

            await loadGroups();

        } catch (err) {

            console.error("Error desactivando investigación:", err);

            alert(err.message);

        } finally {

            setSaving(false);

        }

    }

    // =====================================================
    // ACTIVAR INVESTIGACIÓN
    // =====================================================

    async function activateGroup(group) {

        try {

            setSaving(true);

            const response = await fetch(
                `${API_URL}/activate.php`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        id: group.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error ||
                    data.message ||
                    (language === "es"
                        ? "No se pudo activar la investigación."
                        : "Could not activate the research group.")
                );

            }

            alert(messages.activateSuccess);

            await loadGroups();

        } catch (err) {

            console.error("Error activando investigación:", err);

            alert(err.message);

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

                {/* ========================================= */}
                {/* CABECERA */}
                {/* ========================================= */}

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
                        onClick={openCreateForm}
                    >
                        + {t.research.add}
                    </button>

                </div>

                {/* ========================================= */}
                {/* MODAL CREAR / EDITAR */}
                {/* ========================================= */}

                {showCreateForm && (

                    <div
                        className="research-modal-overlay"
                        onClick={closeForm}
                    >

                        <div
                            className="research-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            {/* CABECERA */}

                            <div className="research-modal-header">

                                <div>

                                    <h2>
                                        {editingGroup
                                            ? messages.editTitle
                                            : messages.newTitle}
                                    </h2>

                                    <p>
                                        {editingGroup
                                            ? messages.editDescription
                                            : messages.newDescription}
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="research-modal-close"
                                    onClick={closeForm}
                                    disabled={saving || uploadingImage}
                                >
                                    ×
                                </button>

                            </div>

                            {/* FORMULARIO */}

                            <form onSubmit={saveGroup}>

                                <div className="research-modal-body">

                                    {/* NOMBRE */}

                                    <div className="research-form-field">

                                        <label htmlFor="research-name">
                                            {messages.name} *
                                        </label>

                                        <input
                                            id="research-name"
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                        />

                                    </div>

                                    {/* RESUMEN */}

                                    <div className="research-form-field">

                                        <label htmlFor="research-summary">
                                            {messages.summary}
                                        </label>

                                        <textarea
                                            id="research-summary"
                                            name="summary"
                                            value={formData.summary}
                                            onChange={handleInputChange}
                                            rows="3"
                                        />

                                    </div>

                                    {/* DESCRIPCIÓN */}

                                    <div className="research-form-field">

                                        <label htmlFor="research-description">
                                            {messages.description}
                                        </label>

                                        <textarea
                                            id="research-description"
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            rows="5"
                                        />

                                    </div>

                                    {/* IMAGEN */}

                                    <div className="research-form-field">

                                        <label>
                                            {messages.image}
                                        </label>

                                        <div className="admin-image-control">

                                            {!formData.image && (

                                                <label
                                                    htmlFor="research-image"
                                                    className="admin-image-button"
                                                >
                                                    {uploadingImage
                                                        ? (language === "es"
                                                            ? "Subiendo imagen..."
                                                            : "Uploading image...")
                                                        : (language === "es"
                                                            ? "+ Subir imagen"
                                                            : "+ Upload image")}
                                                </label>

                                            )}

                                            {formData.image && (

                                                <>

                                                    <span className="admin-image-icon">
                                                        🖼
                                                    </span>

                                                    <span
                                                        className="admin-image-filename"
                                                        title={formData.image}
                                                    >
                                                        {formData.image.split("/").pop()}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        className="admin-image-remove"
                                                        onClick={removeImage}
                                                        disabled={uploadingImage}
                                                        title={language === "es"
                                                            ? "Quitar imagen"
                                                            : "Remove image"}
                                                    >
                                                        🗑
                                                    </button>

                                                </>

                                            )}

                                            <input
                                                id="research-image"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/gif"
                                                onChange={handleImageChange}
                                                disabled={uploadingImage}
                                                hidden
                                            />

                                        </div>

                                        <small className="admin-image-help">
                                            {language === "es"
                                                ? "Selecciona una imagen JPG, PNG, WEBP o GIF."
                                                : "Select a JPG, PNG, WEBP or GIF image."}
                                        </small>

                                    </div>

                                </div>

                                {/* PIE DEL MODAL */}

                                <div className="research-modal-footer">

                                    {formError && (

                                        <p className="admin-error-message">
                                            {formError}
                                        </p>

                                    )}

                                    <button
                                        type="button"
                                        className="research-secondary-button"
                                        onClick={closeForm}
                                        disabled={saving || uploadingImage}
                                    >
                                        {messages.cancel}
                                    </button>

                                    <button
                                        type="submit"
                                        className="admin-primary-button"
                                        disabled={saving || uploadingImage}
                                    >

                                        {saving
                                            ? messages.saving
                                            : editingGroup
                                                ? messages.saveChanges
                                                : messages.save}

                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

                {/* ========================================= */}
                {/* MODAL CONFIRMAR DESACTIVACIÓN */}
                {/* ========================================= */}

                {deletingGroup && (

                    <div
                        className="research-modal-overlay"
                        onClick={() => {
                            if (!saving) {
                                setDeletingGroup(null);
                            }
                        }}
                    >

                        <div
                            className="research-confirm-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="research-confirm-header">

                                <div className="research-confirm-icon">
                                    !
                                </div>

                                <div>

                                    <h2>
                                        {messages.deleteTitle}
                                    </h2>

                                    <p>
                                        {messages.deleteQuestion}
                                    </p>

                                </div>

                            </div>

                            <div className="research-confirm-content">

                                <strong>
                                    {deletingGroup.name}
                                </strong>

                                <p>
                                    {messages.deleteWarning}
                                </p>

                            </div>

                            <div className="research-confirm-footer">

                                <button
                                    type="button"
                                    className="research-secondary-button"
                                    onClick={() => setDeletingGroup(null)}
                                    disabled={saving}
                                >
                                    {messages.cancel}
                                </button>

                                <button
                                    type="button"
                                    className="research-danger-button"
                                    onClick={deleteGroup}
                                    disabled={saving}
                                >
                                    {saving
                                        ? messages.deleting
                                        : messages.confirmDelete}
                                </button>

                            </div>

                        </div>

                    </div>

                )}

                {/* ========================================= */}
                {/* CARGANDO */}
                {/* ========================================= */}

                {loading && (

                    <div className="admin-table-card">

                        <p>
                            {language === "es"
                                ? "Cargando grupos de investigación..."
                                : "Loading research groups..."}
                        </p>

                    </div>

                )}

                {/* ========================================= */}
                {/* ERROR */}
                {/* ========================================= */}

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
                            {language === "es" ? "Reintentar" : "Retry"}
                        </button>

                    </div>

                )}

                {/* ========================================= */}
                {/* TABLA */}
                {/* ========================================= */}

                {!loading && !error && (

                    <div className="admin-table-card">

                        <table className="admin-table">

                            <thead>

                                <tr>

                                    <th>{t.research.name}</th>

                                    <th>{t.research.researchers}</th>

                                    <th>{t.research.papers}</th>

                                    <th>{t.research.status}</th>

                                    <th>{t.research.actions}</th>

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

                                    groups.map(group => (

                                        <tr key={group.id}>

                                            {/* NOMBRE */}

                                            <td>
                                                {group.name}
                                            </td>

                                            {/* INVESTIGADORES */}

                                            <td>
                                                {group.researchers_count ?? 0}
                                            </td>

                                            {/* PAPERS */}

                                            <td>
                                                —
                                            </td>

                                            {/* ESTADO */}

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

                                            {/* ACCIONES */}

                                            <td>

                                                {Number(group.active) === 1 ? (

                                                    <>

                                                        <button
                                                            type="button"
                                                            className="admin-action-button"
                                                            onClick={() => editGroup(group)}
                                                        >
                                                            {t.research.edit}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="admin-delete-button"
                                                            onClick={() => confirmDeleteGroup(group)}
                                                        >
                                                            {messages.deactivate}
                                                        </button>

                                                    </>

                                                ) : (

                                                    <button
                                                        type="button"
                                                        className="admin-action-button"
                                                        onClick={() => activateGroup(group)}
                                                        disabled={saving}
                                                    >
                                                        {saving
                                                            ? messages.activating
                                                            : messages.activate}
                                                    </button>

                                                )}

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

import { useEffect, useRef, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import { useAdminLanguage } from "../context/AdminLanguageContext";

import { get, post, put, remove } from "../../services/api";

const API_URL = "http://localhost:5000/api";

const emptyForm = {
    slug: "",
    name: "",
    last_name: "",
    degree: "",
    position: "",
    area: "",
    summary: "",
    biography: "",
    image: "",
    email: "",
    office: "",
    scholar: "",
    orcid: "",
    researchgate: "",
    website: "",
    active: 1,
    interests: [],
    education: [],
    research_group_ids: []
};

function listToText(value) {
    if (!Array.isArray(value)) return "";

    return value.map(item =>
        typeof item === "string"
            ? item
            : item.interest || item.education || ""
    ).filter(Boolean).join("\n");
}

function textToList(value) {
    return value
        .split("\n")
        .map(item => item.trim())
        .filter(Boolean);
}

function makeSlug(name, lastName) {
    return `${name}-${lastName}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function Investigators() {
    const { language, t } = useAdminLanguage();
    const translations = t.investigators;
    const es = language === "es";

    const imageInputRef = useRef(null);

    const [investigators, setInvestigators] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState(emptyForm);
    const [interestsText, setInterestsText] = useState("");
    const [educationText, setEducationText] = useState("");

    const [uploadingImage, setUploadingImage] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    async function loadInvestigators() {
        try {
            setLoading(true);
            setError("");

            const data = await get(
                `/investigators/getAll.php?language=${language}`
            );

            setInvestigators(
                Array.isArray(data) ? data : data.data || []
            );

        } catch (err) {
            setError(
                err.message ||
                "No se pudieron cargar los investigadores."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadInvestigators();
    }, [language]);

    function openCreateModal() {
        setEditingId(null);
        setForm({ ...emptyForm });
        setInterestsText("");
        setEducationText("");
        setError("");
        setMessage("");
        setModalOpen(true);
    }

    async function openEditModal(id) {
        try {
            setError("");
            setMessage("");

            const response = await get(
                `/investigators/getOne.php?id=${id}&language=${language}`
            );

            const investigator = response.data || response;

            if (!investigator || !investigator.id) {
                throw new Error(
                    es
                        ? "No se pudieron obtener los datos del investigador."
                        : "Could not retrieve investigator information."
                );
            }

            setEditingId(id);

            setForm({
                ...emptyForm,
                ...investigator,
                active: Number(investigator.active ?? 1),
                research_group_ids:
                    investigator.research_group_ids || []
            });

            setInterestsText(
                listToText(investigator.interests)
            );

            setEducationText(
                listToText(investigator.education)
            );

            setModalOpen(true);

        } catch (err) {
            setError(
                err.message ||
                "No se pudo cargar el investigador."
            );
        }
    }

    function closeModal() {
        if (saving || uploadingImage) return;

        setModalOpen(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        setInterestsText("");
        setEducationText("");
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: name === "active" ? Number(value) : value
        }));
    }

    // Subir imagen al servidor
    async function handleImageSelect(event) {
        const file = event.target.files?.[0];

        // Permitir volver a seleccionar el mismo archivo
        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(
                es
                    ? "Selecciona una imagen JPG, PNG, WEBP o GIF."
                    : "Select a JPG, PNG, WEBP or GIF image."
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError(
                es
                    ? "La imagen no puede superar los 5 MB."
                    : "The image cannot exceed 5 MB."
            );
            return;
        }

        try {
            setUploadingImage(true);
            setError("");

            const formData = new FormData();
            formData.append("image", file);

            const response = await fetch(
                `${API_URL}/investigators/uploadImage.php`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }
            );

            let data;

            try {
                data = await response.json();
            } catch {
                throw new Error(
                    es
                        ? "El servidor devolvió una respuesta no válida."
                        : "The server returned an invalid response."
                );
            }

            if (!response.ok || data.success === false || !data.image) {
                throw new Error(
                    data.message ||
                    (es
                        ? "No se pudo subir la imagen."
                        : "Could not upload the image.")
                );
            }

            setForm(previous => ({
                ...previous,
                image: data.image
            }));

        } catch (err) {
            setError(err.message);
        } finally {
            setUploadingImage(false);
        }
    }

    // Quitar ruta de imagen del formulario
    function handleRemoveImage() {
        setForm(previous => ({
            ...previous,
            image: ""
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!form.name.trim() || !form.last_name.trim()) {
            setError(
                es
                    ? "El nombre y el apellido son obligatorios."
                    : "First name and last name are required."
            );
            return;
        }

        if (uploadingImage) {
            setError(
                es
                    ? "Espera a que termine la subida de la imagen."
                    : "Wait until the image upload finishes."
            );
            return;
        }

        const payload = {
            ...form,
            slug: form.slug.trim() ||
                makeSlug(form.name, form.last_name),
            interests: textToList(interestsText),
            education: textToList(educationText),

            // Mantener las relaciones existentes sin mostrar sus IDs
            research_group_ids: form.research_group_ids || []
        };

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (editingId) {
                await put(
                    `/investigators/update.php?id=${editingId}`,
                    payload
                );

                setMessage(
                    es
                        ? "Investigador actualizado correctamente."
                        : "Investigator updated successfully."
                );
            } else {
                await post(
                    "/investigators/create.php",
                    payload
                );

                setMessage(
                    es
                        ? "Investigador creado correctamente."
                        : "Investigator created successfully."
                );
            }

            setModalOpen(false);
            setEditingId(null);

            await loadInvestigators();

        } catch (err) {
            setError(
                err.message ||
                (es
                    ? "No se pudo guardar el investigador."
                    : "Could not save investigator.")
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;

        try {
            setDeleting(true);
            setError("");
            setMessage("");

            await remove(
                `/investigators/delete.php?id=${deleteTarget.id}`
            );

            setDeleteTarget(null);

            setMessage(
                es
                    ? "Investigador eliminado correctamente."
                    : "Investigator deleted successfully."
            );

            await loadInvestigators();

        } catch (err) {
            setError(
                err.message ||
                "No se pudo eliminar el investigador."
            );
        } finally {
            setDeleting(false);
        }
    }

    const fields = [
        {
            name: "name",
            label: es ? "Nombre" : "First name",
            required: true
        },
        {
            name: "last_name",
            label: es ? "Apellido" : "Last name",
            required: true
        },
        {
            name: "degree",
            label: es ? "Grado académico" : "Academic degree"
        },
        {
            name: "position",
            label: es ? "Cargo" : "Position"
        },
        {
            name: "area",
            label: es ? "Área de investigación" : "Research area"
        },
        {
            name: "email",
            label: "Email",
            type: "email"
        },
        {
            name: "office",
            label: es ? "Oficina" : "Office"
        },
        {
            name: "scholar",
            label: "Google Scholar"
        },
        {
            name: "orcid",
            label: "ORCID"
        },
        {
            name: "researchgate",
            label: "ResearchGate"
        },
        {
            name: "website",
            label: es ? "Sitio web" : "Website"
        }
    ];

    return (
        <AdminLayout>
            <div className="admin-page investigators-page">

                <div className="admin-page-header">
                    <div>
                        <h1>{translations.title}</h1>
                        <p>{translations.description}</p>
                    </div>

                    <button
                        type="button"
                        className="admin-primary-button"
                        onClick={openCreateModal}
                    >
                        + {translations.add}
                    </button>
                </div>

                {message && (
                    <div className="investigator-alert success">
                        {message}
                    </div>
                )}

                {error && !modalOpen && (
                    <div className="investigator-alert error">
                        {error}
                    </div>
                )}

                <div className="admin-table-card">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>{translations.name}</th>
                                <th>{translations.degree}</th>
                                <th>{translations.area}</th>
                                <th>{translations.status}</th>
                                <th>{translations.actions}</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="investigator-empty">
                                        {es
                                            ? "Cargando investigadores..."
                                            : "Loading investigators..."}
                                    </td>
                                </tr>
                            ) : investigators.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="investigator-empty">
                                        {es
                                            ? "No hay investigadores registrados."
                                            : "No investigators registered."}
                                    </td>
                                </tr>
                            ) : (
                                investigators.map(investigator => (
                                    <tr key={investigator.id}>
                                        <td className="investigator-name">
                                            {investigator.name}{" "}
                                            {investigator.last_name}
                                        </td>

                                        <td>{investigator.degree || "—"}</td>
                                        <td>{investigator.area || "—"}</td>

                                        <td>
                                            {Number(investigator.active) === 1 ? (
                                                <span className="status-active">
                                                    {translations.active}
                                                </span>
                                            ) : (
                                                <span className="status-inactive">
                                                    {translations.inactive ||
                                                        (es ? "Inactivo" : "Inactive")}
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <div className="investigator-actions">
                                                <button
                                                    type="button"
                                                    className="investigator-edit-button"
                                                    onClick={() =>
                                                        openEditModal(investigator.id)
                                                    }
                                                >
                                                    {translations.edit}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="investigator-delete-button"
                                                    onClick={() =>
                                                        setDeleteTarget(investigator)
                                                    }
                                                >
                                                    {translations.delete}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL AGREGAR / EDITAR */}
                {modalOpen && (
                    <div className="investigator-modal-overlay">
                        <div className="investigator-modal">

                            <div className="investigator-modal-header">
                                <div>
                                    <h2>
                                        {editingId
                                            ? (es
                                                ? "Editar investigador"
                                                : "Edit investigator")
                                            : (es
                                                ? "Agregar investigador"
                                                : "Add investigator")}
                                    </h2>

                                    <p>
                                        {es
                                            ? `Completa la información en ${language.toUpperCase()}. El otro idioma se generará automáticamente.`
                                            : `Complete the information in ${language.toUpperCase()}. The other language will be generated automatically.`}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="investigator-close-button"
                                    onClick={closeModal}
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="investigator-form-grid">

                                    {fields.map(field => (
                                        <label
                                            className="investigator-form-field"
                                            key={field.name}
                                        >
                                            <span>
                                                {field.label}
                                                {field.required && " *"}
                                            </span>

                                            <input
                                                type={field.type || "text"}
                                                name={field.name}
                                                value={form[field.name] || ""}
                                                onChange={handleChange}
                                                required={field.required}
                                            />
                                        </label>
                                    ))}

                                    {/* IMAGEN */}
                                    <div className="investigator-form-field full">
                                        <span>
                                            {es
                                                ? "Imagen del investigador"
                                                : "Investigator image"}
                                        </span>

                                        <div className="investigator-image-control">

                                            {!form.image ? (
                                                <button
                                                    type="button"
                                                    className="investigator-image-select"
                                                    onClick={() =>
                                                        imageInputRef.current?.click()
                                                    }
                                                    disabled={uploadingImage}
                                                >
                                                    <span>＋</span>
                                                    {uploadingImage
                                                        ? (es
                                                            ? "Subiendo imagen..."
                                                            : "Uploading image...")
                                                        : (es
                                                            ? "Seleccionar imagen"
                                                            : "Choose image")}
                                                </button>
                                            ) : (
                                                <>
                                                    <div className="investigator-image-path">
                                                        <span className="investigator-image-file-icon">
                                                            🖼
                                                        </span>

                                                        <span title={form.image}>
                                                            {form.image}
                                                        </span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="investigator-image-remove"
                                                        title={es
                                                            ? "Quitar imagen"
                                                            : "Remove image"}
                                                        onClick={handleRemoveImage}
                                                    >
                                                        🗑
                                                    </button>
                                                </>
                                            )}

                                            <input
                                                ref={imageInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/gif"
                                                hidden
                                                onChange={handleImageSelect}
                                            />
                                        </div>

                                        <small>
                                            {es
                                                ? "Formatos JPG, PNG, WEBP o GIF."
                                                : "JPG, PNG, WEBP or GIF."}
                                        </small>
                                    </div>

                                    {/* RESUMEN */}
                                    <label className="investigator-form-field full">
                                        <span>
                                            {es ? "Resumen" : "Summary"}
                                        </span>

                                        <textarea
                                            name="summary"
                                            value={form.summary || ""}
                                            onChange={handleChange}
                                            rows="3"
                                        />
                                    </label>

                                    {/* BIOGRAFÍA */}
                                    <label className="investigator-form-field full">
                                        <span>
                                            {es ? "Biografía" : "Biography"}
                                        </span>

                                        <textarea
                                            name="biography"
                                            value={form.biography || ""}
                                            onChange={handleChange}
                                            rows="5"
                                        />
                                    </label>

                                    {/* INTERESES */}
                                    <label className="investigator-form-field full">
                                        <span>
                                            {es
                                                ? "Intereses de investigación"
                                                : "Research interests"}
                                        </span>

                                        <textarea
                                            value={interestsText}
                                            onChange={event =>
                                                setInterestsText(event.target.value)
                                            }
                                            placeholder={es
                                                ? "Un interés por línea"
                                                : "One interest per line"}
                                            rows="3"
                                        />
                                    </label>

                                    {/* EDUCACIÓN */}
                                    <label className="investigator-form-field full">
                                        <span>
                                            {es
                                                ? "Formación académica"
                                                : "Education"}
                                        </span>

                                        <textarea
                                            value={educationText}
                                            onChange={event =>
                                                setEducationText(event.target.value)
                                            }
                                            placeholder={es
                                                ? "Una formación por línea"
                                                : "One education entry per line"}
                                            rows="3"
                                        />
                                    </label>

                                    {/* ESTADO */}
                                    <label className="investigator-form-field">
                                        <span>
                                            {es ? "Estado" : "Status"}
                                        </span>

                                        <select
                                            name="active"
                                            value={form.active}
                                            onChange={handleChange}
                                        >
                                            <option value={1}>
                                                {es ? "Activo" : "Active"}
                                            </option>

                                            <option value={0}>
                                                {es ? "Inactivo" : "Inactive"}
                                            </option>
                                        </select>
                                    </label>

                                </div>

                                {error && (
                                    <div className="investigator-alert error">
                                        {error}
                                    </div>
                                )}

                                <div className="investigator-form-actions">
                                    <button
                                        type="button"
                                        className="investigator-cancel-button"
                                        onClick={closeModal}
                                        disabled={saving || uploadingImage}
                                    >
                                        {es ? "Cancelar" : "Cancel"}
                                    </button>

                                    <button
                                        type="submit"
                                        className="investigator-save-button"
                                        disabled={saving || uploadingImage}
                                    >
                                        {saving
                                            ? (es ? "Guardando..." : "Saving...")
                                            : editingId
                                                ? (es
                                                    ? "Guardar cambios"
                                                    : "Save changes")
                                                : (es
                                                    ? "Crear investigador"
                                                    : "Create investigator")}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* CONFIRMACIÓN DE ELIMINACIÓN */}
                {deleteTarget && (
                    <div className="investigator-modal-overlay">
                        <div className="investigator-confirm-modal">

                            <div className="investigator-delete-icon">
                                !
                            </div>

                            <h2>
                                {es
                                    ? "¿Eliminar investigador?"
                                    : "Delete investigator?"}
                            </h2>

                            <p>
                                {es
                                    ? `¿Estás seguro de que deseas eliminar a ${deleteTarget.name} ${deleteTarget.last_name}? Esta acción no se puede deshacer.`
                                    : `Are you sure you want to delete ${deleteTarget.name} ${deleteTarget.last_name}? This action cannot be undone.`}
                            </p>

                            <div className="investigator-form-actions">
                                <button
                                    type="button"
                                    className="investigator-cancel-button"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    {es ? "Cancelar" : "Cancel"}
                                </button>

                                <button
                                    type="button"
                                    className="investigator-danger-button"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting
                                        ? (es ? "Eliminando..." : "Deleting...")
                                        : (es ? "Sí, eliminar" : "Yes, delete")}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </AdminLayout>
    );
}

export default Investigators;

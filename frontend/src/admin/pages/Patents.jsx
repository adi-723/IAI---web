import { useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import { useLanguage } from "../../context/LanguageContext";

import { get, post, put, remove } from "../../services/api";

import "../styles/Patents.css";

const API_URL = "http://localhost:5000/api";

function Patents() {

    const { language } = useLanguage();
    console.log("Idioma recibido por Patentes:", language);

    const [patents, setPatents] = useState([]);
    const [investigators, setInvestigators] = useState([]);
    const [classifications, setClassifications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingPatent, setEditingPatent] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const isEnglish = language === "en";

    const texts = {
        title: isEnglish ? "Patents" : "Patentes",
        subtitle: isEnglish
            ? "Manage the institution's patents."
            : "Administra las patentes del instituto.",

        add: isEnglish ? "Add patent" : "Agregar patente",
        edit: isEnglish ? "Edit" : "Editar",
        deactivate: isEnglish ? "Deactivate" : "Desactivar",

        search: isEnglish
            ? "Search by title or publication number..."
            : "Buscar por título o número de publicación...",

        all: isEnglish ? "All statuses" : "Todos los estados",
        pending: isEnglish ? "Pending" : "Pendiente",
        published: isEnglish ? "Published" : "Publicada",
        granted: isEnglish ? "Granted" : "Concedida",
        rejected: isEnglish ? "Rejected" : "Rechazada",

        number: isEnglish ? "Publication number" : "Número de publicación",
        titleField: isEnglish ? "Title" : "Título",
        summary: isEnglish ? "Summary" : "Resumen",
        status: isEnglish ? "Status" : "Estado",

        applicationDate: isEnglish
            ? "Application date"
            : "Fecha de solicitud",

        publicationDate: isEnglish
            ? "Publication date"
            : "Fecha de publicación",

        grantDate: isEnglish
            ? "Grant date"
            : "Fecha de concesión",

        inventors: isEnglish ? "Inventors" : "Inventores",
        holders: isEnglish ? "Patent holders" : "Titulares",
        classifications: isEnglish
            ? "Technical classifications"
            : "Clasificaciones técnicas",

        registeredInventor: isEnglish
            ? "Registered investigator"
            : "Investigador registrado",

        externalInventor: isEnglish
            ? "External inventor"
            : "Inventor externo",

        firstName: isEnglish ? "First name" : "Nombre",
        lastName: isEnglish ? "Last name" : "Apellido",

        selectInventor: isEnglish
            ? "Select an investigator"
            : "Seleccionar investigador",

        addExternal: isEnglish
            ? "Add external inventor"
            : "Agregar inventor externo",

        addHolder: isEnglish
            ? "Add holder"
            : "Agregar titular",

        holderPlaceholder: isEnglish
            ? "Person or institution name"
            : "Nombre de persona o institución",

        selectClassification: isEnglish
            ? "Select a classification"
            : "Seleccionar clasificación",

        addClassification: isEnglish
            ? "Add classification"
            : "Agregar clasificación",

        save: isEnglish ? "Save patent" : "Guardar patente",
        cancel: isEnglish ? "Cancel" : "Cancelar",

        noPatents: isEnglish
            ? "No patents found."
            : "No se encontraron patentes.",

        loading: isEnglish
            ? "Loading patents..."
            : "Cargando patentes...",

        confirmDeactivate: isEnglish
            ? "Are you sure you want to deactivate this patent?"
            : "¿Estás seguro de que deseas desactivar esta patente?",

        successCreate: isEnglish
            ? "Patent created successfully."
            : "Patente creada correctamente.",

        successUpdate: isEnglish
            ? "Patent updated successfully."
            : "Patente actualizada correctamente.",

        successDeactivate: isEnglish
            ? "Patent deactivated successfully."
            : "Patente desactivada correctamente.",

        required: isEnglish
            ? "Title and summary are required."
            : "El título y el resumen son obligatorios.",

        inventorRequired: isEnglish
            ? "At least one inventor is required."
            : "Debes agregar al menos un inventor.",

        error: isEnglish
            ? "An error occurred."
            : "Ocurrió un error.",

        noClassifications: isEnglish
            ? "No active classifications available."
            : "No hay clasificaciones activas disponibles."
    };

    // --------------------------------------------------
    // CARGAR INFORMACIÓN
    // --------------------------------------------------

    useEffect(() => {
        loadData();
    }, [language]);

    const extractData = (response) => {

        if (Array.isArray(response)) {
            return response;
        }

        if (Array.isArray(response?.data)) {
            return response.data;
        }

        if (Array.isArray(response?.data?.data)) {
            return response.data.data;
        }

        return [];
    };

    const loadData = async () => {

        setLoading(true);
        setError("");

        try {

            const [patentsResponse, investigatorsResponse, classificationsResponse] =
                await Promise.all([

                    get(`/patents/getAll.php?language=${language}`),

                    get(`/investigators/getAll.php?language=${language}`),

                    get(`/patents/getClassifications.php?language=${language}`)
                ]);

            setPatents(extractData(patentsResponse));

            setInvestigators(extractData(investigatorsResponse));

            setClassifications(extractData(classificationsResponse));

        } catch (err) {

            console.error("Error loading patents:", err);

            setError(
                err?.message || texts.error
            );

        } finally {

            setLoading(false);
        }
    };

    // --------------------------------------------------
    // FORMULARIO INICIAL
    // --------------------------------------------------

    const emptyForm = () => ({
        title: "",
        summary: "",
        publication_number: "",
        application_date: "",
        publication_date: "",
        grant_date: "",
        status: "pending",

        inventors: [],
        holders: [],
        classifications: []
    });

    const [form, setForm] = useState(emptyForm());

    // --------------------------------------------------
    // ABRIR MODAL
    // --------------------------------------------------

    const openCreateModal = () => {

        setEditingPatent(null);

        setForm(emptyForm());

        setMessage("");
        setError("");

        setShowModal(true);
    };

    const openEditModal = async (patent) => {

        setMessage("");
        setError("");

        try {

            const response = await get(
                `/patents/getOne.php?id=${patent.id}&language=${language}`
            );

            const data = response?.data || response;

            const currentPatent = data?.data || data;

            setEditingPatent(patent);

            setForm({

                title: currentPatent.title || "",

                summary: currentPatent.summary || "",

                publication_number:
                    currentPatent.publication_number || "",

                application_date:
                    currentPatent.application_date || "",

                publication_date:
                    currentPatent.publication_date || "",

                grant_date:
                    currentPatent.grant_date || "",

                status: currentPatent.status || "pending",

                inventors: (currentPatent.inventors || []).map(inv => ({

                    investigator_id: inv.investigator_id || "",

                    external_first_name: inv.external_first_name || "",

                    external_last_name: inv.external_last_name || ""

                })),

                holders: (currentPatent.holders || []).map(holder => ({
                    name: holder.name || ""
                })),

                classifications: (currentPatent.classifications || []).map(
                    classification => classification.id
                )
            });

            setShowModal(true);

        } catch (err) {

            console.error(err);

            setError(
                err?.message || texts.error
            );
        }
    };

    // --------------------------------------------------
    // MANEJO DE FORMULARIO
    // --------------------------------------------------

    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // --------------------------------------------------
    // INVENTORES
    // --------------------------------------------------

    const addRegisteredInventor = () => {

        setForm(previous => ({

            ...previous,

            inventors: [
                ...previous.inventors,
                {
                    investigator_id: "",
                    external_first_name: "",
                    external_last_name: ""
                }
            ]
        }));
    };

    const addExternalInventor = () => {

        setForm(previous => ({

            ...previous,

            inventors: [
                ...previous.inventors,
                {
                    investigator_id: "",
                    external_first_name: "",
                    external_last_name: "",
                    external: true
                }
            ]
        }));
    };

    const updateInventor = (index, field, value) => {

        setForm(previous => {

            const inventors = [...previous.inventors];

            inventors[index] = {
                ...inventors[index],
                [field]: value
            };

            return {
                ...previous,
                inventors
            };
        });
    };

    const removeInventor = (index) => {

        setForm(previous => ({

            ...previous,

            inventors: previous.inventors.filter(
                (_, i) => i !== index
            )
        }));
    };

    // --------------------------------------------------
    // TITULARES
    // --------------------------------------------------

    const addHolder = () => {

        setForm(previous => ({

            ...previous,

            holders: [
                ...previous.holders,
                { name: "" }
            ]
        }));
    };

    const updateHolder = (index, value) => {

        setForm(previous => {

            const holders = [...previous.holders];

            holders[index] = {
                name: value
            };

            return {
                ...previous,
                holders
            };
        });
    };

    const removeHolder = (index) => {

        setForm(previous => ({

            ...previous,

            holders: previous.holders.filter(
                (_, i) => i !== index
            )
        }));
    };

    // --------------------------------------------------
    // CLASIFICACIONES
    // --------------------------------------------------

    const addClassification = (id) => {

        if (!id) return;

        const classificationId = Number(id);

        if (form.classifications.includes(classificationId)) {
            return;
        }

        setForm(previous => ({

            ...previous,

            classifications: [
                ...previous.classifications,
                classificationId
            ]
        }));
    };

    const removeClassification = (id) => {

        setForm(previous => ({

            ...previous,

            classifications: previous.classifications.filter(
                classificationId => classificationId !== id
            )
        }));
    };

    // --------------------------------------------------
    // GUARDAR PATENTE
    // --------------------------------------------------

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (!form.title.trim() || !form.summary.trim()) {

            setError(texts.required);

            return;
        }

        if (form.inventors.length === 0) {

            setError(texts.inventorRequired);

            return;
        }

        const validInventors = form.inventors.filter(inv => {

            if (inv.external || inv.external_first_name || inv.external_last_name) {

                return (
                    inv.external_first_name?.trim() &&
                    inv.external_last_name?.trim()
                );
            }

            return inv.investigator_id;
        });

        if (validInventors.length !== form.inventors.length) {

            setError(texts.inventorRequired);

            return;
        }

        const payload = {

            title: form.title.trim(),

            summary: form.summary.trim(),

            language,

            publication_number: form.publication_number.trim(),

            application_date: form.application_date || null,

            publication_date: form.publication_date || null,

            grant_date: form.grant_date || null,

            status: form.status,

            inventors: validInventors.map(inv => {

                if (
                    inv.external ||
                    inv.external_first_name ||
                    inv.external_last_name
                ) {

                    return {
                        external_first_name: inv.external_first_name.trim(),
                        external_last_name: inv.external_last_name.trim()
                    };
                }

                return {
                    investigator_id: Number(inv.investigator_id)
                };
            }),

            holders: form.holders
                .map(holder => holder.name.trim())
                .filter(name => name !== ""),

            classifications: form.classifications
        };

        setSaving(true);

        try {

            if (editingPatent) {

                await put(
                    `/patents/update.php?id=${editingPatent.id}`,
                    payload
                );

                setMessage(texts.successUpdate);

            } else {

                await post(
                    "/patents/create.php",
                    payload
                );

                setMessage(texts.successCreate);
            }

            setShowModal(false);

            setForm(emptyForm());

            setEditingPatent(null);

            await loadData();

        } catch (err) {

            console.error("Error saving patent:", err);

            setError(
                err?.message || texts.error
            );

        } finally {

            setSaving(false);
        }
    };

    // --------------------------------------------------
    // DESACTIVAR PATENTE
    // --------------------------------------------------

    const deactivatePatent = async (id) => {

        const confirmed = window.confirm(
            texts.confirmDeactivate
        );

        if (!confirmed) return;

        try {

            await remove(`/patents/deactivate.php?id=${id}`);

            setMessage(texts.successDeactivate);

            await loadData();

        } catch (err) {

            console.error(err);

            setError(
                err?.message || texts.error
            );
        }
    };

    // --------------------------------------------------
    // FILTROS
    // --------------------------------------------------

    const filteredPatents = patents.filter(patent => {

        const matchesSearch =
            (patent.title || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (patent.publication_number || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            patent.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // --------------------------------------------------
    // UTILIDADES
    // --------------------------------------------------

    const getStatusLabel = (status) => {

        const labels = {
            pending: texts.pending,
            published: texts.published,
            granted: texts.granted,
            rejected: texts.rejected
        };

        return labels[status] || status;
    };

    const getInvestigatorName = (investigator) => {

        return (
            investigator.name ||
            `${investigator.first_name || ""} ${investigator.last_name || ""}`.trim() ||
            investigator.full_name ||
            `ID ${investigator.id}`
        );
    };

    const getClassificationName = (classification) => {

        return `${classification.system} - ${classification.code} - ${classification.name || ""}`;
    };

    // --------------------------------------------------
    // RENDERIZADO
    // --------------------------------------------------

    return (

        <AdminLayout>

            <div className="patents-page">

                <div className="patents-header">

                    <div>
                        <h1>{texts.title}</h1>
                        <p>{texts.subtitle}</p>
                    </div>

                    <button
                        className="patent-primary-button"
                        onClick={openCreateModal}
                    >
                        + {texts.add}
                    </button>

                </div>

                {message && (
                    <div className="patent-message success">
                        {message}
                    </div>
                )}

                {error && !showModal && (
                    <div className="patent-message error">
                        {error}
                    </div>
                )}

                <div className="patents-filters">

                    <input
                        type="text"
                        placeholder={texts.search}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="all">{texts.all}</option>
                        <option value="pending">{texts.pending}</option>
                        <option value="published">{texts.published}</option>
                        <option value="granted">{texts.granted}</option>
                        <option value="rejected">{texts.rejected}</option>
                    </select>

                </div>

                <div className="patents-table-container">

                    {loading ? (

                        <p className="patents-empty">
                            {texts.loading}
                        </p>

                    ) : filteredPatents.length === 0 ? (

                        <p className="patents-empty">
                            {texts.noPatents}
                        </p>

                    ) : (

                        <table className="patents-table">

                            <thead>
                                <tr>
                                    <th>{texts.titleField}</th>
                                    <th>{texts.number}</th>
                                    <th>{texts.status}</th>
                                    <th>{texts.publicationDate}</th>
                                    <th>{isEnglish ? "Actions" : "Acciones"}</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredPatents.map(patent => (

                                    <tr key={patent.id}>

                                        <td>
                                            <strong>{patent.title}</strong>

                                            <small>
                                                {patent.summary}
                                            </small>
                                        </td>

                                        <td>
                                            {patent.publication_number || "-"}
                                        </td>

                                        <td>
                                            <span className={`patent-status ${patent.status}`}>
                                                {getStatusLabel(patent.status)}
                                            </span>
                                        </td>

                                        <td>
                                            {patent.publication_date || "-"}
                                        </td>

                                        <td>

                                            <div className="patent-actions">

                                                <button
                                                    className="patent-edit-button"
                                                    onClick={() => openEditModal(patent)}
                                                >
                                                    {texts.edit}
                                                </button>

                                                <button
                                                    className="patent-delete-button"
                                                    onClick={() => deactivatePatent(patent.id)}
                                                >
                                                    {texts.deactivate}
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

            </div>

            {/* MODAL */}

            {showModal && (

                <div
                    className="patent-modal-overlay"
                    onClick={(e) => {

                        if (e.target === e.currentTarget) {
                            setShowModal(false);
                        }

                    }}
                >

                    <div className="patent-modal">

                        <div className="patent-modal-header">

                            <h2>
                                {editingPatent
                                    ? texts.edit
                                    : texts.add}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="patent-form-content">

                                {error && (
                                    <div className="patent-message error">
                                        {error}
                                    </div>
                                )}

                                {/* INFORMACIÓN GENERAL */}

                                <h3>
                                    {isEnglish
                                        ? "General information"
                                        : "Información general"}
                                </h3>

                                <div className="patent-form-group">

                                    <label>{texts.titleField} *</label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="patent-form-group">

                                    <label>{texts.summary} *</label>

                                    <textarea
                                        name="summary"
                                        value={form.summary}
                                        onChange={handleChange}
                                        rows="4"
                                        required
                                    />

                                </div>

                                <div className="patent-form-group">

                                    <label>{texts.number}</label>

                                    <input
                                        type="text"
                                        name="publication_number"
                                        value={form.publication_number}
                                        onChange={handleChange}
                                    />

                                </div>

                                {/* FECHAS */}

                                <h3>
                                    {isEnglish ? "Important dates" : "Fechas importantes"}
                                </h3>

                                <div className="patent-form-grid">

                                    <div className="patent-form-group">

                                        <label>{texts.applicationDate}</label>

                                        <input
                                            type="date"
                                            name="application_date"
                                            value={form.application_date}
                                            onChange={handleChange}
                                        />

                                    </div>

                                    <div className="patent-form-group">

                                        <label>{texts.publicationDate}</label>

                                        <input
                                            type="date"
                                            name="publication_date"
                                            value={form.publication_date}
                                            onChange={handleChange}
                                        />

                                    </div>

                                    <div className="patent-form-group">

                                        <label>{texts.grantDate}</label>

                                        <input
                                            type="date"
                                            name="grant_date"
                                            value={form.grant_date}
                                            onChange={handleChange}
                                        />

                                    </div>

                                </div>

                                <div className="patent-form-group">

                                    <label>{texts.status}</label>

                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                    >
                                        <option value="pending">{texts.pending}</option>
                                        <option value="published">{texts.published}</option>
                                        <option value="granted">{texts.granted}</option>
                                        <option value="rejected">{texts.rejected}</option>
                                    </select>

                                </div>

                                {/* INVENTORES */}

                                <div className="patent-section-header">

                                    <h3>{texts.inventors}</h3>

                                    <div>

                                        <button
                                            type="button"
                                            className="patent-secondary-button"
                                            onClick={addRegisteredInventor}
                                        >
                                            + {texts.registeredInventor}
                                        </button>

                                        <button
                                            type="button"
                                            className="patent-secondary-button"
                                            onClick={addExternalInventor}
                                        >
                                            + {texts.externalInventor}
                                        </button>

                                    </div>

                                </div>

                                {form.inventors.map((inventor, index) => (

                                    <div
                                        className="patent-relation-item"
                                        key={index}
                                    >

                                        {inventor.external ? (

                                            <div className="patent-form-grid">

                                                <input
                                                    type="text"
                                                    placeholder={texts.firstName}
                                                    value={inventor.external_first_name}
                                                    onChange={e => updateInventor(
                                                        index,
                                                        "external_first_name",
                                                        e.target.value
                                                    )}
                                                />

                                                <input
                                                    type="text"
                                                    placeholder={texts.lastName}
                                                    value={inventor.external_last_name}
                                                    onChange={e => updateInventor(
                                                        index,
                                                        "external_last_name",
                                                        e.target.value
                                                    )}
                                                />

                                            </div>

                                        ) : (

                                            <select
                                                value={inventor.investigator_id}
                                                onChange={e => updateInventor(
                                                    index,
                                                    "investigator_id",
                                                    e.target.value
                                                )}
                                            >

                                                <option value="">
                                                    {texts.selectInventor}
                                                </option>

                                                {investigators.map(inv => (

                                                    <option
                                                        key={inv.id}
                                                        value={inv.id}
                                                    >
                                                        {getInvestigatorName(inv)}
                                                    </option>

                                                ))}

                                            </select>

                                        )}

                                        <button
                                            type="button"
                                            className="patent-remove-button"
                                            onClick={() => removeInventor(index)}
                                        >
                                            ×
                                        </button>

                                    </div>

                                ))}

                                {/* TITULARES */}

                                <div className="patent-section-header">

                                    <h3>{texts.holders}</h3>

                                    <button
                                        type="button"
                                        className="patent-secondary-button"
                                        onClick={addHolder}
                                    >
                                        + {texts.addHolder}
                                    </button>

                                </div>

                                {form.holders.map((holder, index) => (

                                    <div
                                        className="patent-relation-item"
                                        key={index}
                                    >

                                        <input
                                            type="text"
                                            placeholder={texts.holderPlaceholder}
                                            value={holder.name}
                                            onChange={e => updateHolder(
                                                index,
                                                e.target.value
                                            )}
                                        />

                                        <button
                                            type="button"
                                            className="patent-remove-button"
                                            onClick={() => removeHolder(index)}
                                        >
                                            ×
                                        </button>

                                    </div>

                                ))}

                                {/* CLASIFICACIONES */}

                                <div className="patent-section-header">

                                    <h3>{texts.classifications}</h3>

                                </div>

                                <select
                                    value=""
                                    onChange={e => addClassification(e.target.value)}
                                >

                                    <option value="">
                                        {texts.selectClassification}
                                    </option>

                                    {classifications
                                        .filter(c => !form.classifications.includes(Number(c.id)))
                                        .map(classification => (

                                            <option
                                                key={classification.id}
                                                value={classification.id}
                                            >
                                                {getClassificationName(classification)}
                                            </option>

                                        ))}

                                </select>

                                {classifications.length === 0 && (
                                    <p className="patent-help-text">
                                        {texts.noClassifications}
                                    </p>
                                )}

                                <div className="patent-selected-classifications">

                                    {form.classifications.map(id => {

                                        const classification = classifications.find(
                                            c => Number(c.id) === Number(id)
                                        );

                                        if (!classification) return null;

                                        return (

                                            <span key={id}>

                                                {getClassificationName(classification)}

                                                <button
                                                    type="button"
                                                    onClick={() => removeClassification(id)}
                                                >
                                                    ×
                                                </button>

                                            </span>
                                        );
                                    })}

                                </div>

                            </div>

                            <div className="patent-modal-footer">

                                <button
                                    type="button"
                                    className="patent-cancel-button"
                                    onClick={() => setShowModal(false)}
                                >
                                    {texts.cancel}
                                </button>

                                <button
                                    type="submit"
                                    className="patent-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? (isEnglish ? "Saving..." : "Guardando...")
                                        : texts.save}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </AdminLayout>
    );
}

export default Patents;
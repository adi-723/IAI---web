
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import AdminLayout from "../components/AdminLayout";
import { useLanguage } from "../../context/LanguageContext";

import es from "../translations/es";
import en from "../translations/en";

import "../styles/AdminPapers.css";

const API_URL = "http://localhost:5000/api/papers";

function Papers() {

    const { language } = useLanguage();
    const t = language === "es" ? es : en;

    const pdfInputRef = useRef(null);

    // =====================================================
    // ESTADOS
    // =====================================================

    const [papers, setPapers] = useState([]);
    const [loadingPapers, setLoadingPapers] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // =====================================================
    // CARGAR PAPERS DESDE LA BASE DE DATOS
    // =====================================================

    useEffect(() => {
        loadPapers();
    }, [language]);

    async function loadPapers() {

        try {

            setLoadingPapers(true);
            setLoadError("");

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
                    data.error ||
                    (language === "es"
                        ? "No se pudieron cargar las publicaciones."
                        : "Could not load papers.")
                );

            }

            if (!Array.isArray(data)) {

                throw new Error(
                    language === "es"
                        ? "La respuesta del servidor no tiene el formato esperado."
                        : "The server response has an unexpected format."
                );

            }

            setPapers(data);

        } catch (err) {

            console.error("Error cargando papers:", err);

            setLoadError(err.message);

        } finally {

            setLoadingPapers(false);

        }

    }

    // =====================================================
    // ABRIR MODAL
    // =====================================================

    function handleOpenModal() {

        setShowModal(true);
        setSelectedFile(null);
        setMessage("");
        setError("");

        if (pdfInputRef.current) {
            pdfInputRef.current.value = "";
        }

    }

    // =====================================================
    // SELECCIONAR PDF
    // =====================================================

    function handleFileChange(event) {

        const file = event.target.files[0];

        setMessage("");
        setError("");

        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {

            setSelectedFile(null);

            setError(
                t.papers.invalidPdf ||
                "Only PDF files are allowed."
            );

            event.target.value = "";
            return;

        }

        const maxSize = 20 * 1024 * 1024;

        if (file.size > maxSize) {

            setSelectedFile(null);

            setError(
                t.papers.pdfTooLarge ||
                "The PDF cannot exceed 20 MB."
            );

            event.target.value = "";
            return;

        }

        setSelectedFile(file);

    }

    // =====================================================
    // QUITAR PDF SELECCIONADO
    // =====================================================

    function handleRemoveFile() {

        if (uploading) return;

        setSelectedFile(null);
        setMessage("");
        setError("");

        if (pdfInputRef.current) {
            pdfInputRef.current.value = "";
        }

    }

    // =====================================================
    // SUBIR Y ANALIZAR PDF
    // =====================================================

    async function handleUpload() {

        setMessage("");
        setError("");

        if (!selectedFile) {

            setError(
                t.papers.requiredPdf ||
                "Please select a PDF file."
            );

            return;

        }

        try {

            setUploading(true);

            // 1. SUBIR PDF

            const formData = new FormData();

            formData.append("paper", selectedFile);

            const uploadResponse = await fetch(
                `${API_URL}/upload.php`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }
            );

            const uploadData = await uploadResponse.json();

            if (!uploadResponse.ok || !uploadData.success) {

                throw new Error(
                    uploadData.error ||
                    uploadData.message ||
                    "Could not upload the PDF."
                );

            }

            // 2. ANALIZAR PDF

            setMessage(
                language === "es"
                    ? "PDF subido. Analizando con IA..."
                    : "PDF uploaded. Analyzing with AI..."
            );

            const analyzeResponse = await fetch(
                `${API_URL}/analyze.php`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        file: uploadData.file
                    })
                }
            );

            const analyzeData = await analyzeResponse.json();

            if (!analyzeResponse.ok || !analyzeData.success) {

                throw new Error(
                    analyzeData.error ||
                    analyzeData.message ||
                    "Could not analyze the PDF."
                );

            }

            console.log("Paper analizado:", analyzeData.paper);

            setMessage(
                language === "es"
                    ? "PDF analizado correctamente. Todavía falta guardar sus datos en la base de datos."
                    : "PDF analyzed successfully. Its information still needs to be saved to the database."
            );

        } catch (err) {

            console.error("Error procesando paper:", err);

            setError(
                err.message ||
                "Could not process the paper."
            );

        } finally {

            setUploading(false);

        }

    }

    // =====================================================
    // CERRAR MODAL
    // =====================================================

    function handleCloseModal() {

        if (uploading) return;

        setShowModal(false);
        setSelectedFile(null);
        setMessage("");
        setError("");

        if (pdfInputRef.current) {
            pdfInputRef.current.value = "";
        }

    }

    // =====================================================
    // FORMATEAR FECHA
    // =====================================================

    function formatYear(date) {

        if (!date) return "—";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return String(date).substring(0, 4);
        }

        return parsedDate.getFullYear();

    }

    // =====================================================
    // MODAL
    // =====================================================

    function PaperModal() {

        if (!showModal) return null;

        return createPortal(

            <div
                className="papers-modal-overlay"
                onMouseDown={(event) => {

                    if (
                        event.target === event.currentTarget &&
                        !uploading
                    ) {
                        handleCloseModal();
                    }

                }}
            >

                <div
                    className="papers-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="papers-modal-title"
                    onMouseDown={(event) => event.stopPropagation()}
                >

                    <div className="papers-modal-header">

                        <div className="papers-modal-heading">

                            <h2 id="papers-modal-title">
                                {t.papers.add || "Add paper"}
                            </h2>

                            <p>
                                {t.papers.uploadDescription ||
                                    "Select the publication PDF. The paper information will be analyzed automatically."}
                            </p>

                        </div>

                        <button
                            type="button"
                            className="papers-modal-close"
                            onClick={handleCloseModal}
                            disabled={uploading}
                            aria-label="Close"
                        >
                            ×
                        </button>

                    </div>

                    <div className="papers-modal-body">

                        <div className="papers-form-group">

                            <label htmlFor="paper-pdf">
                                {t.papers.pdfFile || "PDF file"}
                            </label>

                            <div className="papers-file-control">

                                {!selectedFile ? (

                                    <button
                                        type="button"
                                        className="papers-file-select"
                                        onClick={() =>
                                            pdfInputRef.current?.click()
                                        }
                                        disabled={uploading}
                                    >
                                        <span>＋</span>

                                        {language === "es"
                                            ? "Seleccionar PDF"
                                            : "Choose PDF"}
                                    </button>

                                ) : (

                                    <>

                                        <div className="papers-file-path">

                                            <span className="papers-file-icon">
                                                PDF
                                            </span>

                                            <span title={selectedFile.name}>
                                                {selectedFile.name}
                                            </span>

                                        </div>

                                        <button
                                            type="button"
                                            className="papers-file-remove"
                                            onClick={handleRemoveFile}
                                            disabled={uploading}
                                            title={
                                                language === "es"
                                                    ? "Quitar PDF"
                                                    : "Remove PDF"
                                            }
                                        >
                                            🗑
                                        </button>

                                    </>

                                )}

                                <input
                                    ref={pdfInputRef}
                                    id="paper-pdf"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handleFileChange}
                                    disabled={uploading}
                                    hidden
                                />

                            </div>

                            <small>
                                {t.papers.pdfHelp ||
                                    "Only PDF files up to 20 MB are allowed."}
                            </small>

                        </div>

                        {error && (
                            <div className="papers-message papers-message-error">
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="papers-message papers-message-success">
                                {message}
                            </div>
                        )}

                    </div>

                    <div className="papers-modal-footer">

                        <button
                            type="button"
                            className="papers-button papers-button-secondary"
                            onClick={handleCloseModal}
                            disabled={uploading}
                        >
                            {t.papers.cancel || "Cancel"}
                        </button>

                        <button
                            type="button"
                            className="papers-button papers-button-primary"
                            onClick={handleUpload}
                            disabled={uploading}
                        >
                            {uploading
                                ? (t.papers.uploading || "Uploading...")
                                : (t.papers.upload || "Upload PDF")}
                        </button>

                    </div>

                </div>

            </div>,

            document.body

        );

    }

    // =====================================================
    // PÁGINA
    // =====================================================

    return (

        <AdminLayout>

            <div className="admin-page">

                <div className="admin-page-header">

                    <div>

                        <h1>
                            {t.papers.title}
                        </h1>

                        <p>
                            {t.papers.description}
                        </p>

                    </div>

                    <button
                        type="button"
                        className="admin-primary-button"
                        onClick={handleOpenModal}
                    >
                        + {t.papers.add}
                    </button>

                </div>

                {/* TABLA CON DATOS DE MYSQL */}

                <div className="admin-table-card">

                    <table className="admin-table">

                        <thead>

                            <tr>

                                <th>
                                    {t.papers.titleColumn}
                                </th>

                                <th>
                                    {language === "es" ? "Revista" : "Journal"}
                                </th>

                                <th>
                                    {t.papers.year}
                                </th>

                                <th>
                                    DOI
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {loadingPapers ? (

                                <tr>
                                    <td colSpan="4">
                                        {language === "es"
                                            ? "Cargando publicaciones..."
                                            : "Loading papers..."}
                                    </td>
                                </tr>

                            ) : loadError ? (

                                <tr>
                                    <td colSpan="4">
                                        <span className="papers-message papers-message-error">
                                            {loadError}
                                        </span>

                                        <button
                                            type="button"
                                            className="admin-action-button"
                                            onClick={loadPapers}
                                        >
                                            {language === "es"
                                                ? "Reintentar"
                                                : "Try again"}
                                        </button>
                                    </td>
                                </tr>

                            ) : papers.length === 0 ? (

                                <tr>
                                    <td colSpan="4">
                                        {language === "es"
                                            ? "Todavía no hay publicaciones registradas."
                                            : "There are no registered papers yet."}
                                    </td>
                                </tr>

                            ) : (

                                papers.map((paper) => (

                                    <tr key={paper.id}>

                                        <td>
                                            {paper.title || "—"}
                                        </td>

                                        <td>
                                            {paper.journal || "—"}
                                        </td>

                                        <td>
                                            {formatYear(paper.publication_date)}
                                        </td>

                                        <td>
                                            {paper.doi ? (
                                                <a
                                                    href={`https://doi.org/${paper.doi}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    {paper.doi}
                                                </a>
                                            ) : (
                                                "—"
                                            )}
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            <PaperModal />

        </AdminLayout>

    );

}

export default Papers;

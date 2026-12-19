import { Link } from "react-router-dom";

import Container from "../UI/Container/Container";

import "./PatentSection.css";

import { useLanguage } from "../../context/LanguageContext";

function PatentSection({
    patents,
    loading,
    error
}) {

    const { language } = useLanguage();

    const text = {
        es: {
            title: "Patentes registradas",
            description: "Conoce los resultados de innovación y propiedad intelectual del Instituto.",
            loading: "Cargando patentes...",
            error: "No fue posible cargar las patentes.",
            empty: "No se encontraron patentes.",
            emptyDescription: "Actualmente no hay patentes publicadas que coincidan con tu búsqueda.",
            publicationNumber: "N.º de publicación",
            publicationDate: "Fecha de publicación",
            details: "Ver detalles"
        },

        en: {
            title: "Registered patents",
            description: "Explore the Instituto's innovation and intellectual property results.",
            loading: "Loading patents...",
            error: "Could not load patents.",
            empty: "No patents found.",
            emptyDescription: "There are currently no published patents matching your search.",
            publicationNumber: "Publication number",
            publicationDate: "Publication date",
            details: "View details"
        }
    };

    const content = text[language] || text.es;

    const formatDate = (date) => {

        if (!date) return "—";

        const parsedDate = new Date(`${date}T00:00:00`);

        return parsedDate.toLocaleDateString(
            language === "en" ? "en-US" : "es-CL"
        );

    };

    return (

        <section className="patent-section">

            <Container>

                {/* Encabezado de resultados */}

                <div className="patent-section-header">

                    <h2>
                        {content.title}
                    </h2>

                    <p>
                        {content.description}
                    </p>

                </div>


                {/* Cargando */}

                {loading && (

                    <div className="patent-empty-state">

                        <p>{content.loading}</p>

                    </div>

                )}


                {/* Error */}

                {error && (

                    <div className="patent-empty-state patent-error">

                        <p>{error}</p>

                    </div>

                )}


                {/* Sin resultados */}

                {!loading && !error && patents.length === 0 && (

                    <div className="patent-empty-state">

                        <div className="patent-empty-icon">
                            📄
                        </div>

                        <h3>
                            {content.empty}
                        </h3>

                        <p>
                            {content.emptyDescription}
                        </p>

                    </div>

                )}


                {/* Resultados */}

                {!loading && !error && patents.length > 0 && (

                    <div className="patent-grid">

                        {patents.map((patent) => (

                            <article
                                className="patent-card"
                                key={patent.id}
                            >

                                <div className="patent-card-content">

                                    <div className="patent-card-classifications">

                                        {(patent.classifications || []).map((classification) => (

                                            <span
                                                key={classification.id}
                                                className="patent-classification-tag"
                                            >
                                                {classification.system} {classification.code}
                                            </span>

                                        ))}

                                    </div>


                                    <h3>
                                        {patent.title}
                                    </h3>


                                    <p className="patent-card-summary">
                                        {patent.summary || ""}
                                    </p>


                                    <div className="patent-card-information">

                                        <p>
                                            <strong>
                                                {content.publicationNumber}:
                                            </strong>

                                            {" "}

                                            {patent.publication_number || "—"}
                                        </p>


                                        <p>
                                            <strong>
                                                {content.publicationDate}:
                                            </strong>

                                            {" "}

                                            {formatDate(patent.publication_date)}
                                        </p>

                                    </div>


                                    <Link
                                        to={`/patentes/${patent.id}`}
                                        className="patent-details-button"
                                    >
                                        {content.details}
                                    </Link>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </Container>

        </section>

    );

}

export default PatentSection;
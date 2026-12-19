import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";

import Layout from "../components/Layout/Layout";

import Container from "../components/UI/Container/Container";
import Card from "../components/UI/Card/Card";

import { useLanguage } from "../context/LanguageContext";


function PatentProfile() {

    const { id } = useParams();

    const { language } = useLanguage();

    const [patent, setPatent] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);


    const text = {

        es: {
            loading: "Cargando patente...",
            error: "No fue posible cargar la patente.",
            notFound: "No se encontró la patente.",
            summary: "Resumen",
            inventors: "Inventores",
            holders: "Titulares",
            classifications: "Clasificaciones técnicas",
            publicationNumber: "Número de publicación",
            applicationDate: "Fecha de solicitud",
            publicationDate: "Fecha de publicación",
            grantDate: "Fecha de concesión",
            status: "Estado",
            pending: "Pendiente",
            published: "Publicada",
            granted: "Concedida",
            rejected: "Rechazada"
        },

        en: {
            loading: "Loading patent...",
            error: "Could not load patent.",
            notFound: "Patent not found.",
            summary: "Abstract",
            inventors: "Inventors",
            holders: "Patent holders",
            classifications: "Technical classifications",
            publicationNumber: "Publication number",
            applicationDate: "Application date",
            publicationDate: "Publication date",
            grantDate: "Grant date",
            status: "Status",
            pending: "Pending",
            published: "Published",
            granted: "Granted",
            rejected: "Rejected"
        }

    };

    const content = text[language] || text.es;


    useEffect(() => {

        const loadPatent = async () => {

            try {

                setLoading(true);

                setError(null);

                const response = await fetch(
                    `http://localhost:5000/api/patents/getPublicOne.php?id=${id}&language=${language}`
                );

                if (!response.ok) {

                    if (response.status === 404) {

                        throw new Error(content.notFound);

                    }

                    throw new Error(content.error);

                }

                const result = await response.json();

                const data = result.data || result;

                setPatent(data);

            } catch (error) {

                console.error("Error al cargar patente:", error);

                setError(error.message);

            } finally {

                setLoading(false);

            }

        };

        loadPatent();

    }, [id, language]);


    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            language === "en" ? "en-US" : "es-CL"
        );

    };


    if (loading) {

        return (

            <Layout>

                <Container>

                    <p>{content.loading}</p>

                </Container>

            </Layout>

        );

    }


    if (error || !patent) {

        return (

            <Layout>

                <Container>

                    <h2>
                        {error || content.notFound}
                    </h2>

                </Container>

            </Layout>

        );

    }


    const statusLabels = {

        pending: content.pending,
        published: content.published,
        granted: content.granted,
        rejected: content.rejected

    };


    return (

        <Layout>

            <Container>

                <section className="patent-profile">

                    <h1>
                        {patent.title}
                    </h1>


                    <div className="patent-profile-status">

                        {statusLabels[patent.status] || patent.status}

                    </div>


                    <Card>

                        <h2>
                            {content.summary}
                        </h2>

                        <p>
                            {patent.summary || "—"}
                        </p>

                    </Card>


                    <Card>

                        <h2>
                            {content.publicationNumber}
                        </h2>

                        <p>
                            {patent.publication_number || "—"}
                        </p>

                    </Card>


                    <Card>

                        <h2>
                            {content.inventors}
                        </h2>

                        {patent.inventors?.length > 0 ? (

                            <ul>

                                {patent.inventors.map((inventor, index) => (

                                    <li key={inventor.id || index}>

                                        {inventor.name}

                                    </li>

                                ))}

                            </ul>

                        ) : (

                            <p>—</p>

                        )}

                    </Card>


                    <Card>

                        <h2>
                            {content.holders}
                        </h2>

                        {patent.holders?.length > 0 ? (

                            <ul>

                                {patent.holders.map((holder, index) => (

                                    <li key={holder.id || index}>

                                        {holder.name}

                                    </li>

                                ))}

                            </ul>

                        ) : (

                            <p>—</p>

                        )}

                    </Card>


                    <Card>

                        <h2>
                            {content.classifications}
                        </h2>

                        {patent.classifications?.length > 0 ? (

                            <ul>

                                {patent.classifications.map((classification, index) => (

                                    <li key={classification.id || index}>

                                        <strong>
                                            {classification.system} {classification.code}
                                        </strong>

                                        {classification.name && (
                                            <> — {classification.name}</>
                                        )}

                                    </li>

                                ))}

                            </ul>

                        ) : (

                            <p>—</p>

                        )}

                    </Card>


                    <Card>

                        <h2>
                            {language === "en" ? "Dates" : "Fechas"}
                        </h2>

                        <p>

                            <strong>
                                {content.applicationDate}:
                            </strong>

                            {" "}

                            {formatDate(patent.application_date)}

                        </p>


                        <p>

                            <strong>
                                {content.publicationDate}:
                            </strong>

                            {" "}

                            {formatDate(patent.publication_date)}

                        </p>


                        <p>

                            <strong>
                                {content.grantDate}:
                            </strong>

                            {" "}

                            {formatDate(patent.grant_date)}

                        </p>

                    </Card>

                </section>

            </Container>

        </Layout>

    );

}

export default PatentProfile;
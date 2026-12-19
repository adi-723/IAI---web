import { useEffect, useMemo, useState } from "react";

import Layout from "../components/Layout/Layout";

import PatentHeader from "../components/Patents/PatentHeader";
import PatentSearch from "../components/Patents/PatentSearch";
import PatentSection from "../components/Patents/PatentSection";

import { useLanguage } from "../context/LanguageContext";


function Patents() {

    const { language } = useLanguage();

    const [patents, setPatents] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [search, setSearch] = useState("");

    const [selectedClassification, setSelectedClassification] = useState("");


    useEffect(() => {

        const loadPatents = async () => {

            try {

                setLoading(true);

                setError(null);

                const response = await fetch(
                    `http://localhost:5000/api/patents/getPublic.php?language=${language}`
                );

                if (!response.ok) {

                    throw new Error("No fue posible cargar las patentes.");

                }

                const result = await response.json();

                // Permite recibir tanto un arreglo directo
                // como una respuesta con success y data.

                const data = Array.isArray(result)
                    ? result
                    : result.data || [];

                setPatents(data);

            } catch (error) {

                console.error("Error al cargar patentes:", error);

                setError(
                    language === "en"
                        ? "Could not load patents."
                        : "No fue posible cargar las patentes."
                );

            } finally {

                setLoading(false);

            }

        };

        loadPatents();

    }, [language]);


    // Obtener clasificaciones disponibles.

    const classifications = useMemo(() => {

        const map = new Map();

        patents.forEach((patent) => {

            (patent.classifications || []).forEach((classification) => {

                map.set(
                    classification.id,
                    classification
                );

            });

        });

        return Array.from(map.values());

    }, [patents]);


    // Aplicar búsqueda y filtro.

    const filteredPatents = useMemo(() => {

        return patents.filter((patent) => {

            const searchText = search.toLowerCase();

            const matchesSearch =
                (patent.title || "").toLowerCase().includes(searchText) ||
                (patent.publication_number || "").toLowerCase().includes(searchText);

            const matchesClassification =
                !selectedClassification ||
                (patent.classifications || []).some(
                    (classification) =>
                        String(classification.id) === selectedClassification
                );

            return matchesSearch && matchesClassification;

        });

    }, [patents, search, selectedClassification]);


    return (

        <Layout>

            <PatentHeader />

            <PatentSearch

                search={search}

                setSearch={setSearch}

                classifications={classifications}

                selectedClassification={selectedClassification}

                setSelectedClassification={setSelectedClassification}

            />

            <PatentSection

                patents={filteredPatents}

                loading={loading}

                error={error}

            />

        </Layout>

    );

}

export default Patents;
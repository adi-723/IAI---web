import Container from "../UI/Container/Container";
import "./PatentSearch.css";

import { useLanguage } from "../../context/LanguageContext";

function PatentSearch({
    search,
    setSearch,
    classifications,
    selectedClassification,
    setSelectedClassification
}) {

    const { language } = useLanguage();

    const text = {
        es: {
            placeholder: "Buscar por título o número de publicación...",
            classification: "Clasificación técnica",
            all: "Todas las clasificaciones"
        },
        en: {
            placeholder: "Search by title or publication number...",
            classification: "Technical classification",
            all: "All classifications"
        }
    };

    const content = text[language] || text.es;

    return (

        <section className="patent-search">

            <Container>

                <div className="patent-search-container">

                    <div className="patent-search-input">

                        <input
                            type="text"
                            placeholder={content.placeholder}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>


                    <div className="patent-search-filter">

                        <label>
                            {content.classification}
                        </label>

                        <select
                            value={selectedClassification}
                            onChange={(e) =>
                                setSelectedClassification(e.target.value)
                            }
                        >

                            <option value="">
                                {content.all}
                            </option>

                            {classifications.map((classification) => (

                                <option
                                    key={classification.id}
                                    value={classification.id}
                                >

                                    {classification.system} - {classification.code}

                                    {classification.name
                                        ? ` | ${classification.name}`
                                        : ""}

                                </option>

                            ))}

                        </select>

                    </div>

                </div>

            </Container>

        </section>

    );

}

export default PatentSearch;
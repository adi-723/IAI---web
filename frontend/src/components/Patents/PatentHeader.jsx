import Container from "../UI/Container/Container";
import "./PatentHeader.css";

import { useLanguage } from "../../context/LanguageContext";

function PatentHeader() {

    const { language } = useLanguage();

    const text = {
        es: {
            title: "Patentes",
            subtitle: "Conoce las innovaciones y desarrollos tecnológicos generados a partir de las investigaciones del Instituto IAI."
        },
        en: {
            title: "Patents",
            subtitle: "Discover the innovations and technological developments generated through research at Instituto IAI."
        }
    };

    const content = text[language] || text.es;

    return (

        <section className="patent-header-page">

            <Container>

                <h1>
                    {content.title}
                </h1>

                <p>
                    {content.subtitle}
                </p>

            </Container>

        </section>

    );

}

export default PatentHeader;
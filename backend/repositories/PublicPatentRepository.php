<?php

class PublicPatentRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Obtiene las patentes visibles públicamente.
     */
    public function getAll(
        string $language = "es",
        ?int $classificationId = null,
        ?string $system = null,
        ?string $search = null
    ): array {

        $sql = "
            SELECT
                p.id,
                p.publication_number,
                p.application_date,
                p.publication_date,
                p.grant_date,
                p.status,

                COALESCE(
                    NULLIF(t.title, ''),
                    te.title
                ) AS title,

                COALESCE(
                    NULLIF(t.summary, ''),
                    te.summary
                ) AS summary

            FROM patents p

            LEFT JOIN patent_translations t
                ON t.patent_id = p.id
                AND t.language = :language

            LEFT JOIN patent_translations te
                ON te.patent_id = p.id
                AND te.language = 'es'

            WHERE p.active = 1
            AND p.status IN ('published', 'granted')
        ";

        $params = [
            ":language" => $language
        ];

        // Filtrar por clasificación.
        if ($classificationId !== null && $classificationId > 0) {

            $sql .= "
                AND EXISTS (
                    SELECT 1
                    FROM patent_classification_relations pcr
                    WHERE pcr.patent_id = p.id
                    AND pcr.classification_id = :classification_id
                )
            ";

            $params[":classification_id"] = $classificationId;
        }

        // Filtrar por sistema de clasificación.
        if ($system !== null && trim($system) !== "") {

            $sql .= "
                AND EXISTS (
                    SELECT 1
                    FROM patent_classification_relations pcr
                    INNER JOIN patent_classifications pc
                        ON pc.id = pcr.classification_id
                    WHERE pcr.patent_id = p.id
                    AND pc.system = :system
                    AND pc.active = 1
                )
            ";

            $params[":system"] = strtoupper(trim($system));
        }

        // Buscar por título o número de publicación.
        if ($search !== null && trim($search) !== "") {

            $sql .= "
                AND (
                    t.title LIKE :search_title
                    OR te.title LIKE :search_title_es
                    OR p.publication_number LIKE :search_number
                )
            ";

            $term = "%" . trim($search) . "%";

            $params[":search_title"] = $term;
            $params[":search_title_es"] = $term;
            $params[":search_number"] = $term;
        }

        $sql .= "
            ORDER BY
                COALESCE(p.publication_date, p.application_date) DESC,
                p.id DESC
        ";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        $patents = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($patents as &$patent) {

            $patentId = (int) $patent["id"];

            $patent["inventors"] = $this->getInventors($patentId);

            $patent["holders"] = $this->getHolders($patentId);

            $patent["classifications"] = $this->getClassifications(
                $patentId,
                $language
            );
        }

        unset($patent);

        return $patents;
    }

    /**
     * Obtiene una patente individual.
     */
    public function getOne(int $id, string $language = "es"): ?array
    {
        $stmt = $this->pdo->prepare("
            SELECT
                p.id,
                p.publication_number,
                p.application_date,
                p.publication_date,
                p.grant_date,
                p.status,

                COALESCE(
                    NULLIF(t.title, ''),
                    te.title
                ) AS title,

                COALESCE(
                    NULLIF(t.summary, ''),
                    te.summary
                ) AS summary

            FROM patents p

            LEFT JOIN patent_translations t
                ON t.patent_id = p.id
                AND t.language = :language

            LEFT JOIN patent_translations te
                ON te.patent_id = p.id
                AND te.language = 'es'

            WHERE p.id = :id
            AND p.active = 1
            AND p.status IN ('published', 'granted')

            LIMIT 1
        ");

        $stmt->execute([
            ":language" => $language,
            ":id" => $id
        ]);

        $patent = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$patent) {
            return null;
        }

        $patent["inventors"] = $this->getInventors($id);
        $patent["holders"] = $this->getHolders($id);

        $patent["classifications"] = $this->getClassifications(
            $id,
            $language
        );

        return $patent;
    }

    /**
     * Obtiene los inventores de una patente.
     */
    private function getInventors(int $patentId): array
    {
        $stmt = $this->pdo->prepare("
            SELECT
                pi.investigator_id,

                CASE
                    WHEN pi.investigator_id IS NOT NULL
                    THEN COALESCE(
                        it.name,
                        CONCAT(i.first_name, ' ', i.last_name)
                    )
                    ELSE CONCAT(
                        pi.external_first_name,
                        ' ',
                        pi.external_last_name
                    )
                END AS name,

                pi.inventor_order

            FROM patent_inventors pi

            LEFT JOIN investigators i
                ON i.id = pi.investigator_id

            LEFT JOIN investigator_translations it
                ON it.investigator_id = i.id
                AND it.language = 'es'

            WHERE pi.patent_id = :patent_id

            ORDER BY pi.inventor_order ASC
        ");

        $stmt->execute([
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene los titulares de una patente.
     */
    private function getHolders(int $patentId): array
    {
        $stmt = $this->pdo->prepare("
            SELECT name, holder_order
            FROM patent_holders
            WHERE patent_id = :patent_id
            ORDER BY holder_order ASC
        ");

        $stmt->execute([
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene las clasificaciones de una patente.
     */
    private function getClassifications(
        int $patentId,
        string $language
    ): array {

        $stmt = $this->pdo->prepare("
            SELECT
                pc.id,
                pc.system,
                pc.code,

                COALESCE(
                    NULLIF(t.name, ''),
                    te.name
                ) AS name,

                COALESCE(
                    NULLIF(t.description, ''),
                    te.description
                ) AS description

            FROM patent_classification_relations pcr

            INNER JOIN patent_classifications pc
                ON pc.id = pcr.classification_id

            LEFT JOIN patent_classification_translations t
                ON t.classification_id = pc.id
                AND t.language = :language

            LEFT JOIN patent_classification_translations te
                ON te.classification_id = pc.id
                AND te.language = 'es'

            WHERE pcr.patent_id = :patent_id
            AND pc.active = 1

            ORDER BY pc.system ASC, pc.code ASC
        ");

        $stmt->execute([
            ":language" => $language,
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
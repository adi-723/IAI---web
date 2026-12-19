
<?php

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../services/TranslationService.php";

class InvestigatorRepository
{
    private $connection;

    public function __construct()
    {
        $database = new Database();
        $this->connection = $database->connect();
    }

    /*
     * Obtiene el traductor solamente cuando se necesita.
     * Así las consultas públicas no necesitan una API Key.
     */
    private function getTranslator()
    {
        return new TranslationService();
    }

    /*
     * Prepara los campos traducibles.
     */
    private function getTextFields($data)
    {
        return [
            "name" => $data["name"] ?? "",
            "last_name" => $data["last_name"] ?? "",
            "degree" => $data["degree"] ?? "",
            "position" => $data["position"] ?? "",
            "area" => $data["area"] ?? "",
            "summary" => $data["summary"] ?? "",
            "biography" => $data["biography"] ?? ""
        ];
    }

    /*
     * Genera las dos versiones del contenido.
     */
    private function generateTranslations($data, $language)
    {
        if (!in_array($language, ["es", "en"], true)) {
            throw new Exception("El idioma seleccionado no es válido.");
        }

        $original = $this->getTextFields($data);

        if (trim($original["name"]) === "" ||
            trim($original["last_name"]) === "") {
            throw new Exception(
                "El nombre y el apellido son obligatorios."
            );
        }

        $translator = $this->getTranslator();

        $translated = $translator->translateFields(
            $original,
            $language
        );

        $otherLanguage = $language === "es" ? "en" : "es";

        return [
            $language => $original,
            $otherLanguage => $translated
        ];
    }

    /*
     * Guarda o actualiza las traducciones.
     */
    private function saveTranslations($investigatorId, $translations)
    {
        $sql = "
            INSERT INTO investigator_translations
            (
                investigator_id,
                language,
                name,
                last_name,
                degree,
                position,
                area,
                summary,
                biography
            )
            VALUES
            (
                :investigator_id,
                :language,
                :name,
                :last_name,
                :degree,
                :position,
                :area,
                :summary,
                :biography
            )
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                last_name = VALUES(last_name),
                degree = VALUES(degree),
                position = VALUES(position),
                area = VALUES(area),
                summary = VALUES(summary),
                biography = VALUES(biography)
        ";

        $statement = $this->connection->prepare($sql);

        foreach ($translations as $language => $translation) {
            $statement->execute([
                ":investigator_id" => $investigatorId,
                ":language" => $language,
                ":name" => $translation["name"],
                ":last_name" => $translation["last_name"],
                ":degree" => $translation["degree"],
                ":position" => $translation["position"],
                ":area" => $translation["area"],
                ":summary" => $translation["summary"],
                ":biography" => $translation["biography"]
            ]);
        }
    }

    /*
     * Guarda los grupos de investigación.
     * Los grupos son relaciones comunes a ambos idiomas.
     */
    private function saveGroups($investigatorId, $groups)
    {
        $delete = $this->connection->prepare(
            "DELETE FROM investigator_group
             WHERE investigator_id = :id"
        );

        $delete->execute([":id" => $investigatorId]);

        if (empty($groups)) {
            return;
        }

        $insert = $this->connection->prepare(
            "INSERT INTO investigator_group
             (investigator_id, research_group_id)
             VALUES (:investigator_id, :group_id)"
        );

        foreach (array_unique($groups) as $groupId) {
            $insert->execute([
                ":investigator_id" => $investigatorId,
                ":group_id" => (int) $groupId
            ]);
        }
    }

    /*
     * Guarda intereses y formación académica
     * en los dos idiomas.
     */
    private function saveInterestsAndEducation(
        $investigatorId,
        $interests,
        $education
    ) {
        $deleteInterests = $this->connection->prepare(
            "DELETE FROM investigator_interests
             WHERE investigator_id = :id"
        );

        $deleteInterests->execute([":id" => $investigatorId]);

        $deleteEducation = $this->connection->prepare(
            "DELETE FROM investigator_education
             WHERE investigator_id = :id"
        );

        $deleteEducation->execute([":id" => $investigatorId]);

        $interestInsert = $this->connection->prepare(
            "INSERT INTO investigator_interests
             (investigator_id, language, interest)
             VALUES (:id, :language, :interest)"
        );

        $educationInsert = $this->connection->prepare(
            "INSERT INTO investigator_education
             (investigator_id, language, education)
             VALUES (:id, :language, :education)"
        );

        foreach ($interests as $language => $items) {
            foreach ($items as $interest) {
                if (trim($interest) === "") {
                    continue;
                }

                $interestInsert->execute([
                    ":id" => $investigatorId,
                    ":language" => $language,
                    ":interest" => $interest
                ]);
            }
        }

        foreach ($education as $language => $items) {
            foreach ($items as $item) {
                if (trim($item) === "") {
                    continue;
                }

                $educationInsert->execute([
                    ":id" => $investigatorId,
                    ":language" => $language,
                    ":education" => $item
                ]);
            }
        }
    }

    /*
     * Traduce listas de intereses y educación.
     */
    private function generateTranslatedLists($data, $language)
    {
        $otherLanguage = $language === "es" ? "en" : "es";

        $original = [
            "interests" => array_values($data["interests"] ?? []),
            "education" => array_values($data["education"] ?? [])
        ];

        $translated = $this->getTranslator()->translateFields(
            $original,
            $language
        );

        return [
            "interests" => [
                $language => $original["interests"],
                $otherLanguage => $translated["interests"]
            ],
            "education" => [
                $language => $original["education"],
                $otherLanguage => $translated["education"]
            ]
        ];
    }

    /*
     * Recupera intereses y formación por idioma.
     */
    private function getRelatedInformation($investigatorId)
    {
        $interests = $this->connection->prepare(
            "SELECT language, interest
             FROM investigator_interests
             WHERE investigator_id = :id"
        );

        $interests->execute([":id" => $investigatorId]);

        $education = $this->connection->prepare(
            "SELECT language, education
             FROM investigator_education
             WHERE investigator_id = :id"
        );

        $education->execute([":id" => $investigatorId]);

        $groups = $this->connection->prepare(
            "SELECT research_group_id
             FROM investigator_group
             WHERE investigator_id = :id"
        );

        $groups->execute([":id" => $investigatorId]);

        $result = [
            "interests" => ["es" => [], "en" => []],
            "education" => ["es" => [], "en" => []],
            "research_group_ids" => array_map(
                "intval",
                $groups->fetchAll(PDO::FETCH_COLUMN)
            )
        ];

        foreach ($interests->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $result["interests"][$row["language"]][] =
                $row["interest"];
        }

        foreach ($education->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $result["education"][$row["language"]][] =
                $row["education"];
        }

        return $result;
    }

    /*
     * Obtener todos los investigadores.
     */
    public function getAll($language = "es")
    {
        $sql = "
            SELECT
                i.id,
                i.slug,
                i.image,
                i.email,
                i.office,
                i.scholar,
                i.orcid,
                i.researchgate,
                i.website,
                i.active,

                t.name,
                t.last_name,
                t.degree,
                t.position,
                t.area,
                t.summary,
                t.biography

            FROM investigators i

            INNER JOIN investigator_translations t
                ON i.id = t.investigator_id

            WHERE t.language = :language

            ORDER BY t.last_name ASC, t.name ASC
        ";

        $statement = $this->connection->prepare($sql);
        $statement->execute([":language" => $language]);

        $investigators = $statement->fetchAll(PDO::FETCH_ASSOC);

        foreach ($investigators as &$investigator) {
            $related = $this->getRelatedInformation(
                $investigator["id"]
            );

            $investigator = array_merge(
                $investigator,
                $related
            );
        }

        unset($investigator);

        return $investigators;
    }

    /*
     * Obtener un investigador por ID o slug.
     */
    public function getOne($identifier, $language = "es")
    {
        $sql = "
            SELECT
                i.id,
                i.slug,
                i.image,
                i.email,
                i.office,
                i.scholar,
                i.orcid,
                i.researchgate,
                i.website,
                i.active,

                t.name,
                t.last_name,
                t.degree,
                t.position,
                t.area,
                t.summary,
                t.biography

            FROM investigators i

            INNER JOIN investigator_translations t
                ON i.id = t.investigator_id

            WHERE
                (i.id = :id OR i.slug = :slug)
                AND t.language = :language

            LIMIT 1
        ";

        $statement = $this->connection->prepare($sql);

        $statement->bindValue(
            ":id",
            is_numeric($identifier) ? (int) $identifier : 0,
            PDO::PARAM_INT
        );

        $statement->bindValue(":slug", $identifier);
        $statement->bindValue(":language", $language);

        $statement->execute();

        $result = $statement->fetch(PDO::FETCH_ASSOC);

        if (!$result) {
            return null;
        }

        return array_merge(
            $result,
            $this->getRelatedInformation($result["id"])
        );
    }

    /*
     * Crear investigador y generar sus traducciones.
     */
    public function create($data)
    {
        $language = $data["language"] ?? "es";

        $translations = $this->generateTranslations(
            $data,
            $language
        );

        $lists = $this->generateTranslatedLists(
            $data,
            $language
        );

        $this->connection->beginTransaction();

        try {
            $sql = "
                INSERT INTO investigators
                (
                    slug,
                    image,
                    email,
                    office,
                    scholar,
                    orcid,
                    researchgate,
                    website,
                    active
                )
                VALUES
                (
                    :slug,
                    :image,
                    :email,
                    :office,
                    :scholar,
                    :orcid,
                    :researchgate,
                    :website,
                    :active
                )
            ";

            $statement = $this->connection->prepare($sql);

            $statement->execute([
                ":slug" => $data["slug"],
                ":image" => $data["image"] ?? null,
                ":email" => $data["email"] ?? null,
                ":office" => $data["office"] ?? null,
                ":scholar" => $data["scholar"] ?? null,
                ":orcid" => $data["orcid"] ?? null,
                ":researchgate" => $data["researchgate"] ?? null,
                ":website" => $data["website"] ?? null,
                ":active" => $data["active"] ?? 1
            ]);

            $investigatorId = $this->connection->lastInsertId();

            $this->saveTranslations(
                $investigatorId,
                $translations
            );

            $this->saveGroups(
                $investigatorId,
                $data["research_group_ids"] ?? []
            );

            $this->saveInterestsAndEducation(
                $investigatorId,
                $lists["interests"],
                $lists["education"]
            );

            $this->connection->commit();

            return $investigatorId;

        } catch (Throwable $error) {
            if ($this->connection->inTransaction()) {
                $this->connection->rollBack();
            }

            throw $error;
        }
    }

    /*
     * Actualizar investigador y sus traducciones.
     */
    public function update($id, $data)
    {
        $language = $data["language"] ?? "es";

        $translations = $this->generateTranslations(
            $data,
            $language
        );

        $lists = $this->generateTranslatedLists(
            $data,
            $language
        );

        $this->connection->beginTransaction();

        try {
            $sql = "
                UPDATE investigators
                SET
                    slug = :slug,
                    image = :image,
                    email = :email,
                    office = :office,
                    scholar = :scholar,
                    orcid = :orcid,
                    researchgate = :researchgate,
                    website = :website,
                    active = :active
                WHERE id = :id
            ";

            $statement = $this->connection->prepare($sql);

            $statement->execute([
                ":id" => $id,
                ":slug" => $data["slug"],
                ":image" => $data["image"] ?? null,
                ":email" => $data["email"] ?? null,
                ":office" => $data["office"] ?? null,
                ":scholar" => $data["scholar"] ?? null,
                ":orcid" => $data["orcid"] ?? null,
                ":researchgate" => $data["researchgate"] ?? null,
                ":website" => $data["website"] ?? null,
                ":active" => $data["active"] ?? 1
            ]);

            if ($statement->rowCount() === 0) {
                $check = $this->connection->prepare(
                    "SELECT id FROM investigators WHERE id = :id"
                );

                $check->execute([":id" => $id]);

                if (!$check->fetch()) {
                    throw new Exception(
                        "El investigador no existe."
                    );
                }
            }

            $this->saveTranslations($id, $translations);

            $this->saveGroups(
                $id,
                $data["research_group_ids"] ?? []
            );

            $this->saveInterestsAndEducation(
                $id,
                $lists["interests"],
                $lists["education"]
            );

            $this->connection->commit();

            return true;

        } catch (Throwable $error) {
            if ($this->connection->inTransaction()) {
                $this->connection->rollBack();
            }

            throw $error;
        }
    }

    /*
     * Eliminar investigador.
     * Las relaciones se eliminan mediante las FK con CASCADE.
     */
    public function delete($id)
    {
        $this->connection->beginTransaction();

        try {
            $statement = $this->connection->prepare(
                "DELETE FROM investigators WHERE id = :id"
            );

            $statement->execute([":id" => $id]);

            if ($statement->rowCount() === 0) {
                throw new Exception(
                    "El investigador no existe."
                );
            }

            $this->connection->commit();

            return true;

        } catch (Throwable $error) {
            if ($this->connection->inTransaction()) {
                $this->connection->rollBack();
            }

            throw $error;
        }
    }
}

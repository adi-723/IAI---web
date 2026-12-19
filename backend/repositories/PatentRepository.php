<?php

class PatentRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }


    // =========================================
    // OBTENER TODAS LAS PATENTES
    // =========================================

    public function getAll(array $user, string $language = "es"): array
    {
        $language = $this->validateLanguage($language);

        $sql = "
            SELECT
                p.id,
                p.publication_number,
                p.application_date,
                p.publication_date,
                p.grant_date,
                p.status,
                p.active,
                p.created_at,

                COALESCE(t.title, te.title) AS title,
                COALESCE(t.summary, te.summary) AS summary

            FROM patents p

            LEFT JOIN patent_translations t
                ON t.patent_id = p.id
                AND t.language = :language

            LEFT JOIN patent_translations te
                ON te.patent_id = p.id
                AND te.language = 'es'
        ";

        $params = [
            ":language" => $language
        ];

        // Los investigadores solamente ven sus patentes.
        if ($user["role"] === "Investigador") {

            $sql .= "
                INNER JOIN patent_inventors pi
                    ON pi.patent_id = p.id

                WHERE pi.investigator_id = :investigator_id
            ";

            $params[":investigator_id"] = $user["investigator_id"];

        } else {

            $sql .= "
                WHERE 1 = 1
            ";
        }

        $sql .= "
            ORDER BY p.created_at DESC
        ";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        $patents = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Agregar inventores, titulares y clasificaciones.
        foreach ($patents as &$patent) {

            $patent["active"] = (bool) $patent["active"];

            $patent["inventors"] = $this->getInventors(
                (int) $patent["id"]
            );

            $patent["holders"] = $this->getHolders(
                (int) $patent["id"]
            );

            $patent["classifications"] = $this->getClassifications(
                (int) $patent["id"],
                $language
            );
        }

        unset($patent);

        return $patents;
    }


    // =========================================
    // OBTENER UNA PATENTE
    // =========================================

    public function getOne(
        int $patentId,
        string $language = "es"
    ): ?array {

        $language = $this->validateLanguage($language);

        $sql = "
            SELECT
                p.id,
                p.publication_number,
                p.application_date,
                p.publication_date,
                p.grant_date,
                p.status,
                p.active,
                p.created_at,
                p.updated_at,

                COALESCE(t.title, te.title) AS title,
                COALESCE(t.summary, te.summary) AS summary

            FROM patents p

            LEFT JOIN patent_translations t
                ON t.patent_id = p.id
                AND t.language = :language

            LEFT JOIN patent_translations te
                ON te.patent_id = p.id
                AND te.language = 'es'

            WHERE p.id = :patent_id

            LIMIT 1
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":language" => $language,
            ":patent_id" => $patentId
        ]);

        $patent = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$patent) {
            return null;
        }

        $patent["active"] = (bool) $patent["active"];

        $patent["inventors"] = $this->getInventors($patentId);

        $patent["holders"] = $this->getHolders($patentId);

        $patent["classifications"] = $this->getClassifications(
            $patentId,
            $language
        );

        return $patent;
    }


    // =========================================
    // OBTENER INVENTORES
    // =========================================

    private function getInventors(int $patentId): array
    {
        $sql = "
            SELECT
                pi.id,
                pi.investigator_id,
                pi.external_first_name,
                pi.external_last_name,
                pi.inventor_order,

                CASE
                    WHEN pi.investigator_id IS NOT NULL
                    THEN CONCAT(
                        it.name,
                        ' ',
                        it.last_name
                    )

                    ELSE CONCAT(
                        pi.external_first_name,
                        ' ',
                        pi.external_last_name
                    )
                END AS name

            FROM patent_inventors pi

            LEFT JOIN investigator_translations it
                ON it.investigator_id = pi.investigator_id
                AND it.language = 'es'

            WHERE pi.patent_id = :patent_id

            ORDER BY pi.inventor_order ASC
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================================
    // OBTENER TITULARES
    // =========================================

    private function getHolders(int $patentId): array
    {
        $sql = "
            SELECT
                id,
                name,
                holder_order

            FROM patent_holders

            WHERE patent_id = :patent_id

            ORDER BY holder_order ASC
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================================
    // OBTENER CLASIFICACIONES
    // =========================================

    private function getClassifications(
        int $patentId,
        string $language = "es"
    ): array {

        $sql = "
            SELECT
                pc.id,
                pc.system,
                pc.code,

                COALESCE(
                    pct.name,
                    pcte.name
                ) AS name,

                COALESCE(
                    pct.description,
                    pcte.description
                ) AS description

            FROM patent_classification_relations pcr

            INNER JOIN patent_classifications pc
                ON pc.id = pcr.classification_id

            LEFT JOIN patent_classification_translations pct
                ON pct.classification_id = pc.id
                AND pct.language = :language

            LEFT JOIN patent_classification_translations pcte
                ON pcte.classification_id = pc.id
                AND pcte.language = 'es'

            WHERE pcr.patent_id = :patent_id

            ORDER BY pc.code ASC
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":language" => $language,
            ":patent_id" => $patentId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================================
    // CREAR PATENTE
    // =========================================

    public function create(array $data, array $user): int
    {
        $this->validateData($data);

        $this->pdo->beginTransaction();

        try {

            // Crear información principal.
            $sql = "
                INSERT INTO patents (
                    publication_number,
                    application_date,
                    publication_date,
                    grant_date,
                    status,
                    created_by_user_id
                )
                VALUES (
                    :publication_number,
                    :application_date,
                    :publication_date,
                    :grant_date,
                    :status,
                    :created_by_user_id
                )
            ";

            $stmt = $this->pdo->prepare($sql);

            $stmt->execute([
                ":publication_number" =>
                    $this->nullableString($data["publication_number"] ?? null),

                ":application_date" =>
                    $this->nullableDate($data["application_date"] ?? null),

                ":publication_date" =>
                    $this->nullableDate($data["publication_date"] ?? null),

                ":grant_date" =>
                    $this->nullableDate($data["grant_date"] ?? null),

                ":status" => $data["status"] ?? "pending",

                ":created_by_user_id" => $user["id"]
            ]);

            $patentId = (int) $this->pdo->lastInsertId();


            // Guardar traducciones.
            $this->saveTranslations(
                $patentId,
                $data["translations"]
            );


            // Guardar inventores.
            $this->saveInventors(
                $patentId,
                $data["inventors"] ?? [],
                $user
            );


            // Guardar titulares.
            $this->saveHolders(
                $patentId,
                $data["holders"] ?? []
            );


            // Guardar clasificaciones.
            $this->saveClassifications(
                $patentId,
                $data["classifications"] ?? []
            );


            $this->pdo->commit();

            return $patentId;

        } catch (Throwable $e) {

            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $e;
        }
    }


    // =========================================
    // EDITAR PATENTE
    // =========================================

    public function update(
        int $patentId,
        array $data,
        array $user
    ): bool {

        $this->validateData($data);

        $this->pdo->beginTransaction();

        try {

            $sql = "
                UPDATE patents

                SET
                    publication_number = :publication_number,
                    application_date = :application_date,
                    publication_date = :publication_date,
                    grant_date = :grant_date,
                    status = :status,
                    updated_by_user_id = :updated_by_user_id

                WHERE id = :patent_id
            ";

            $stmt = $this->pdo->prepare($sql);

            $stmt->execute([
                ":publication_number" =>
                    $this->nullableString($data["publication_number"] ?? null),

                ":application_date" =>
                    $this->nullableDate($data["application_date"] ?? null),

                ":publication_date" =>
                    $this->nullableDate($data["publication_date"] ?? null),

                ":grant_date" =>
                    $this->nullableDate($data["grant_date"] ?? null),

                ":status" => $data["status"] ?? "pending",

                ":updated_by_user_id" => $user["id"],

                ":patent_id" => $patentId
            ]);


            // Reemplazar traducciones.
            $this->pdo->prepare("
                DELETE FROM patent_translations
                WHERE patent_id = :patent_id
            ")->execute([
                ":patent_id" => $patentId
            ]);

            $this->saveTranslations(
                $patentId,
                $data["translations"]
            );


            // Reemplazar inventores.
            $this->pdo->prepare("
                DELETE FROM patent_inventors
                WHERE patent_id = :patent_id
            ")->execute([
                ":patent_id" => $patentId
            ]);

            $this->saveInventors(
                $patentId,
                $data["inventors"] ?? [],
                $user
            );


            // Reemplazar titulares.
            $this->pdo->prepare("
                DELETE FROM patent_holders
                WHERE patent_id = :patent_id
            ")->execute([
                ":patent_id" => $patentId
            ]);

            $this->saveHolders(
                $patentId,
                $data["holders"] ?? []
            );


            // Reemplazar clasificaciones.
            $this->pdo->prepare("
                DELETE FROM patent_classification_relations
                WHERE patent_id = :patent_id
            ")->execute([
                ":patent_id" => $patentId
            ]);

            $this->saveClassifications(
                $patentId,
                $data["classifications"] ?? []
            );


            $this->pdo->commit();

            return true;

        } catch (Throwable $e) {

            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $e;
        }
    }


    // =========================================
    // DESACTIVAR PATENTE
    // =========================================

    public function deactivate(int $patentId, array $user): bool
    {
        $sql = "
            UPDATE patents

            SET
                active = 0,
                updated_by_user_id = :user_id

            WHERE id = :patent_id
              AND active = 1
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":user_id" => $user["id"],
            ":patent_id" => $patentId
        ]);

        return $stmt->rowCount() > 0;
    }


    // =========================================
    // GUARDAR TRADUCCIONES
    // =========================================

    private function saveTranslations(
        int $patentId,
        array $translations
    ): void {

        if (empty($translations)) {
            throw new InvalidArgumentException(
                "Debes proporcionar al menos una traducción."
            );
        }

        $sql = "
            INSERT INTO patent_translations (
                patent_id,
                language,
                title,
                summary
            )
            VALUES (
                :patent_id,
                :language,
                :title,
                :summary
            )
        ";

        $stmt = $this->pdo->prepare($sql);

        foreach ($translations as $language => $translation) {

            $language = $this->validateLanguage($language);

            $title = trim($translation["title"] ?? "");

            if ($title === "") {
                throw new InvalidArgumentException(
                    "El título de la patente es obligatorio."
                );
            }

            $stmt->execute([
                ":patent_id" => $patentId,
                ":language" => $language,
                ":title" => $title,
                ":summary" => $this->nullableString(
                    $translation["summary"] ?? null
                )
            ]);
        }
    }


    // =========================================
    // GUARDAR INVENTORES
    // =========================================

    private function saveInventors(
        int $patentId,
        array $inventors,
        array $user
    ): void {

        // El investigador autenticado debe figurar como inventor.
        if ($user["role"] === "Investigador") {

            $ownInvestigatorId = (int) $user["investigator_id"];

            $found = false;

            foreach ($inventors as $inventor) {

                if (
                    isset($inventor["investigator_id"]) &&
                    (int) $inventor["investigator_id"] === $ownInvestigatorId
                ) {
                    $found = true;
                    break;
                }
            }

            if (!$found) {

                array_unshift($inventors, [
                    "investigator_id" => $ownInvestigatorId
                ]);
            }
        }


        $sql = "
            INSERT INTO patent_inventors (
                patent_id,
                investigator_id,
                external_first_name,
                external_last_name,
                inventor_order
            )
            VALUES (
                :patent_id,
                :investigator_id,
                :external_first_name,
                :external_last_name,
                :inventor_order
            )
        ";

        $stmt = $this->pdo->prepare($sql);

        $order = 1;

        $seenInvestigators = [];

        foreach ($inventors as $inventor) {

            $investigatorId = !empty($inventor["investigator_id"])
                ? (int) $inventor["investigator_id"]
                : null;

            $firstName = trim(
                $inventor["external_first_name"] ?? ""
            );

            $lastName = trim(
                $inventor["external_last_name"] ?? ""
            );


            if ($investigatorId !== null) {

                if (
                    $firstName !== "" ||
                    $lastName !== ""
                ) {
                    throw new InvalidArgumentException(
                        "Un inventor registrado no debe tener nombres externos."
                    );
                }

                if (in_array($investigatorId, $seenInvestigators, true)) {
                    continue;
                }

                $seenInvestigators[] = $investigatorId;

                $check = $this->pdo->prepare("
                    SELECT id
                    FROM investigators
                    WHERE id = :id
                      AND active = 1
                    LIMIT 1
                ");

                $check->execute([
                    ":id" => $investigatorId
                ]);

                if (!$check->fetch(PDO::FETCH_ASSOC)) {
                    throw new InvalidArgumentException(
                        "Uno de los investigadores seleccionados no está disponible."
                    );
                }

            } else {

                if ($firstName === "" || $lastName === "") {
                    throw new InvalidArgumentException(
                        "Los inventores externos deben tener nombre y apellido."
                    );
                }

                $investigatorId = null;
            }


            $stmt->execute([
                ":patent_id" => $patentId,
                ":investigator_id" => $investigatorId,
                ":external_first_name" => $investigatorId === null
                    ? $firstName
                    : null,
                ":external_last_name" => $investigatorId === null
                    ? $lastName
                    : null,
                ":inventor_order" => $order
            ]);

            $order++;
        }
    }


    // =========================================
    // GUARDAR TITULARES
    // =========================================

    private function saveHolders(
        int $patentId,
        array $holders
    ): void {

        $sql = "
            INSERT INTO patent_holders (
                patent_id,
                name,
                holder_order
            )
            VALUES (
                :patent_id,
                :name,
                :holder_order
            )
        ";

        $stmt = $this->pdo->prepare($sql);

        $order = 1;

        foreach ($holders as $holder) {

            $name = trim(
                is_array($holder)
                    ? ($holder["name"] ?? "")
                    : (string) $holder
            );

            if ($name === "") {
                continue;
            }

            $stmt->execute([
                ":patent_id" => $patentId,
                ":name" => $name,
                ":holder_order" => $order
            ]);

            $order++;
        }
    }


    // =========================================
    // GUARDAR CLASIFICACIONES
    // =========================================

    private function saveClassifications(
        int $patentId,
        array $classifications
    ): void {

        $sql = "
            INSERT INTO patent_classification_relations (
                patent_id,
                classification_id
            )
            VALUES (
                :patent_id,
                :classification_id
            )
        ";

        $stmt = $this->pdo->prepare($sql);

        $seen = [];

        foreach ($classifications as $classificationId) {

            $classificationId = (int) $classificationId;

            if ($classificationId <= 0) {
                continue;
            }

            if (in_array($classificationId, $seen, true)) {
                continue;
            }

            $check = $this->pdo->prepare("
                SELECT id
                FROM patent_classifications
                WHERE id = :id
                  AND active = 1
                LIMIT 1
            ");

            $check->execute([
                ":id" => $classificationId
            ]);

            if (!$check->fetch(PDO::FETCH_ASSOC)) {
                throw new InvalidArgumentException(
                    "Una de las clasificaciones seleccionadas no está disponible."
                );
            }

            $stmt->execute([
                ":patent_id" => $patentId,
                ":classification_id" => $classificationId
            ]);

            $seen[] = $classificationId;
        }
    }


    // =========================================
    // VALIDAR DATOS
    // =========================================

    private function validateData(array $data): void
    {
        if (
            !isset($data["translations"]) ||
            !is_array($data["translations"]) ||
            empty($data["translations"])
        ) {
            throw new InvalidArgumentException(
                "Debes proporcionar el título de la patente."
            );
        }

        $allowedStatuses = [
            "pending",
            "published",
            "granted",
            "rejected"
        ];

        $status = $data["status"] ?? "pending";

        if (!in_array($status, $allowedStatuses, true)) {
            throw new InvalidArgumentException(
                "El estado de la patente no es válido."
            );
        }

        foreach (
            ["application_date", "publication_date", "grant_date"]
            as $field
        ) {
            $this->nullableDate($data[$field] ?? null);
        }
    }


    // =========================================
    // VALIDAR IDIOMA
    // =========================================

    private function validateLanguage(string $language): string
    {
        if (!in_array($language, ["es", "en"], true)) {
            throw new InvalidArgumentException(
                "El idioma solicitado no es válido."
            );
        }

        return $language;
    }


    // =========================================
    // VALIDAR FECHAS
    // =========================================

    private function nullableDate($date): ?string
    {
        if ($date === null || $date === "") {
            return null;
        }

        $date = (string) $date;

        $parsed = DateTime::createFromFormat("!Y-m-d", $date);

        if (!$parsed || $parsed->format("Y-m-d") !== $date) {
            throw new InvalidArgumentException(
                "Una de las fechas ingresadas no es válida."
            );
        }

        return $date;
    }


    // =========================================
    // VALIDAR CAMPOS DE TEXTO
    // =========================================

    private function nullableString($value): ?string
    {
        if ($value === null) {
            return null;
        }

        $value = trim((string) $value);

        return $value === "" ? null : $value;
    }
}
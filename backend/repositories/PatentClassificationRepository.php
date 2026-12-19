<?php

class PatentClassificationRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Obtiene las clasificaciones técnicas.
     */
    public function getAll(string $language = "es", bool $includeInactive = false): array
    {
        $sql = "
            SELECT
                pc.id,
                pc.system,
                pc.code,
                pc.active,
                COALESCE(NULLIF(t.name, ''), te.name) AS name,
                COALESCE(NULLIF(t.description, ''), te.description) AS description
            FROM patent_classifications pc

            LEFT JOIN patent_classification_translations t
                ON t.classification_id = pc.id
                AND t.language = :language

            LEFT JOIN patent_classification_translations te
                ON te.classification_id = pc.id
                AND te.language = 'es'
        ";

        if (!$includeInactive) {
            $sql .= " WHERE pc.active = 1 ";
        }

        $sql .= " ORDER BY pc.system ASC, pc.code ASC ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            ":language" => $language
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Crea una clasificación y sus traducciones.
     */
    public function create(array $data): int
    {
        $system = strtoupper(trim($data["system"] ?? ""));
        $code = strtoupper(trim($data["code"] ?? ""));
        $translations = $data["translations"] ?? [];

        if ($system === "" || $code === "") {
            throw new InvalidArgumentException(
                "El sistema y el código son obligatorios."
            );
        }

        if (!is_array($translations) || empty($translations)) {
            throw new InvalidArgumentException(
                "Debe proporcionar al menos una traducción."
            );
        }

        $this->pdo->beginTransaction();

        try {

            // Crear clasificación
            $stmt = $this->pdo->prepare("
                INSERT INTO patent_classifications
                    (system, code, active)
                VALUES
                    (:system, :code, 1)
            ");

            $stmt->execute([
                ":system" => $system,
                ":code" => $code
            ]);

            $classificationId = (int) $this->pdo->lastInsertId();

            // Guardar traducciones
            $translationStmt = $this->pdo->prepare("
                INSERT INTO patent_classification_translations
                    (classification_id, language, name, description)
                VALUES
                    (:classification_id, :language, :name, :description)
            ");

            foreach ($translations as $language => $translation) {

                if (!in_array($language, ["es", "en"], true)) {
                    continue;
                }

                if (!is_array($translation)) {
                    continue;
                }

                $name = trim($translation["name"] ?? "");
                $description = trim($translation["description"] ?? "");

                if ($name === "") {
                    throw new InvalidArgumentException(
                        "El nombre de la clasificación es obligatorio."
                    );
                }

                $translationStmt->execute([
                    ":classification_id" => $classificationId,
                    ":language" => $language,
                    ":name" => $name,
                    ":description" => $description
                ]);
            }

            $this->pdo->commit();

            return $classificationId;

        } catch (Throwable $e) {

            $this->pdo->rollBack();

            throw $e;
        }
    }

    /**
     * Desactiva una clasificación.
     */
    public function deactivate(int $id): bool
    {
        $stmt = $this->pdo->prepare("
            UPDATE patent_classifications
            SET active = 0
            WHERE id = :id
        ");

        $stmt->execute([
            ":id" => $id
        ]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Reactiva una clasificación.
     */
    public function activate(int $id): bool
    {
        $stmt = $this->pdo->prepare("
            UPDATE patent_classifications
            SET active = 1
            WHERE id = :id
        ");

        $stmt->execute([
            ":id" => $id
        ]);

        return $stmt->rowCount() > 0;
    }
}
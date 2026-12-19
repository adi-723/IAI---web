<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../services/TranslationService.php";

header("Content-Type: application/json; charset=UTF-8");

requireAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "error" => "Método no permitido."
    ]);

    exit;
}

try {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!is_array($data)) {
        throw new Exception("Los datos enviados no son válidos.");
    }

    // Obtener datos.
    $id = intval($data["id"] ?? 0);
    $name = trim($data["name"] ?? "");
    $summary = trim($data["summary"] ?? "");
    $description = trim($data["description"] ?? "");
    $image = trim($data["image"] ?? "");
    $language = $data["language"] ?? "es";

    // Validaciones.
    if ($id <= 0) {
        throw new Exception("El identificador no es válido.");
    }

    if ($name === "") {
        throw new Exception("El nombre es obligatorio.");
    }

    if (!in_array($language, ["es", "en"], true)) {
        throw new Exception("El idioma seleccionado no es válido.");
    }

    // Conectar a la base de datos.
    $database = new Database();
    $db = $database->connect();

    // Comprobar que la investigación exista.
    $check = $db->prepare("
        SELECT id
        FROM research_groups
        WHERE id = :id AND active = 1
        LIMIT 1
    ");

    $check->execute([
        ":id" => $id
    ]);

    if (!$check->fetch()) {
        throw new Exception("La investigación no existe o está inactiva.");
    }

    // Preparar campos originales.
    $originalFields = [
        "name" => $name,
        "summary" => $summary,
        "description" => $description
    ];

    // Generar traducciones.
    $translationService = new TranslationService();

    $translatedFields = $translationService->translateFields(
        $originalFields,
        $language
    );

    if (!is_array($translatedFields)) {
        throw new Exception("No se pudieron generar las traducciones.");
    }

    // Organizar traducciones.
    if ($language === "es") {

        $translations = [
            "es" => $originalFields,
            "en" => $translatedFields
        ];

    } else {

        $translations = [
            "en" => $originalFields,
            "es" => $translatedFields
        ];

    }

    // Iniciar transacción.
    $db->beginTransaction();

    // Actualizar imagen.
    $updateGroup = $db->prepare("
        UPDATE research_groups
        SET image = :image
        WHERE id = :id
    ");

    $updateGroup->execute([
        ":image" => $image !== "" ? $image : null,
        ":id" => $id
    ]);

    // Actualizar o insertar traducciones.
    $updateTranslation = $db->prepare("
        INSERT INTO research_group_translations (
            research_group_id,
            language,
            name,
            summary,
            description
        ) VALUES (
            :research_group_id,
            :language,
            :name,
            :summary,
            :description
        )
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            summary = VALUES(summary),
            description = VALUES(description)
    ");

    foreach ($translations as $translationLanguage => $fields) {

        $updateTranslation->execute([
            ":research_group_id" => $id,
            ":language" => $translationLanguage,
            ":name" => $fields["name"],
            ":summary" => $fields["summary"],
            ":description" => $fields["description"]
        ]);

    }

    // Confirmar cambios.
    $db->commit();

    echo json_encode([
        "success" => true,
        "message" => "Investigación actualizada correctamente."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {

    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);

}
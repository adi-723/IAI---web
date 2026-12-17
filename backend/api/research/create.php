<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../services/TranslationService.php";

header("Content-Type: application/json; charset=UTF-8");

// Solo administradores pueden crear investigaciones.
requireAdmin();

// Validar método HTTP.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "error" => "Método no permitido."
    ]);
    exit;
}

try {
    // Obtener los datos enviados desde el frontend.
    $data = json_decode(file_get_contents("php://input"), true);

    if (!is_array($data)) {
        throw new Exception("Los datos enviados no son válidos.");
    }

    $name = trim($data["name"] ?? "");
    $summary = trim($data["summary"] ?? "");
    $description = trim($data["description"] ?? "");
    $image = trim($data["image"] ?? "");
    $language = $data["language"] ?? "es";
    $slug = trim($data["slug"] ?? "");

    // Validaciones.
    if ($name === "") {
        throw new Exception("El nombre de la investigación es obligatorio.");
    }

    if (!in_array($language, ["es", "en"], true)) {
        throw new Exception("El idioma seleccionado no es válido.");
    }

    // Generar slug automáticamente si no fue proporcionado.
    if ($slug === "") {
        $slug = strtolower($name);

        $slug = iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $slug);
        $slug = preg_replace("/[^a-zA-Z0-9]+/", "-", $slug);
        $slug = trim($slug, "-");
    }

    if ($slug === "") {
        throw new Exception("No fue posible generar el identificador.");
    }

    // Conectar a la base de datos.
    $database = new Database();
    $db = $database->connect();

    // Comprobar que el slug no esté ocupado.
    $checkSlug = $db->prepare("
        SELECT id
        FROM research_groups
        WHERE slug = :slug
        LIMIT 1
    ");

    $checkSlug->execute([
        "slug" => $slug
    ]);

    if ($checkSlug->fetch()) {
        throw new Exception(
            "Ya existe una investigación con ese identificador."
        );
    }

    // Preparar los campos originales.
    $originalFields = [
        "name" => $name,
        "summary" => $summary,
        "description" => $description
    ];

    // Generar traducción automática.
    $translationService = new TranslationService();

    $translatedFields = $translationService->translateFields(
        $originalFields,
        $language
    );

    // Organizar las traducciones según su idioma.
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

    // Crear investigación.
    $insertGroup = $db->prepare("
        INSERT INTO research_groups (
            slug,
            image,
            active
        ) VALUES (
            :slug,
            :image,
            1
        )
    ");

    $insertGroup->execute([
        "slug" => $slug,
        "image" => $image !== "" ? $image : null
    ]);

    $researchGroupId = $db->lastInsertId();

    // Guardar traducciones.
    $insertTranslation = $db->prepare("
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
    ");

    foreach ($translations as $translationLanguage => $fields) {
        $insertTranslation->execute([
            "research_group_id" => $researchGroupId,
            "language" => $translationLanguage,
            "name" => $fields["name"],
            "summary" => $fields["summary"],
            "description" => $fields["description"]
        ]);
    }

    // Confirmar transacción.
    $db->commit();

    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Investigación creada correctamente.",
        "id" => $researchGroupId,
        "slug" => $slug
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
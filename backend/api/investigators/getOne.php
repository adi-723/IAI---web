
<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/InvestigatorController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$identifier = $_GET["id"] ?? $_GET["slug"] ?? null;
$language = $_GET["language"] ?? "es";

if (!$identifier) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Falta el ID o slug del investigador."
    ]);
}

if (!in_array($language, ["es", "en"], true)) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Idioma no válido."
    ]);
}

try {
    $controller = new InvestigatorController();

    $investigator = $controller->getOne(
        $identifier,
        $language
    );

    if (!$investigator) {
        jsonResponse(404, [
            "success" => false,
            "message" => "Investigador no encontrado."
        ]);
    }

    http_response_code(200);

    echo json_encode(
        $investigator,
        JSON_UNESCAPED_UNICODE
    );

} catch (Throwable $error) {
    error_log("Error al obtener investigador: " . $error->getMessage());

    jsonResponse(500, [
        "success" => false,
        "message" => "No se pudo obtener el investigador."
    ]);
}


<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/InvestigatorController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$language = $_GET["language"] ?? "es";

if (!in_array($language, ["es", "en"], true)) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Idioma no válido."
    ]);
}

try {
    $controller = new InvestigatorController();
    $investigators = $controller->getAll($language);

    http_response_code(200);

    echo json_encode(
        $investigators,
        JSON_UNESCAPED_UNICODE
    );

} catch (Throwable $error) {
    error_log("Error al obtener investigadores: " . $error->getMessage());

    jsonResponse(500, [
        "success" => false,
        "message" => "No se pudieron obtener los investigadores."
    ]);
}

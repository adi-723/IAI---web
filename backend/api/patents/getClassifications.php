<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentClassificationController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse([
        "success" => false,
        "message" => "Método no permitido."
    ], 405);
}

$language = $_GET["language"] ?? "es";

$includeInactive = ($_GET["includeInactive"] ?? "0") === "1";

$controller = new PatentClassificationController();

$controller->getAll($language, $includeInactive);
<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PublicPatentController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);

}

$language = $_GET["language"] ?? "es";

$classificationId = isset($_GET["classification_id"])
    ? (int) $_GET["classification_id"]
    : null;

$system = $_GET["system"] ?? null;

$search = $_GET["search"] ?? null;

$controller = new PublicPatentController();

$controller->getAll(
    $language,
    $classificationId,
    $system,
    $search
);
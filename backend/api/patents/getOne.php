<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$patentId = (int) ($_GET["id"] ?? 0);
$language = $_GET["language"] ?? "es";

$controller = new PatentController();

$controller->getOne($patentId, $language);
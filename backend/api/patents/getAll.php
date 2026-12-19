<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentController.php";

// Solo permite solicitudes GET.
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$language = $_GET["language"] ?? "es";

$controller = new PatentController();

$controller->getAll($language);
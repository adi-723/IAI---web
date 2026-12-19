<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentClassificationController.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse([
        "success" => false,
        "message" => "Método no permitido."
    ], 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    jsonResponse([
        "success" => false,
        "message" => "Los datos enviados no son válidos."
    ], 400);
}

$controller = new PatentClassificationController();

$controller->create($data);
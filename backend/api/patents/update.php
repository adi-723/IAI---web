<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentController.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$patentId = (int) ($_GET["id"] ?? 0);

$data = json_decode(
    file_get_contents("php://input"),
    true
);

if (!is_array($data)) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Los datos enviados no son válidos."
    ]);
}

$controller = new PatentController();

$controller->update($patentId, $data);
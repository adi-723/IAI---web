<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentController.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

$patentId = (int) ($_GET["id"] ?? 0);

$controller = new PatentController();

$controller->deactivate($patentId);
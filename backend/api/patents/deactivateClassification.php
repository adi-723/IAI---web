<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PatentClassificationController.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    jsonResponse([
        "success" => false,
        "message" => "Método no permitido."
    ], 405);
}

$id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;

$controller = new PatentClassificationController();

$controller->deactivate($id);
<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/PublicPatentController.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse([
        "success" => false,
        "message" => "Método no permitido."
    ], 405);
}

$id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;

$language = $_GET["language"] ?? "es";

$controller = new PublicPatentController();

$controller->getOne($id, $language);
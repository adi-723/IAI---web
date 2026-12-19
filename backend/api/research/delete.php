<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../config/database.php";

header("Content-Type: application/json; charset=UTF-8");

requireAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "error" => "Método no permitido."
    ]);

    exit;

}

try {

    $data = json_decode(file_get_contents("php://input"), true);

    $id = intval($data["id"] ?? 0);

    if ($id <= 0) {
        throw new Exception("El identificador no es válido.");
    }

    $database = new Database();
    $db = $database->connect();

    // Comprobar que exista y esté activo.
    $check = $db->prepare("
        SELECT id
        FROM research_groups
        WHERE id = :id AND active = 1
        LIMIT 1
    ");

    $check->execute([
        ":id" => $id
    ]);

    if (!$check->fetch()) {
        throw new Exception("La investigación no existe o ya está inactiva.");
    }

    // Desactivar investigación.
    $stmt = $db->prepare("
        UPDATE research_groups
        SET active = 0
        WHERE id = :id
    ");

    $stmt->execute([
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Investigación desactivada correctamente."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);

}
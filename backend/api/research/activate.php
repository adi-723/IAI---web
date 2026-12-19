<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../config/database.php";

header("Content-Type: application/json; charset=UTF-8");

requireAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "error" => "Método no permitido."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$id = isset($data["id"]) ? (int)$data["id"] : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "error" => "ID de investigación inválido."
    ]);
    exit;
}

try {

    $database = new Database();
    $db = $database->connect();

    // Comprobar que la investigación existe.

    $check = $db->prepare("
        SELECT id, active
        FROM research_groups
        WHERE id = :id
        LIMIT 1
    ");

    $check->execute([
        ":id" => $id
    ]);

    $group = $check->fetch(PDO::FETCH_ASSOC);

    if (!$group) {
        http_response_code(404);

        echo json_encode([
            "error" => "La investigación no existe."
        ]);

        exit;
    }

    // Comprobar si ya está activa.

    if ((int)$group["active"] === 1) {

        echo json_encode([
            "success" => true,
            "message" => "La investigación ya está activa."
        ]);

        exit;
    }

    // Reactivar investigación.

    $stmt = $db->prepare("
        UPDATE research_groups
        SET active = 1
        WHERE id = :id
    ");

    $stmt->execute([
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Investigación activada correctamente."
    ]);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Error al activar la investigación."
    ]);

}
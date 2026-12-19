
<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/InvestigatorController.php";

// Comprobar método
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

requireAdmin();

// Comprobar sesión
$user = $_SESSION["user"] ?? null;

if (!$user) {
    jsonResponse(401, [
        "success" => false,
        "message" => "Debes iniciar sesión."
    ]);
}

// Comprobar rol
$role = $user["role"] ?? $user["role_name"] ?? "";

if (strtolower($role) !== "administrador") {
    jsonResponse(403, [
        "success" => false,
        "message" => "No tienes permisos para crear investigadores."
    ]);
}

// Leer JSON
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    jsonResponse(400, [
        "success" => false,
        "message" => "El cuerpo de la solicitud no es válido."
    ]);
}

try {
    $controller = new InvestigatorController();
    $id = $controller->create($data);

    jsonResponse(201, [
        "success" => true,
        "message" => "Investigador creado correctamente.",
        "id" => $id
    ]);

} catch (Throwable $error) {
    error_log("Error al crear investigador: " . $error->getMessage());

    jsonResponse(500, [
        "success" => false,
        "message" => $error->getMessage()
    ]);
}

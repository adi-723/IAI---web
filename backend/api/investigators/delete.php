
<?php

require_once __DIR__ . "/../../config/auth.php";
require_once __DIR__ . "/../../controllers/InvestigatorController.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

requireAdmin();

$user = $_SESSION["user"] ?? null;

if (!$user) {
    jsonResponse(401, [
        "success" => false,
        "message" => "Debes iniciar sesión."
    ]);
}

$role = $user["role"] ?? $user["role_name"] ?? "";

if (strtolower($role) !== "administrador") {
    jsonResponse(403, [
        "success" => false,
        "message" => "No tienes permisos para eliminar investigadores."
    ]);
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    jsonResponse(400, [
        "success" => false,
        "message" => "El ID del investigador no es válido."
    ]);
}

try {
    $controller = new InvestigatorController();
    $controller->delete($id);

    jsonResponse(200, [
        "success" => true,
        "message" => "Investigador eliminado correctamente."
    ]);

} catch (Throwable $error) {
    error_log("Error al eliminar investigador: " . $error->getMessage());

    jsonResponse(500, [
        "success" => false,
        "message" => $error->getMessage()
    ]);
}

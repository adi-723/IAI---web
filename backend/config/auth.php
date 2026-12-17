
<?php

// Origen permitido: aplicación React
$allowedOrigin = "http://localhost:5173";

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: " . $allowedOrigin);
header("Access-Control-Allow-Credentials: true");
header(
    "Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS"
);
header("Access-Control-Allow-Headers: Content-Type");

// Configuración de sesión
if (session_status() === PHP_SESSION_NONE) {

    session_set_cookie_params([
        "lifetime" => 0,
        "path" => "/",
        "domain" => "",
        "secure" => false,
        "httponly" => true,
        "samesite" => "Lax"
    ]);

    session_start();
}

// Resolver solicitudes CORS
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Respuesta JSON
function jsonResponse($status, $data)
{
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

// Comprobar que exista una sesión
function requireAuth()
{
    if (empty($_SESSION["user"]["id"])) {
        jsonResponse(401, [
            "success" => false,
            "message" => "Debes iniciar sesión."
        ]);
    }
}

// Comprobar que el usuario sea administrador
function requireAdmin()
{
    requireAuth();

    $role = $_SESSION["user"]["role"] ?? "";

    if ($role !== "Administrador") {
        jsonResponse(403, [
            "success" => false,
            "message" => "No tienes permisos para realizar esta operación."
        ]);
    }

    // Verificar que no tenga pendiente el cambio obligatorio
    require_once __DIR__ . "/database.php";

    $database = new Database();
    $db = $database->connect();

    $stmt = $db->prepare("
        SELECT must_change_password, active
        FROM users
        WHERE id = :id
        LIMIT 1
    ");

    $stmt->execute([
        ":id" => $_SESSION["user"]["id"]
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !$user["active"]) {
        jsonResponse(401, [
            "success" => false,
            "message" => "La cuenta no está disponible."
        ]);
    }

    if ($user["must_change_password"]) {
        jsonResponse(403, [
            "success" => false,
            "message" => "Debes cambiar tu contraseña antes de continuar."
        ]);
    }
}

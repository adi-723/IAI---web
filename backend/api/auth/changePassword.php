
<?php

require_once "../../config/auth.php";
require_once "../../config/database.php";

// Solo permitir solicitudes POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

// Comprobar que exista una sesión iniciada
if (!isset($_SESSION["user"]["id"])) {
    jsonResponse(401, [
        "success" => false,
        "message" => "Debes iniciar sesión."
    ]);
}

// Leer los datos enviados desde React
$data = json_decode(file_get_contents("php://input"), true);

$currentPassword = $data["currentPassword"] ?? "";
$newPassword = $data["newPassword"] ?? "";
$confirmPassword = $data["confirmPassword"] ?? "";

// Validar campos
if (
    empty($currentPassword) ||
    empty($newPassword) ||
    empty($confirmPassword)
) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Debes completar todos los campos."
    ]);
}

// Validar longitud mínima
if (strlen($newPassword) < 8) {
    jsonResponse(400, [
        "success" => false,
        "message" => "La nueva contraseña debe tener al menos 8 caracteres."
    ]);
}

// Comprobar coincidencia
if ($newPassword !== $confirmPassword) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Las contraseñas nuevas no coinciden."
    ]);
}

// Evitar reutilizar la contraseña actual
if ($currentPassword === $newPassword) {
    jsonResponse(400, [
        "success" => false,
        "message" => "La nueva contraseña debe ser diferente a la actual."
    ]);
}

try {
    $database = new Database();
    $db = $database->connect();

    $userId = $_SESSION["user"]["id"];

    // Obtener la contraseña almacenada
    $sql = "SELECT password
            FROM users
            WHERE id = :id AND active = 1
            LIMIT 1";

    $stmt = $db->prepare($sql);
    $stmt->execute(["id" => $userId]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        jsonResponse(404, [
            "success" => false,
            "message" => "No se encontró el usuario."
        ]);
    }

    // Verificar contraseña actual
    if (!password_verify($currentPassword, $user["password"])) {
        jsonResponse(400, [
            "success" => false,
            "message" => "La contraseña actual es incorrecta."
        ]);
    }

    // Generar hash de la nueva contraseña
    $newPasswordHash = password_hash(
        $newPassword,
        PASSWORD_DEFAULT
    );

    // Actualizar contraseña y quitar cambio obligatorio
    $sql = "UPDATE users
            SET password = :password,
                must_change_password = 0
            WHERE id = :id";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        "password" => $newPasswordHash,
        "id" => $userId
    ]);

    // Actualizar el estado de la sesión
    $_SESSION["user"]["must_change_password"] = 0;

    jsonResponse(200, [
        "success" => true,
        "message" => "Tu contraseña se cambió correctamente."
    ]);

} catch (PDOException $error) {
    error_log("Error al cambiar contraseña: " . $error->getMessage());

    jsonResponse(500, [
        "success" => false,
        "message" => "Ocurrió un error al cambiar la contraseña."
    ]);
}

<?php

require_once __DIR__ . "/auth.php";
require_once __DIR__ . "/database.php";


/**
 * Obtiene y valida al usuario que inició sesión.
 *
 * Solo permite:
 * - Administrador
 * - Investigador
 *
 * También comprueba que la cuenta siga activa
 * y que haya cambiado su contraseña temporal.
 */
function getPatentUser(PDO $pdo): array
{
    requireAuth();

    $sql = "
        SELECT
            u.id,
            u.username,
            u.email,
            u.active,
            u.must_change_password,
            u.investigator_id,
            r.name AS role

        FROM users u

        INNER JOIN roles r
            ON r.id = u.role_id

        WHERE u.id = :user_id

        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":user_id" => $_SESSION["user"]["id"]
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Comprobar que la cuenta exista y esté activa.
    if (!$user || !$user["active"]) {

        $_SESSION = [];
        session_destroy();

        jsonResponse(401, [
            "success" => false,
            "message" => "Tu cuenta no está disponible."
        ]);
    }

    // Comprobar cambio obligatorio de contraseña.
    if ($user["must_change_password"]) {

        jsonResponse(403, [
            "success" => false,
            "message" => "Debes cambiar tu contraseña antes de continuar."
        ]);
    }

    // Comprobar roles autorizados.
    if (!in_array(
        $user["role"],
        ["Administrador", "Investigador"],
        true
    )) {

        jsonResponse(403, [
            "success" => false,
            "message" => "No tienes permisos para acceder a Patentes."
        ]);
    }

    // Un investigador debe tener un perfil asociado.
    if (
        $user["role"] === "Investigador" &&
        empty($user["investigator_id"])
    ) {

        jsonResponse(403, [
            "success" => false,
            "message" => "Tu cuenta no tiene un perfil de investigador asociado."
        ]);
    }

    // Comprobar que el perfil del investigador siga activo.
    if ($user["role"] === "Investigador") {

        $stmt = $pdo->prepare("
            SELECT id
            FROM investigators
            WHERE id = :investigator_id
              AND active = 1
            LIMIT 1
        ");

        $stmt->execute([
            ":investigator_id" => $user["investigator_id"]
        ]);

        if (!$stmt->fetch(PDO::FETCH_ASSOC)) {

            jsonResponse(403, [
                "success" => false,
                "message" => "Tu perfil de investigador no está disponible."
            ]);
        }
    }

    // Actualizar la información de sesión con los datos actuales.
    $_SESSION["user"]["role"] = $user["role"];

    $_SESSION["user"]["investigator_id"] =
        $user["investigator_id"]
            ? (int) $user["investigator_id"]
            : null;

    return [
        "id" => (int) $user["id"],
        "role" => $user["role"],
        "investigator_id" => $user["investigator_id"]
            ? (int) $user["investigator_id"]
            : null
    ];
}


/**
 * Comprueba si el usuario puede administrar una patente.
 *
 * Administrador:
 * Puede administrar cualquier patente.
 *
 * Investigador:
 * Solo puede administrar patentes en las que aparece
 * registrado como inventor.
 */
function requirePatentAccess(
    PDO $pdo,
    int $patentId
): array {

    $user = getPatentUser($pdo);

    // El administrador tiene acceso a todas las patentes.
    if ($user["role"] === "Administrador") {
        return $user;
    }

    // Comprobar si el investigador figura como inventor.
    $sql = "
        SELECT pi.id

        FROM patent_inventors pi

        INNER JOIN patents p
            ON p.id = pi.patent_id

        WHERE pi.patent_id = :patent_id
          AND pi.investigator_id = :investigator_id
          AND p.active = 1

        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":patent_id" => $patentId,
        ":investigator_id" => $user["investigator_id"]
    ]);

    if (!$stmt->fetch(PDO::FETCH_ASSOC)) {

        jsonResponse(403, [
            "success" => false,
            "message" => "No tienes permisos para modificar esta patente."
        ]);
    }

    return $user;
}
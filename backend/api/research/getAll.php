
<?php

require_once __DIR__ . "/../../config/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

try {

    require_once __DIR__ . "/../../config/database.php";

    $database = new Database();
    $db = $database->connect();

    $language = $_GET["language"] ?? "es";

    if (!in_array($language, ["es", "en"], true)) {
        $language = "es";
    }

    $sql = "
        SELECT
            rg.id,
            rg.slug,
            rg.image,
            rg.active,
            rgt.name,
            rgt.summary,
            rgt.description,
            COUNT(DISTINCT ig.investigator_id) AS researchers_count

        FROM research_groups rg

        INNER JOIN research_group_translations rgt
            ON rg.id = rgt.research_group_id
            AND rgt.language = :language

        LEFT JOIN investigator_group ig
            ON rg.id = ig.research_group_id

        GROUP BY
            rg.id,
            rg.slug,
            rg.image,
            rg.active,
            rgt.name,
            rgt.summary,
            rgt.description

        ORDER BY rgt.name ASC
    ";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        ":language" => $language
    ]);

    $groups = $stmt->fetchAll(PDO::FETCH_ASSOC);

    jsonResponse(200, $groups);

} catch (Throwable $error) {

    error_log(
        "Error al obtener grupos de investigación: " .
        $error->getMessage()
    );

    jsonResponse(500, [
        "success" => false,
        "message" => "No se pudieron obtener los grupos de investigación."
    ]);
}

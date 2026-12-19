
<?php

// Configuración CORS, sesión y respuestas JSON
require_once __DIR__ . "/../../config/auth.php";

// Solo permitir GET
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

try {

    // Conexión a la base de datos
    require_once __DIR__ . "/../../config/database.php";

    $database = new Database();
    $db = $database->connect();

    // Obtener idioma
    $language = $_GET["language"] ?? "es";

    if (!in_array($language, ["es", "en"], true)) {
        $language = "es";
    }

    // Consultar publicaciones
    $sql = "
        SELECT
            p.id,
            p.image,
            p.doi,
            p.publication_date,
            p.journal,
            p.pdf,
            pt.title,
            pt.abstract,
            pt.keywords
        FROM papers p

        INNER JOIN paper_translations pt
            ON p.id = pt.paper_id

        WHERE pt.language = :language

        ORDER BY p.publication_date DESC, p.id DESC
    ";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        ":language" => $language
    ]);

    $papers = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Devolver resultados
    jsonResponse(200, $papers);

} catch (Throwable $error) {

    error_log(
        "Error al obtener papers: " . $error->getMessage()
    );

    jsonResponse(500, [
        "success" => false,
        "message" => "Error al obtener las publicaciones."
    ]);
}

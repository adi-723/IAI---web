
<?php

require_once __DIR__ . "/../../config/auth.php";

// Solo se permite subir imágenes mediante POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(405, [
        "success" => false,
        "message" => "Método no permitido."
    ]);
}

// Solo los administradores pueden subir imágenes
requireAdmin();

// Comprobar que se recibió el archivo
if (!isset($_FILES["image"])) {
    jsonResponse(400, [
        "success" => false,
        "message" => "No se recibió ninguna imagen."
    ]);
}

$image = $_FILES["image"];

// Comprobar errores de subida
if ($image["error"] !== UPLOAD_ERR_OK) {
    jsonResponse(400, [
        "success" => false,
        "message" => "Ocurrió un error al subir la imagen."
    ]);
}

// Límite de 5 MB
$maxSize = 5 * 1024 * 1024;

if ($image["size"] > $maxSize) {
    jsonResponse(400, [
        "success" => false,
        "message" => "La imagen no puede superar los 5 MB."
    ]);
}

// Detectar el tipo real del archivo
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($image["tmp_name"]);

$allowedTypes = [
    "image/jpeg" => "jpg",
    "image/png" => "png",
    "image/webp" => "webp",
    "image/gif" => "gif"
];

if (!isset($allowedTypes[$mimeType])) {
    jsonResponse(400, [
        "success" => false,
        "message" => "El formato de imagen no está permitido."
    ]);
}

// Generar nombre único
$extension = $allowedTypes[$mimeType];
$fileName = "investigator_" . bin2hex(random_bytes(16)) . "." . $extension;

// Carpeta de destino
$uploadDirectory = __DIR__ . "/../../../frontend/public/images/investigators/";

// Crear carpeta si no existe
if (!is_dir($uploadDirectory)) {
    if (!mkdir($uploadDirectory, 0755, true)) {
        jsonResponse(500, [
            "success" => false,
            "message" => "No se pudo crear la carpeta de imágenes."
        ]);
    }
}

// Ruta completa
$filePath = $uploadDirectory . $fileName;

// Guardar imagen
if (!move_uploaded_file($image["tmp_name"], $filePath)) {
    jsonResponse(500, [
        "success" => false,
        "message" => "No se pudo guardar la imagen."
    ]);
}

// Ruta pública para React
$imageUrl = "/images/investigators/" . $fileName;

jsonResponse(201, [
    "success" => true,
    "message" => "Imagen subida correctamente.",
    "image" => $imageUrl
]);

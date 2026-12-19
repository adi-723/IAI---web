<?php

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/patentPermissions.php";

require_once __DIR__ . "/../repositories/PatentClassificationRepository.php";
require_once __DIR__ . "/../services/TranslationService.php";


class PatentClassificationController
{
    private PDO $pdo;
    private PatentClassificationRepository $repository;

    public function __construct()
    {
        $database = new Database();

        $this->pdo = $database->connect();

        $this->repository = new PatentClassificationRepository(
            $this->pdo
        );
    }

    /**
     * Consulta clasificaciones.
     * Administradores e investigadores pueden acceder.
     */
    public function getAll(string $language = "es", bool $includeInactive = false): void
    {
        try {

            $user = getPatentUser($this->pdo);

            // Solo el administrador puede consultar inactivas.
            if ($user["role"] !== "Administrador") {
                $includeInactive = false;
            }

            $classifications = $this->repository->getAll(
                $language,
                $includeInactive
            );

            jsonResponse(200, [
                "success" => true,
                "data" => $classifications
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    /**
     * Crea una clasificación.
     * Exclusivo para administradores.
     */
    public function create(array $data): void
    {
        try {

            $user = getPatentUser($this->pdo);

            if ($user["role"] !== "Administrador") {
                jsonResponse([
                    "success" => false,
                    "message" => "No tienes permisos para crear clasificaciones."
                ], 403);
            }

            $system = trim($data["system"] ?? "");
            $code = trim($data["code"] ?? "");
            $language = $data["language"] ?? "es";

            $name = trim($data["name"] ?? "");
            $description = trim($data["description"] ?? "");

            if ($system === "" || $code === "" || $name === "") {
                throw new InvalidArgumentException(
                    "Debes completar el sistema, código y nombre."
                );
            }

            if (!in_array($language, ["es", "en"], true)) {
                throw new InvalidArgumentException(
                    "El idioma seleccionado no es válido."
                );
            }

            // Traducir automáticamente nombre y descripción.
            $translationService = new TranslationService();

            $translatedFields = $translationService->translateFields(
                [
                    "name" => $name,
                    "description" => $description
                ],
                $language
            );

            $otherLanguage = $language === "es" ? "en" : "es";

            $translations = [
                $language => [
                    "name" => $name,
                    "description" => $description
                ],
                $otherLanguage => [
                    "name" => $translatedFields["name"],
                    "description" => $translatedFields["description"]
                ]
            ];

            $id = $this->repository->create([
                "system" => $system,
                "code" => $code,
                "translations" => $translations
            ]);

            jsonResponse([
                "success" => true,
                "message" => "Clasificación creada correctamente.",
                "id" => $id
            ], 201);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    /**
     * Desactiva una clasificación.
     * Exclusivo para administradores.
     */
    public function deactivate(int $id): void
    {
        try {

            $user = getPatentUser($this->pdo);

            if ($user["role"] !== "Administrador") {
                jsonResponse([
                    "success" => false,
                    "message" => "No tienes permisos para desactivar clasificaciones."
                ], 403);
            }

            if ($id <= 0) {
                throw new InvalidArgumentException(
                    "El identificador no es válido."
                );
            }

            $result = $this->repository->deactivate($id);

            if (!$result) {
                jsonResponse([
                    "success" => false,
                    "message" => "No se encontró la clasificación."
                ], 404);
            }

            jsonResponse([
                "success" => true,
                "message" => "Clasificación desactivada correctamente."
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    /**
     * Reactiva una clasificación.
     * Exclusivo para administradores.
     */
    public function activate(int $id): void
    {
        try {

            $user = getPatentUser($this->pdo);

            if ($user["role"] !== "Administrador") {
                jsonResponse([
                    "success" => false,
                    "message" => "No tienes permisos para reactivar clasificaciones."
                ], 403);
            }

            if ($id <= 0) {
                throw new InvalidArgumentException(
                    "El identificador no es válido."
                );
            }

            $result = $this->repository->activate($id);

            if (!$result) {
                jsonResponse([
                    "success" => false,
                    "message" => "No se encontró la clasificación."
                ], 404);
            }

            jsonResponse([
                "success" => true,
                "message" => "Clasificación reactivada correctamente."
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    /**
     * Manejo centralizado de errores.
     */
    private function handleError(Throwable $e): void {
        if ($e instanceof InvalidArgumentException) {
            jsonResponse(400, [
                "success" => false,
                "message" => $e->getMessage()
            ]);
        }

        if ($e instanceof PDOException) {

            error_log($e->getMessage());

            // Código SQLSTATE 23000: restricción de integridad o duplicado.
            if ($e->getCode() === "23000") {
                jsonResponse(409, [
                    "success" => false,
                    "message" => "Ya existe una clasificación con ese sistema y código."
                ]);
            }

            jsonResponse(500, [
                "success" => false,
                "message" => "Error al comunicarse con la base de datos."
            ]);
        }

        error_log($e->getMessage());

        jsonResponse(500, [
            "success" => false,
            "message" => "Ocurrió un error interno."
        ]);
    }
}
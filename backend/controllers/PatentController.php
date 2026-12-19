<?php

require_once __DIR__ . "/../repositories/PatentRepository.php";
require_once __DIR__ . "/../config/patentPermissions.php";
require_once __DIR__ . "/../services/TranslationService.php";

class PatentController
{
    private PDO $pdo;
    private PatentRepository $repository;

    public function __construct()
    {
        $database = new Database();

        $this->pdo = $database->connect();

        $this->repository = new PatentRepository($this->pdo);
    }


    // =========================================
    // LISTAR PATENTES
    // =========================================

    public function getAll(string $language = "es"): void
    {
        try {

            $user = getPatentUser($this->pdo);

            $patents = $this->repository->getAll(
                $user,
                $language
            );

            jsonResponse(200, [
                "success" => true,
                "patents" => $patents
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }


    // =========================================
    // OBTENER UNA PATENTE
    // =========================================

    public function getOne(int $patentId, string $language = "es"): void
    {
        try {

            if ($patentId <= 0) {
                jsonResponse(400, [
                    "success" => false,
                    "message" => "Identificador de patente inválido."
                ]);
            }

            $user = getPatentUser($this->pdo);

            // Comprueba que el investigador tenga acceso.
            requirePatentAccess($this->pdo, $patentId);

            $patent = $this->repository->getOne(
                $patentId,
                $language
            );

            if (!$patent) {
                jsonResponse(404, [
                    "success" => false,
                    "message" => "No se encontró la patente."
                ]);
            }

            jsonResponse(200, [
                "success" => true,
                "patent" => $patent
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }


    // =========================================
    // CREAR PATENTE
    // =========================================

    public function create(array $data): void
    {
        try {

            $user = getPatentUser($this->pdo);

            $data = $this->preparePatentData($data);

            $patentId = $this->repository->create(
                $data,
                $user
            );

            $patent = $this->repository->getOne(
                $patentId,
                $data["source_language"]
            );

            jsonResponse(201, [
                "success" => true,
                "message" => "Patente registrada correctamente.",
                "patent" => $patent
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }


    // =========================================
    // EDITAR PATENTE
    // =========================================

    public function update(int $patentId, array $data): void
    {
        try {

            if ($patentId <= 0) {
                jsonResponse(400, [
                    "success" => false,
                    "message" => "Identificador de patente inválido."
                ]);
            }

            $user = getPatentUser($this->pdo);

            // Validar permisos antes de modificar cualquier dato.
            requirePatentAccess($this->pdo, $patentId);

            $data = $this->preparePatentData($data);

            $this->repository->update(
                $patentId,
                $data,
                $user
            );

            $patent = $this->repository->getOne(
                $patentId,
                $data["source_language"]
            );

            jsonResponse(200, [
                "success" => true,
                "message" => "Patente actualizada correctamente.",
                "patent" => $patent
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }


    // =========================================
    // DESACTIVAR PATENTE
    // =========================================

    public function deactivate(int $patentId): void
    {
        try {

            if ($patentId <= 0) {
                jsonResponse(400, [
                    "success" => false,
                    "message" => "Identificador de patente inválido."
                ]);
            }

            $user = getPatentUser($this->pdo);

            // Verificar que el usuario tenga acceso.
            requirePatentAccess($this->pdo, $patentId);

            $deactivated = $this->repository->deactivate(
                $patentId,
                $user
            );

            if (!$deactivated) {
                jsonResponse(404, [
                    "success" => false,
                    "message" => "La patente no existe o ya está desactivada."
                ]);
            }

            jsonResponse(200, [
                "success" => true,
                "message" => "Patente desactivada correctamente."
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }


    // =========================================
    // PREPARAR DATOS Y TRADUCCIONES
    // =========================================

    private function preparePatentData(array $data): array
    {
        $title = trim($data["title"] ?? "");

        $summary = trim($data["summary"] ?? "");

        $language = $data["language"] ?? "es";

        if (!in_array($language, ["es", "en"], true)) {
            throw new InvalidArgumentException(
                "El idioma seleccionado no es válido."
            );
        }

        if ($title === "") {
            throw new InvalidArgumentException(
                "El título de la patente es obligatorio."
            );
        }

        /*
         * El administrador o investigador escribe el contenido
         * solamente en el idioma seleccionado.
         */

        $translations = [
            $language => [
                "title" => $title,
                "summary" => $summary
            ]
        ];

        /*
         * Generar la traducción al otro idioma.
         */

        $translationService = new TranslationService();

        $translated = $translationService->translateFields(
            [
                "title" => $title,
                "summary" => $summary
            ],
            $language
        );

        $targetLanguage = $language === "es" ? "en" : "es";

        if (
            !is_array($translated) ||
            empty($translated["title"])
        ) {
            throw new RuntimeException(
                "No se pudo generar la traducción de la patente."
            );
        }

        $translations[$targetLanguage] = [
            "title" => $translated["title"],
            "summary" => $translated["summary"] ?? ""
        ];

        /*
         * Preparar el resto de los datos.
         */

        return [
            "publication_number" =>
                $data["publication_number"] ?? null,

            "application_date" =>
                $data["application_date"] ?? null,

            "publication_date" =>
                $data["publication_date"] ?? null,

            "grant_date" =>
                $data["grant_date"] ?? null,

            "status" =>
                $data["status"] ?? "pending",

            "translations" => $translations,

            "inventors" =>
                $data["inventors"] ?? [],

            "holders" =>
                $data["holders"] ?? [],

            "classifications" =>
                $data["classifications"] ?? [],

            "source_language" => $language
        ];
    }


    // =========================================
    // MANEJO DE ERRORES
    // =========================================

    private function handleError(Throwable $e): void
    {
        error_log(
            "PatentController: " . $e->getMessage()
        );

        if ($e instanceof InvalidArgumentException) {

            jsonResponse(400, [
                "success" => false,
                "message" => $e->getMessage()
            ]);
        }

        if ($e instanceof PDOException) {

            jsonResponse(500, [
                "success" => false,
                "message" => "Error al consultar la base de datos."
            ]);
        }

        jsonResponse(500, [
            "success" => false,
            "message" => "Ocurrió un error al procesar la patente."
        ]);
    }
}
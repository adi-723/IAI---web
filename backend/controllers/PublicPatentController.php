<?php

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../repositories/PublicPatentRepository.php";

class PublicPatentController
{
    private PublicPatentRepository $repository;

    public function __construct()
    {
        $database = new Database();
        $pdo = $database->connect();

        $this->repository = new PublicPatentRepository($pdo);
    }

    /**
     * Listado público de patentes.
     */
    public function getAll(
        string $language = "es",
        ?int $classificationId = null,
        ?string $system = null,
        ?string $search = null
    ): void {

        try {

            $language = $this->validateLanguage($language);

            $patents = $this->repository->getAll(
                $language,
                $classificationId,
                $system,
                $search
            );

            jsonResponse(200, [
                "success" => true,
                "data" => $patents
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    /**
     * Detalle público de una patente.
     */
    public function getOne(int $id, string $language = "es"): void
    {
        try {

            if ($id <= 0) {
                jsonResponse(400, [
                    "success" => false,
                    "message" => "Identificador no válido."
                ]);
            }

            $language = $this->validateLanguage($language);

            $patent = $this->repository->getOne($id, $language);

            if (!$patent) {
                jsonResponse(404, [
                    "success" => false,
                    "message" => "No se encontró la patente."
                ]);
            }

            jsonResponse(200, [
                "success" => true,
                "data" => $patent
            ]);

        } catch (Throwable $e) {

            $this->handleError($e);
        }
    }

    private function validateLanguage(string $language): string
    {
        if (!in_array($language, ["es", "en"], true)) {
            return "es";
        }

        return $language;
    }

    private function handleError(Throwable $e): void
    {
        error_log(
            "Error en PublicPatentController: " .
            $e->getMessage()
        );

        jsonResponse(500, [
            "success" => false,
            "message" => "Ocurrió un error al consultar las patentes."
        ]);
    }
}
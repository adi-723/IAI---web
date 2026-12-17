
<?php

require_once __DIR__ . "/../config/openai.php";

class TranslationService
{
    private $apiKey;
    private $model;

    public function __construct()
    {
        $this->apiKey = OpenAIConfig::getApiKey();
        $this->model = OpenAIConfig::getModel();
    }

    /**
     * Traduce un conjunto de campos al idioma contrario.
     *
     * $fields: arreglo asociativo con los campos a traducir.
     * $sourceLanguage: idioma original (es o en).
     */
    public function translateFields($fields, $sourceLanguage = "es")
    {
        if (!in_array($sourceLanguage, ["es", "en"], true)) {
            throw new Exception("Idioma de origen no válido.");
        }

        if (!is_array($fields) || empty($fields)) {
            throw new Exception("No hay campos para traducir.");
        }

        $targetLanguage = $sourceLanguage === "es" ? "en" : "es";

        $languageNames = [
            "es" => "español",
            "en" => "inglés"
        ];

        $instructions = "
            Eres un traductor profesional especializado en textos
            académicos y científicos.

            Traduce los valores del siguiente objeto JSON desde
            {$languageNames[$sourceLanguage]} hacia
            {$languageNames[$targetLanguage]}.

            Reglas:
            - Conserva exactamente las claves del JSON.
            - Traduce únicamente los valores de texto.
            - No agregues ni elimines campos.
            - Conserva nombres propios y nombres de instituciones.
            - Utiliza terminología académica y científica adecuada.
            - Conserva el significado original.
            - Los valores vacíos deben permanecer vacíos.
            - Devuelve exclusivamente un objeto JSON válido.
        ";

        $payload = [
            "model" => $this->model,
            "instructions" => $instructions,
            "input" => json_encode(
                $fields,
                JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
            ),
            "text" => [
                "format" => [
                    "type" => "json_object"
                ]
            ]
        ];

        $curl = curl_init("https://api.openai.com/v1/responses");

        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json",
                "Authorization: Bearer " . $this->apiKey
            ],
            CURLOPT_POSTFIELDS => json_encode(
                $payload,
                JSON_UNESCAPED_UNICODE
            ),
            CURLOPT_TIMEOUT => 60,
            CURLOPT_CONNECTTIMEOUT => 15
        ]);

        $response = curl_exec($curl);
        $curlError = curl_error($curl);
        $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);

        curl_close($curl);

        if ($response === false) {
            error_log("Error de conexión OpenAI: " . $curlError);

            throw new Exception(
                "No fue posible conectar con el servicio de traducción."
            );
        }

        $responseData = json_decode($response, true);

        if ($httpCode < 200 || $httpCode >= 300) {
            error_log("Error OpenAI: " . $response);

            throw new Exception(
                "OpenAI no pudo completar la traducción. Código HTTP: "
                . $httpCode
            );
        }

        $translatedText = null;

        foreach ($responseData["output"] ?? [] as $output) {
            if (($output["type"] ?? "") !== "message") {
                continue;
            }

            foreach ($output["content"] ?? [] as $content) {
                if (($content["type"] ?? "") === "output_text") {
                    $translatedText = $content["text"];
                    break 2;
                }
            }
        }

        if (!$translatedText) {
            throw new Exception(
                "El servicio de traducción no devolvió texto."
            );
        }

        $translatedFields = json_decode($translatedText, true);

        if (!is_array($translatedFields)) {
            throw new Exception(
                "La respuesta de traducción no contiene un JSON válido."
            );
        }

        // Comprobar que se hayan conservado todos los campos.
        foreach ($fields as $key => $value) {
            if (!array_key_exists($key, $translatedFields)) {
                throw new Exception(
                    "Falta el campo traducido: " . $key
                );
            }

            if (is_string($value) &&
                !is_string($translatedFields[$key])) {
                throw new Exception(
                    "El campo traducido tiene un formato incorrecto: "
                    . $key
                );
            }
        }

        return $translatedFields;
    }
}

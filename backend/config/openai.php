
<?php

class OpenAIConfig
{
    public static function getApiKey()
    {
        $apiKey = getenv("OPENAI_API_KEY");

        if (!$apiKey) {
            throw new Exception(
                "No se encontró la variable OPENAI_API_KEY."
            );
        }

        return $apiKey;
    }

    public static function getModel()
    {
        $model = getenv("OPENAI_MODEL");

        return $model ?: "gpt-6-astra";
    }
}

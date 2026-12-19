
const API_URL = "http://localhost:5000/api";

async function request(endpoint, options = {}) {

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    // Primero obtenemos la respuesta como texto.
    const responseText = await response.text();

    let data;

    // Intentamos convertirla a JSON.
    try {

        data = JSON.parse(responseText);

    } catch (error) {

        console.error("Respuesta no válida del servidor:");
        console.error("Endpoint:", endpoint);
        console.error("Estado HTTP:", response.status);
        console.error("Respuesta recibida:", responseText);

        throw new Error(
            `El servidor no devolvió JSON válido en ${endpoint}.`
        );
    }

    // Comprobamos si hubo un error HTTP o de PHP.
    if (!response.ok || data.success === false) {

        console.error("Error de API:", endpoint, data);

        throw new Error(
            data.message || data.error || `Error ${response.status}`
        );
    }

    return data;
}

export function get(endpoint) {
    return request(endpoint, {
        method: "GET"
    });
}

export function post(endpoint, data) {
    return request(endpoint, {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export function put(endpoint, data) {
    return request(endpoint, {
        method: "PUT",
        body: JSON.stringify(data)
    });
}

export function remove(endpoint) {
    return request(endpoint, {
        method: "DELETE"
    });
}

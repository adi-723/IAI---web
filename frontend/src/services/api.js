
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

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("El servidor devolvió una respuesta no válida.");
    }

    if (!response.ok || data.success === false) {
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

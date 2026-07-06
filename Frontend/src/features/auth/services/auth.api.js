import { api } from "../../../lib/api"

/* errors are intentionally NOT caught here — callers (hooks) handle them and show feedback */

export async function register({ username, email, password }) {
    const response = await api.post("/api/auth/register", {
        username, email, password
    })

    return response.data
}

export async function login({ email, password }) {
    const response = await api.post("/api/auth/login", {
        email, password
    })

    return response.data
}

export async function logout() {
    const response = await api.post("/api/auth/logout")

    return response.data
}

export async function getMe() {
    const response = await api.get("/api/auth/get-me")

    return response.data
}

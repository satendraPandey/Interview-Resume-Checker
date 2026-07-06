import axios from "axios"

/* single axios instance shared by every feature */
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
})

/* pull the server's error message out of an axios error, with a safe fallback */
export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
    return error?.response?.data?.message || fallback
}

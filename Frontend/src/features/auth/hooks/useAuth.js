import { useContext, useState } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout } from "../services/auth.api";
import { getApiErrorMessage } from "../../../lib/api";



export const useAuth = () => {

    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    const { user, setUser, loading } = context
    const [ submitting, setSubmitting ] = useState(false)
    const [ error, setError ] = useState(null)


    /* each handler returns true/false so pages only navigate on success */

    const handleLogin = async ({ email, password }) => {
        setSubmitting(true)
        setError(null)
        try {
            const data = await login({ email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getApiErrorMessage(err, "Login failed. Please try again."))
            return false
        } finally {
            setSubmitting(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setSubmitting(true)
        setError(null)
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getApiErrorMessage(err, "Registration failed. Please try again."))
            return false
        } finally {
            setSubmitting(false)
        }
    }

    const handleLogout = async () => {
        try {
            await logout()
        } catch {
            /* clear the local session even if the request fails */
        }
        setUser(null)
    }

    return { user, loading, submitting, error, handleRegister, handleLogin, handleLogout }
}

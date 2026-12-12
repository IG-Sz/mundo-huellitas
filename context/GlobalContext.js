
import { createContext, useState, useEffect } from 'react';
import {
    loginUser,
    registerUser,
    getStoredSession,
    getStoredToken,
    logoutUser,
} from '../services/authService';

export const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const [auth, setAuth] = useState(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const loadSession = async () => {
            try {
                const user = await getStoredSession();
                const token = await getStoredToken();

                if (!cancelled && user && token) {
                    setAuth({ user, token });
                }
            } catch (error) {
                console.error('Error al recuperar la sesión:', error);
            } finally {
                if (!cancelled) {
                    setLoadingAuth(false);
                }
            }
        };

        loadSession();

        return () => {
            cancelled = true;
        };
    }, []);

    const handleLogin = async (credentials) => {
        const data = await loginUser(credentials);
        setAuth(data);
        return data;
    };

    const handleRegister = async (userData) => {
        const data = await registerUser(userData);
        setAuth(data);
        return data;
    };

    const handleLogout = async () => {
        await logoutUser();
        setAuth(null);
    };

    return (
        <GlobalContext.Provider
            value={{
                auth,
                user: auth?.user ?? null,
                token: auth?.token ?? null,
                isAuthenticated: !!auth,
                loadingAuth,
                handleLogin,
                handleRegister,
                handleLogout,
            }}
        >
            {children}
        </GlobalContext.Provider>
    );
};

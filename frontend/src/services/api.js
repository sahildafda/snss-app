import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const path = window.location.pathname;
            if (path !== "/login" && path !== "/register" && path !== "/home" && path !== "/") {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.replace("/login");
            }
        }
        return Promise.reject(error);
    }
);

export default api;

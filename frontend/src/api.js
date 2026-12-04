import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 20000
});

export const getClaims = (filters = {}) =>
    api.get("/claims", { params: filters });

export const getPolicies = () =>
    api.get("/policies");

export const getStats = () =>
    api.get("/stats");

export const createClaim = (data) =>
    api.post("/claims", data);

export const updateClaimStatus = (id, status) =>
    api.patch(`/claims/${id}/status`, { status });

export default api;
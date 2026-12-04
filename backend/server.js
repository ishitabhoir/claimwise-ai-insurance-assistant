import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import policiesRouter from "./routes/policies.js";
import claimsRouter from "./routes/claims.js";
import statsRouter from "./routes/stats.js";

import "./db.js";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// Health check.
app.get("/", (req, res) => {
    res.json({
        message: "AI Insurance Claims Assistant API is running."
    });
});

// API routes.
app.use("/api/policies", policiesRouter);
app.use("/api/claims", claimsRouter);
app.use("/api/stats", statsRouter);

// Unknown routes.
app.use((req, res) => {
    res.status(404).json({
        error: "API endpoint not found."
    });
});

// Centralized error handler.
app.use((err, req, res, next) => {

    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).json({
        error: "Internal server error."
    });
});

// Start server only when executed directly.
const isMain = process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMain) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
}

export default app;
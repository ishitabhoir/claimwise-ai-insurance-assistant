import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {

    const policies = db.prepare(`
        SELECT
            p.*,
            c.name AS customer_name,
            c.email AS customer_email
        FROM policies p
        JOIN customers c ON p.customer_id = c.id
        ORDER BY p.id
    `).all();

    res.json(policies);
});

export default router;
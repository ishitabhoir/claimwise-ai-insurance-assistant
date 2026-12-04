import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
    try {
        const total = db.prepare(`
            SELECT
                COUNT(*) AS total_claims,
                COALESCE(SUM(claim_amount), 0) AS total_claim_amount
            FROM claims
        `).get();

        const statusRows = db.prepare(`
            SELECT status, COUNT(*) AS count
            FROM claims
            GROUP BY status
        `).all();

        const severityRows = db.prepare(`
            SELECT severity, COUNT(*) AS count
            FROM claims
            GROUP BY severity
        `).all();

        const typeRows = db.prepare(`
            SELECT claim_type, COUNT(*) AS count
            FROM claims
            GROUP BY claim_type
            ORDER BY count DESC
        `).all();

        const monthlyRows = db.prepare(`
            SELECT
                strftime('%Y-%m', created_at) AS month,
                COUNT(*) AS claims
            FROM claims
            WHERE created_at IS NOT NULL
            GROUP BY strftime('%Y-%m', created_at)
            ORDER BY month ASC
        `).all();

        const byStatus = {};
        const bySeverity = {};

        statusRows.forEach(row => {
            byStatus[row.status] = row.count;
        });

        severityRows.forEach(row => {
            bySeverity[row.severity] = row.count;
        });

        const byType = typeRows.map(row => ({
            type: row.claim_type,
            count: row.count
        }));

        const monthlyTrend = monthlyRows.map(row => ({
            month: row.month,
            claims: row.claims
        }));

        res.json({
            total_claims: total.total_claims,
            total_claim_amount: total.total_claim_amount,
            by_status: byStatus,
            by_severity: bySeverity,
            by_type: byType,
            monthly_trend: monthlyTrend
        });

    } catch (error) {
        console.error("Stats API error:", error);

        res.status(500).json({
            error: "Unable to fetch dashboard statistics"
        });
    }
});

export default router;
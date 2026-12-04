import express from "express";
import db from "../db.js";
import { analyzeClaim } from "../services/aiService.js";

const router = express.Router();

const VALID_STATUSES = [
    "Submitted",
    "Under Review",
    "Approved",
    "Rejected"
];

const VALID_TYPES = [
    "Auto",
    "Home",
    "Health",
    "Other"
];

// GET all claims with optional filters.
router.get("/", (req, res) => {

    const { status, claim_type } = req.query;

    const conditions = [];
    const values = [];

    if (status) {
        conditions.push("c.status = ?");
        values.push(status);
    }

    if (claim_type) {
        conditions.push("c.claim_type = ?");
        values.push(claim_type);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const claims = db.prepare(`
        SELECT
            c.*,
            p.policy_number,
            p.policy_type,
            cu.name AS customer_name
        FROM claims c
        JOIN policies p ON c.policy_id = p.id
        JOIN customers cu ON p.customer_id = cu.id
        ${whereClause}
        ORDER BY c.created_at DESC, c.id DESC
    `).all(...values);

    res.json(claims);
});

// POST a new claim.
router.post("/", async (req, res, next) => {

    try {

        const {
            policy_id,
            description,
            incident_date,
            claim_amount
        } = req.body;

        if (
            !Number.isInteger(Number(policy_id)) ||
            Number(policy_id) <= 0
        ) {
            return res.status(400).json({
                error: "A valid policy_id is required."
            });
        }

        if (
            typeof description !== "string" ||
            description.trim().length < 10 ||
            description.trim().length > 5000
        ) {
            return res.status(400).json({
                error: "Description must contain 10 to 5000 characters."
            });
        }

        if (
            typeof incident_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(incident_date) ||
            !Number.isFinite(Date.parse(incident_date)) ||
            new Date(incident_date).toISOString().slice(0, 10) !== incident_date
        ) {
            return res.status(400).json({
                error: "A valid incident_date in YYYY-MM-DD format is required."
            });
        }

        if (
            typeof claim_amount !== "number" ||
            !Number.isFinite(claim_amount) ||
            claim_amount <= 0 ||
            claim_amount > 1000000000
        ) {
            return res.status(400).json({
                error: "Claim amount must be a positive number."
            });
        }

        const policy = db.prepare(`
            SELECT * FROM policies
            WHERE id = ? AND status = 'Active'
        `).get(Number(policy_id));

        if (!policy) {
            return res.status(404).json({
                error: "Active policy not found."
            });
        }

        if (
            incident_date < policy.start_date ||
            incident_date > policy.end_date
        ) {
            return res.status(400).json({
                error: "Incident date must fall within the policy period."
            });
        }

        if (claim_amount > policy.coverage_amount) {
            return res.status(400).json({
                error: "Claim amount exceeds policy coverage."
            });
        }

        // AI analyzes the description and requested amount.
        const analysis = await analyzeClaim(
            description.trim(),
            claim_amount
        );

        // Use the policy category as the source of truth for claim type.
        const claimType = policy.policy_type;

        const result = db.prepare(`
            INSERT INTO claims (
                policy_id,
                description,
                incident_date,
                claim_amount,
                claim_type,
                severity,
                ai_summary,
                fraud_risk,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            Number(policy_id),
            description.trim(),
            incident_date,
            claim_amount,
            claimType,
            analysis.severity,
            analysis.summary,
            analysis.fraud_risk,
            "Submitted"
        );

        const newClaim = db.prepare(`
            SELECT
                c.*,
                p.policy_number,
                p.policy_type,
                cu.name AS customer_name
            FROM claims c
            JOIN policies p ON c.policy_id = p.id
            JOIN customers cu ON p.customer_id = cu.id
            WHERE c.id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(newClaim);

    } catch (error) {
        next(error);
    }
});

// PATCH claim status.
router.patch("/:id/status", (req, res) => {

    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid claim ID."
        });
    }

    if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
            error: "Invalid claim status."
        });
    }

    const result = db.prepare(`
        UPDATE claims
        SET status = ?
        WHERE id = ?
    `).run(status, id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: "Claim not found."
        });
    }

    const updated = db.prepare(`
        SELECT * FROM claims WHERE id = ?
    `).get(id);

    res.json(updated);
});

export default router;
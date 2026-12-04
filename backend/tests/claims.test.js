import { jest } from "@jest/globals";

const mockAnalyzeClaim = jest.fn();

jest.unstable_mockModule("../services/aiService.js", () => ({
    analyzeClaim: mockAnalyzeClaim
}));

const { default: app } = await import("../server.js");
const { default: db } = await import("../db.js");

const request = (await import("supertest")).default;

describe("Insurance Claims API", () => {

    beforeEach(() => {

        db.prepare("DELETE FROM claims").run();

        mockAnalyzeClaim.mockResolvedValue({
            summary: "Vehicle damage reported after an accident.",
            claim_type: "Auto",
            severity: "Medium",
            fraud_risk: "Low"
        });
    });

    afterAll(() => {
        db.close();
    });

    test("GET /api/claims returns all claims", async () => {

        const response = await request(app)
            .get("/api/claims");

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test("GET /api/claims supports status filtering", async () => {

        db.prepare(`
            INSERT INTO claims (
                policy_id, description, incident_date,
                claim_amount, claim_type, severity,
                ai_summary, fraud_risk, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            1,
            "Vehicle damage following a collision.",
            "2026-10-12",
            4500,
            "Auto",
            "Medium",
            "Vehicle damage reported.",
            "Low",
            "Approved"
        );

        const response = await request(app)
            .get("/api/claims?status=Approved");

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].status).toBe("Approved");
    });

    test("POST /api/claims rejects invalid input", async () => {

        const response = await request(app)
            .post("/api/claims")
            .send({
                policy_id: 1,
                description: "Bad",
                incident_date: "2026-10-12",
                claim_amount: 500
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBeDefined();

        expect(mockAnalyzeClaim).not.toHaveBeenCalled();
    });

    test("POST /api/claims successfully creates a claim", async () => {

        const response = await request(app)
            .post("/api/claims")
            .send({
                policy_id: 1,
                description: "My vehicle was damaged in a road collision.",
                incident_date: "2026-10-12",
                claim_amount: 4500
            });

        expect(response.status).toBe(201);

        expect(response.body).toHaveProperty("id");
        expect(response.body.claim_type).toBe("Auto");
        expect(response.body.severity).toBe("Medium");
        expect(response.body.status).toBe("Submitted");

        expect(mockAnalyzeClaim).toHaveBeenCalledTimes(1);
    });

    test("PATCH /api/claims/:id/status updates claim status", async () => {

        const insert = db.prepare(`
            INSERT INTO claims (
                policy_id, description, incident_date,
                claim_amount, claim_type, severity,
                ai_summary, fraud_risk, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            1,
            "Vehicle collision damage reported.",
            "2026-10-12",
            4500,
            "Auto",
            "Medium",
            "Vehicle damage.",
            "Low",
            "Submitted"
        );

        const response = await request(app)
            .patch(`/api/claims/${insert.lastInsertRowid}/status`)
            .send({
                status: "Approved"
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("Approved");
    });

    test("PATCH rejects an invalid status", async () => {

        const response = await request(app)
            .patch("/api/claims/1/status")
            .send({
                status: "Processing"
            });

        expect(response.status).toBe(400);
    });

    test("PATCH returns 404 for a nonexistent claim", async () => {

        const response = await request(app)
            .patch("/api/claims/9999/status")
            .send({
                status: "Approved"
            });

        expect(response.status).toBe(404);
    });

    test("GET /api/stats returns claim statistics", async () => {

        const response = await request(app)
            .get("/api/stats");

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty("total_claims");
        expect(response.body).toHaveProperty("by_status");
        expect(response.body).toHaveProperty("by_severity");
        expect(response.body).toHaveProperty("total_claim_amount");
    });
});
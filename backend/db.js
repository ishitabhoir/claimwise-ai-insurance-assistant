import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, "insurance.db");

export const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT
    );

    CREATE TABLE IF NOT EXISTS policies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        policy_number TEXT UNIQUE NOT NULL,
        policy_type TEXT CHECK(policy_type IN ('Auto', 'Home', 'Health')),
        coverage_amount REAL NOT NULL,
        premium REAL NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        status TEXT DEFAULT 'Active',
        FOREIGN KEY(customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS claims (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        policy_id INTEGER NOT NULL,
        description TEXT NOT NULL,
        incident_date TEXT NOT NULL,
        claim_amount REAL NOT NULL,
        claim_type TEXT NOT NULL,
        severity TEXT CHECK(severity IN ('Low', 'Medium', 'High', 'Critical')),
        ai_summary TEXT,
        fraud_risk TEXT CHECK(fraud_risk IN ('Low', 'Medium', 'High')),
        status TEXT DEFAULT 'Submitted'
            CHECK(status IN ('Submitted', 'Under Review', 'Approved', 'Rejected')),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(policy_id) REFERENCES policies(id)
    );
`);

// Seed data only when the database is empty.
const customerCount = db.prepare(
    "SELECT COUNT(*) AS count FROM customers"
).get().count;

if (customerCount === 0) {
    const seed = db.transaction(() => {

        const insertCustomer = db.prepare(`
            INSERT INTO customers (name, email, phone)
            VALUES (?, ?, ?)
        `);

        const customers = [
            ["John Smith", "john@example.com", "5551001001"],
            ["Emily Johnson", "emily@example.com", "5551001002"],
            ["Michael Brown", "michael@example.com", "5551001003"],
            ["Sarah Davis", "sarah@example.com", "5551001004"],
            ["David Wilson", "david@example.com", "5551001005"]
        ];

        customers.forEach(customer => insertCustomer.run(...customer));

        const insertPolicy = db.prepare(`
            INSERT INTO policies (
                customer_id, policy_number, policy_type,
                coverage_amount, premium, start_date, end_date, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const policies = [
            [1, "AUTO1001", "Auto", 50000, 1200, "2025-01-01", "2026-12-31", "Active"],
            [2, "HOME1002", "Home", 300000, 1800, "2025-03-01", "2027-02-28", "Active"],
            [3, "AUTO1003", "Auto", 75000, 1500, "2025-06-01", "2027-05-31", "Active"],
            [4, "HOME1004", "Home", 250000, 1600, "2025-01-01", "2026-12-31", "Active"],
            [5, "HEALTH1005", "Health", 100000, 2500, "2025-04-01", "2027-03-31", "Active"],
            [1, "AUTO1006", "Auto", 60000, 1350, "2025-07-01", "2027-06-30", "Active"]
        ];

        policies.forEach(policy => insertPolicy.run(...policy));

        const insertClaim = db.prepare(`
            INSERT INTO claims (
                policy_id, description, incident_date,
                claim_amount, claim_type, severity,
                ai_summary, fraud_risk, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const claims = [
            [
                1,
                "Vehicle was involved in a rear-end collision. Front bumper and headlights damaged.",
                "2026-10-12",
                4500,
                "Auto",
                "Medium",
                "Vehicle sustained damage in a rear-end collision.",
                "Low",
                "Under Review"
            ],
            [
                2,
                "Heavy rainfall caused flooding in the basement and damaged furniture.",
                "2026-10-15",
                12000,
                "Home",
                "High",
                "Basement flooding resulted in furniture and property damage.",
                "Low",
                "Submitted"
            ],
            [
                3,
                "Minor scratches on the passenger door after parking lot incident.",
                "2026-10-20",
                800,
                "Auto",
                "Low",
                "Minor exterior vehicle damage reported.",
                "Low",
                "Approved"
            ],
            [
                5,
                "Emergency hospitalization due to a serious medical condition.",
                "2026-10-25",
                15000,
                "Health",
                "Critical",
                "Emergency hospitalization resulted in substantial medical expenses.",
                "Medium",
                "Under Review"
            ]
        ];

        claims.forEach(claim => insertClaim.run(...claim));
    });

    seed();
}

export default db;
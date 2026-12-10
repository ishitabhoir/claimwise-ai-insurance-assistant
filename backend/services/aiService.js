const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

const VALID_SEVERITIES = ["Low", "Medium", "High", "Critical"];
const VALID_FRAUD_RISKS = ["Low", "Medium", "High"];
const VALID_TYPES = ["Auto", "Home", "Health", "Other"];

function fallbackAnalysis(description, amount) {

    const text = description.toLowerCase();

    let claim_type = "Other";
    let severity = "Low";
    let fraud_risk = "Low";

    if (/car|vehicle|collision|accident|crash|bumper|motorcycle/.test(text)) {
        claim_type = "Auto";
    } else if (/house|home|flood|fire|roof|property|basement/.test(text)) {
        claim_type = "Home";
    } else if (/hospital|medical|doctor|surgery|health|injury|treatment/.test(text)) {
        claim_type = "Health";
    }

    if (
        /severe|serious|major|fire|emergency|hospitalization|critical/.test(text) ||
        amount > 10000
    ) {
        severity = "High";
    }

    if (
        /fatal|life-threatening|destroyed|total loss/.test(text) ||
        amount > 50000
    ) {
        severity = "Critical";
    }

    const highRiskIndicators =
    /staged|fraud|inconsistent|conflicting estimates|multiple claims|repeated claims|similar previous claims|disproportionate claim|inflated claim|exaggerated damage|delayed reporting|suspicious circumstances/.test(text);

const mediumRiskIndicators =
    /missing documents|unclear|unverified|incomplete information|inconsistent information/.test(text);

if (highRiskIndicators) {
    fraud_risk = "High";
} else if (mediumRiskIndicators) {
    fraud_risk = "Medium";
}

    return {
        summary: `Automated preliminary assessment: ${claim_type} claim involving a reported loss of $${amount.toFixed(2)}. Further investigation may be required.`,
        claim_type,
        severity,
        fraud_risk
    };
}

function cleanAndValidateResponse(raw) {

    const cleaned = raw
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    const result = JSON.parse(cleaned);

    if (
        typeof result.summary !== "string" ||
        !VALID_TYPES.includes(result.claim_type) ||
        !VALID_SEVERITIES.includes(result.severity) ||
        !VALID_FRAUD_RISKS.includes(result.fraud_risk)
    ) {
        throw new Error("Invalid AI response format");
    }

    return {
        summary: result.summary.slice(0, 500),
        claim_type: result.claim_type,
        severity: result.severity,
        fraud_risk: result.fraud_risk
    };
}

export async function analyzeClaim(description, amount) {

    const apiKey = process.env.GEMINI_API_KEY;

    // Never prevent claim submission because AI is unavailable.
    if (!apiKey) {
        return fallbackAnalysis(description, amount);
    }

    const prompt = `
You are an assistant analyzing US Property and Casualty insurance claims.

Analyze the following claim.

Description: ${description}
Claim Amount: $${amount}

Return ONLY a valid JSON object.
Do not include markdown or additional text.

Required format:
{
  "summary": "Maximum two sentences",
  "claim_type": "Auto|Home|Health|Other",
  "severity": "Low|Medium|High|Critical",
  "fraud_risk": "Low|Medium|High"
}

Assess severity based on the reported damage and potential impact.

Assess fraud risk using the following criteria:

LOW:
No significant suspicious indicators are present.

MEDIUM:
One minor suspicious indicator is present, or relevant information
requires verification.

HIGH:
Multiple significant suspicious indicators are present, such as:
- Claim amount disproportionately high compared with reported damage.
- Conflicting repair estimates.
- Repeated claims involving similar damage.
- Delayed reporting combined with other inconsistencies.
- Evidence suggesting a potentially staged incident.
- Material inconsistencies in the claim description.

Do not classify a claim as High based only on its monetary value.
Do not treat missing information alone as evidence of fraud.
Distinguish suspicious indicators from proven fraud.
Do not invent facts.
`;

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.2,
                        responseMimeType: "application/json"
                    }
                }),
                signal: AbortSignal.timeout(15000)
            }
        );

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();

        const raw = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("");

        if (!raw) {
            throw new Error("Empty Gemini response");
        }

        return cleanAndValidateResponse(raw);

    } catch (error) {

        console.error("AI analysis failed. Using fallback:", error.message);

        return fallbackAnalysis(description, amount);
    }
}

// Exported for testing.
export { fallbackAnalysis };
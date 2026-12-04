import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from "recharts";

import { useEffect, useState, useCallback } from "react";

import {
    LayoutDashboard,
    FilePlus2,
    ShieldCheck,
    FileText,
    DollarSign,
    AlertTriangle,
    RefreshCw,
    Search,
    ArrowUpRight,
    Sparkles,
    CheckCircle2,
    XCircle,
    LoaderCircle
} from "lucide-react";

import {
    getClaims,
    getPolicies,
    getStats,
    createClaim,
    updateClaimStatus
} from "./api";

const STATUSES = [
    "Submitted",
    "Under Review",
    "Approved",
    "Rejected"
];

function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(value || 0);
}

function SeverityBadge({ value }) {
    return (
        <span className={`badge severity-${value?.toLowerCase()}`}>
            <span className="badge-dot"></span>
            {value || "Unknown"}
        </span>
    );
}

function StatusBadge({ value }) {
    return (
        <span className={`badge status-${value?.toLowerCase().replaceAll(" ", "-")}`}>
            {value}
        </span>
    );
}

function App() {

    const [page, setPage] = useState("dashboard");

    const [claims, setClaims] = useState([]);
    const [policies, setPolicies] = useState([]);
    const [stats, setStats] = useState(null);

    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updatingId, setUpdatingId] = useState(null);

    const loadDashboard = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const [claimResponse, statsResponse, policyResponse] =
                await Promise.all([
                    getClaims({
                        status: statusFilter || undefined,
                        claim_type: typeFilter || undefined
                    }),
                    getStats(),
                    getPolicies()
                ]);

            setClaims(claimResponse.data);
            setStats(statsResponse.data);
            setPolicies(policyResponse.data);

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setLoading(false);
        }

    }, [statusFilter, typeFilter]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    async function handleStatusChange(id, status) {

        try {

            setUpdatingId(id);

            await updateClaimStatus(id, status);

            await loadDashboard();

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Unable to update claim status."
            );

        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <div className="app">

            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">
                        <ShieldCheck size={24} />
                    </div>

                    <div>
                        <h2>ClaimWise</h2>
                        <span>INSURANCE INTELLIGENCE</span>
                    </div>
                </div>

                <div className="sidebar-label">
                    WORKSPACE
                </div>

                <button
                    className={`nav-item ${page === "dashboard" ? "active" : ""}`}
                    onClick={() => setPage("dashboard")}
                >
                    <LayoutDashboard size={19} />
                    Dashboard
                </button>

                <button
                    className={`nav-item ${page === "new" ? "active" : ""}`}
                    onClick={() => setPage("new")}
                >
                    <FilePlus2 size={19} />
                    New Claim
                </button>

                <div className="sidebar-bottom">

                    <div className="security-card">
                        <ShieldCheck size={22} />

                        <div>
                            <strong>AI Powered Analysis</strong>
                            <p>Preliminary claim assessment with automated fallback.</p>
                        </div>
                    </div>

                    <div className="user-profile">
                        <div className="avatar">CW</div>

                        <div>
                            <strong>Claims Manager</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                </div>

            </aside>

            <main className="main">

                <header className="topbar">

                    <div>
                        <div className="breadcrumb">
                            Workspace / {page === "dashboard" ? "Overview" : "New Claim"}
                        </div>

                        <h1>
                            {page === "dashboard"
                                ? "Claims Dashboard"
                                : "Submit a New Claim"}
                        </h1>
                    </div>

                    <div className="topbar-right">
                        <span className="system-status">
                            <span></span>
                            System Operational
                        </span>

                        <button
                            className="refresh-button"
                            onClick={loadDashboard}
                            title="Refresh dashboard"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>

                </header>

                {error && (
                    <div className="error-banner">
                        <AlertTriangle size={18} />
                        {error}
                        <button onClick={() => setError("")}>×</button>
                    </div>
                )}

                {page === "dashboard" ? (

                    <Dashboard
                        claims={claims}
                        stats={stats}
                        loading={loading}
                        statusFilter={statusFilter}
                        typeFilter={typeFilter}
                        setStatusFilter={setStatusFilter}
                        setTypeFilter={setTypeFilter}
                        handleStatusChange={handleStatusChange}
                        updatingId={updatingId}
                        onNewClaim={() => setPage("new")}
                    />

                ) : (

                    <NewClaim
                        policies={policies}
                        onSuccess={async () => {
                            setPage("dashboard");
                            setStatusFilter("");
                            setTypeFilter("");
                            await loadDashboard();
                        }}
                    />

                )}

            </main>

        </div>
    );
}

function Dashboard({
    claims,
    stats,
    loading,
    statusFilter,
    typeFilter,
    setStatusFilter,
    setTypeFilter,
    handleStatusChange,
    updatingId,
    onNewClaim
}) {

    return (
        <div className="content">

            <div className="welcome-row">
                <div>
                    <h2>Overview</h2>
                    <p>Monitor and manage insurance claims in one place.</p>
                </div>

                <button className="primary-button" onClick={onNewClaim}>
                    <FilePlus2 size={17} />
                    New Claim
                </button>
            </div>

            <div className="stats-grid">

                <StatCard
                    title="Total Claims"
                    value={stats?.total_claims ?? "—"}
                    icon={<FileText />}
                    color="blue"
                    subtitle="All submitted claims"
                />

                <StatCard
                    title="Under Review"
                    value={stats?.by_status?.["Under Review"] ?? 0}
                    icon={<Search />}
                    color="orange"
                    subtitle="Awaiting assessment"
                />

                <StatCard
                    title="Approved Claims"
                    value={stats?.by_status?.Approved ?? 0}
                    icon={<CheckCircle2 />}
                    color="green"
                    subtitle="Successfully approved"
                />

                <StatCard
                    title="Total Claim Value"
                    value={stats ? formatCurrency(stats.total_claim_amount) : "—"}
                    icon={<DollarSign />}
                    color="purple"
                    subtitle="Aggregate reported amount"
                />

            </div>
            {stats && <AnalyticsCharts stats={stats} />}    

            <div className="table-card">

                <div className="table-header">

                    <div>
                        <h2>Recent Claims</h2>
                        <p>Review and manage submitted insurance claims.</p>
                    </div>

                    <div className="filters">

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Statuses</option>

                            {STATUSES.map(status => (
                                <option key={status}>{status}</option>
                            ))}

                        </select>

                        <select
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                        >
                            <option value="">All Types</option>
                            <option value="Auto">Auto</option>
                            <option value="Home">Home</option>
                            <option value="Health">Health</option>
                            <option value="Other">Other</option>
                        </select>

                    </div>

                </div>

                {loading ? (

                    <div className="loading-state">
                        <LoaderCircle className="spin" size={28} />
                        <p>Loading claims...</p>
                    </div>

                ) : claims.length === 0 ? (

                    <div className="empty-state">
                        <FileText size={38} />
                        <h3>No claims found</h3>
                        <p>Try changing the filters or submit a new claim.</p>
                    </div>

                ) : (

                    <div className="table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>CLAIM ID</th>
                                    <th>CUSTOMER</th>
                                    <th>POLICY</th>
                                    <th>CLAIM TYPE</th>
                                    <th>AMOUNT</th>
                                    <th>SEVERITY</th>
                                    <th>FRAUD RISK</th>
                                    <th>STATUS</th>
                                    <th>UPDATE STATUS</th>
                                </tr>
                            </thead>

                            <tbody>

                                {claims.map(claim => (

                                    <tr key={claim.id}>

                                        <td>
                                            <strong className="claim-id">
                                                CLM-{String(claim.id).padStart(4, "0")}
                                            </strong>
                                        </td>

                                        <td>
                                            <strong>{claim.customer_name}</strong>
                                        </td>

                                        <td>{claim.policy_number}</td>

                                        <td>
                                            <span className="type-label">
                                                {claim.claim_type}
                                            </span>
                                        </td>

                                        <td className="amount">
                                            {formatCurrency(claim.claim_amount)}
                                        </td>

                                        <td>
                                            <SeverityBadge value={claim.severity} />
                                        </td>

                                        <td>
                                            <SeverityBadge value={claim.fraud_risk} />
                                        </td>

                                        <td>
                                            <StatusBadge value={claim.status} />
                                        </td>

                                        <td>

                                            <select
                                                className="status-select"
                                                value={claim.status}
                                                disabled={updatingId === claim.id}
                                                onChange={e =>
                                                    handleStatusChange(
                                                        claim.id,
                                                        e.target.value
                                                    )
                                                }
                                            >

                                                {STATUSES.map(status => (
                                                    <option key={status}>
                                                        {status}
                                                    </option>
                                                ))}

                                            </select>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                <div className="table-footer">
                    Showing {claims.length} claims
                    <span>AI-assisted preliminary assessment</span>
                </div>

            </div>

            {stats && (
                <div className="bottom-grid">

                    <div className="mini-card">
                        <div className="mini-title">
                            <AlertTriangle size={19} />
                            Severity Distribution
                        </div>

                        {["Low", "Medium", "High", "Critical"].map(level => {

                            const count = stats.by_severity?.[level] || 0;

                            const percentage = stats.total_claims
                                ? (count / stats.total_claims) * 100
                                : 0;

                            return (
                                <div className="progress-row" key={level}>
                                    <div className="progress-label">
                                        <span>{level}</span>
                                        <strong>{count}</strong>
                                    </div>

                                    <div className="progress-track">
                                        <div
                                            className={`progress-fill severity-fill-${level.toLowerCase()}`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    <div className="mini-card insight-card">
                        <div className="mini-title">
                            <Sparkles size={19} />
                            AI Insights
                        </div>

                        <h3>Automated claim intelligence</h3>

                        <p>
                            Submitted claims receive an AI-generated summary,
                            preliminary severity assessment and fraud-risk indicator.
                        </p>

                        <div className="insight-note">
                            <ShieldCheck size={17} />
                            Human review is required before claim decisions.
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

function StatCard({ title, value, icon, color, subtitle }) {

    return (
        <div className="stat-card">

            <div className={`stat-icon ${color}`}>
                {icon}
            </div>

            <div className="stat-title">{title}</div>

            <div className="stat-value">{value}</div>

            <div className="stat-subtitle">
                {subtitle}
            </div>

        </div>
    );
}

function NewClaim({ policies, onSuccess }) {

    const [form, setForm] = useState({
        policy_id: "",
        incident_date: "",
        claim_amount: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const [policySearch, setPolicySearch] = useState("");

    const selectedPolicy = policies.find(
        p => String(p.id) === String(form.policy_id)
    );

    const filteredPolicies = policies.filter(policy =>
        `${policy.policy_number} ${policy.customer_name} ${policy.policy_type}`
            .toLowerCase()
            .includes(policySearch.toLowerCase())
    );

    function handleChange(e) {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

        setResult(null);
        setError("");
    }

    async function handleSubmit(e) {

        e.preventDefault();

        setError("");
        setResult(null);

        if (!selectedPolicy) {
            setError("Please select a valid policy.");
            return;
        }

        if (Number(form.claim_amount) > selectedPolicy.coverage_amount) {
            setError("Claim amount exceeds the policy coverage.");
            return;
        }

        try {

            setLoading(true);

            const response = await createClaim({
                policy_id: Number(form.policy_id),
                incident_date: form.incident_date,
                claim_amount: Number(form.claim_amount),
                description: form.description.trim()
            });

            setResult(response.data);

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Unable to submit claim. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="form-page">

            <div className="form-layout">

                <section className="form-card">

                    <div className="form-heading">
                        <div className="form-heading-icon">
                            <FilePlus2 size={23} />
                        </div>

                        <div>
                            <h2>Claim Information</h2>
                            <p>Provide the incident details for AI analysis.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <label>Insurance Policy</label>

                        <input
                            type="text"
                            placeholder="Search policy number or customer"
                            value={policySearch}
                            onChange={e => {
                                setPolicySearch(e.target.value);
                                setForm({ ...form, policy_id: "" });
                                setResult(null);
                            }}
                        />

                        <select
                            name="policy_id"
                            value={form.policy_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select a policy</option>

                            {filteredPolicies.map(policy => (
                                <option key={policy.id} value={policy.id}>
                                    {policy.policy_number} — {policy.customer_name} ({policy.policy_type})
                                </option>
                            ))}

                        </select>

                        {selectedPolicy && (
                            <div className="policy-info">
                                <div>
                                    <span>Customer</span>
                                    <strong>{selectedPolicy.customer_name}</strong>
                                </div>

                                <div>
                                    <span>Policy Type</span>
                                    <strong>{selectedPolicy.policy_type}</strong>
                                </div>

                                <div>
                                    <span>Coverage</span>
                                    <strong>
                                        {formatCurrency(selectedPolicy.coverage_amount)}
                                    </strong>
                                </div>
                            </div>
                        )}

                        <div className="form-row">

                            <div>
                                <label>Incident Date</label>

                                <input
                                    type="date"
                                    name="incident_date"
                                    value={form.incident_date}
                                    onChange={handleChange}
                                    min={selectedPolicy?.start_date}
                                    max={selectedPolicy?.end_date}
                                    required
                                />
                            </div>

                            <div>
                                <label>Claim Amount (USD)</label>

                                <input
                                    type="number"
                                    name="claim_amount"
                                    placeholder="Enter amount"
                                    min="0.01"
                                    max={selectedPolicy?.coverage_amount}
                                    step="0.01"
                                    value={form.claim_amount}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>

                        <label>Incident Description</label>

                        <textarea
                            name="description"
                            rows="6"
                            minLength="10"
                            maxLength="5000"
                            placeholder="Describe what happened, the damage incurred, and any relevant incident details..."
                            value={form.description}
                            onChange={handleChange}
                            required
                        />

                        <div className="character-count">
                            {form.description.length}/5000 characters
                        </div>

                        {error && (
                            <div className="form-error">
                                <AlertTriangle size={17} />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="primary-button submit-button"
                            disabled={loading}
                        >

                            {loading ? (
                                <>
                                    <LoaderCircle className="spin" size={18} />
                                    Analyzing Claim...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    Analyze & Submit Claim
                                </>
                            )}

                        </button>

                    </form>

                </section>

                <aside className="ai-panel">

                    <div className="ai-panel-icon">
                        <Sparkles size={27} />
                    </div>

                    <h2>AI Claim Analysis</h2>

                    <p>
                        Your claim description will be analyzed to generate
                        a preliminary assessment.
                    </p>

                    <div className="ai-feature">
                        <CheckCircle2 size={18} />
                        Automated claim summarization
                    </div>

                    <div className="ai-feature">
                        <CheckCircle2 size={18} />
                        Claim severity classification
                    </div>

                    <div className="ai-feature">
                        <CheckCircle2 size={18} />
                        Preliminary fraud-risk indicator
                    </div>

                    <div className="ai-feature">
                        <CheckCircle2 size={18} />
                        Claim category identification
                    </div>

                    <div className="ai-disclaimer">
                        AI results are preliminary indicators, not
                        insurance coverage decisions or fraud findings.
                        Human review is required.
                    </div>

                </aside>

            </div>

            {result && (

                <div className="result-card">

                    <div className="result-header">
                        <div className="result-success">
                            <CheckCircle2 size={22} />
                        </div>

                        <div>
                            <h2>Claim Submitted Successfully</h2>
                            <p>
                                Claim CLM-{String(result.id).padStart(4, "0")}
                                {" "}has been created.
                            </p>
                        </div>
                    </div>

                    <div className="result-summary">
                        <div className="mini-title">
                            <Sparkles size={18} />
                            AI Generated Summary
                        </div>

                        <p>{result.ai_summary}</p>
                    </div>

                    <div className="result-metrics">

                        <div>
                            <span>Claim Type</span>
                            <strong>{result.claim_type}</strong>
                        </div>

                        <div>
                            <span>Severity</span>
                            <SeverityBadge value={result.severity} />
                        </div>

                        <div>
                            <span>Fraud Risk</span>
                            <SeverityBadge value={result.fraud_risk} />
                        </div>

                        <div>
                            <span>Status</span>
                            <StatusBadge value={result.status} />
                        </div>

                    </div>

                    <button
                        className="primary-button"
                        onClick={onSuccess}
                    >
                        View Dashboard
                        <ArrowUpRight size={17} />
                    </button>

                </div>

            )}

        </div>
    );
}
const CHART_COLORS = [
    "#83AE91",
    "#A8C5AD",
    "#C5D8C5",
    "#DDE8D9"
];

function AnalyticsCharts({ stats }) {

    const monthlyData = (stats.monthly_trend || []).map(item => ({
        ...item,
        label: new Date(item.month + "-02").toLocaleDateString(
            "en-US",
            { month: "short", year: "2-digit" }
        )
    }));

    const typeData = stats.by_type || [];

    const severityData = ["Low", "Medium", "High", "Critical"].map(
        (level, index) => ({
            severity: level,
            count: stats.by_severity?.[level] || 0,
            fill: CHART_COLORS[index]
        })
    );

    const tooltipStyle = {
        borderRadius: "10px",
        border: "1px solid #E4ECE4",
        backgroundColor: "#FFFFFF",
        fontSize: "12px"
    };

    return (
        <div className="analytics-grid">

            {/* Monthly Claims Trend */}

            <div className="chart-card monthly-chart">

                <div className="chart-heading">
                    <div>
                        <h3>Claims Overview</h3>
                        <p>Monthly claim submission trend</p>
                    </div>

                    <span className="chart-tag">Monthly</span>
                </div>

                {monthlyData.length === 0 ? (
                    <div className="chart-empty">
                        No monthly data available yet.
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart
                            data={monthlyData}
                            margin={{
                                top: 15,
                                right: 15,
                                left: -15,
                                bottom: 5
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#EAF0EA"
                            />

                            <XAxis
                                dataKey="label"
                                tick={{ fill: "#829187", fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: "#829187", fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Tooltip contentStyle={tooltipStyle} />

                            <Line
                                type="monotone"
                                dataKey="claims"
                                stroke="#83AE91"
                                strokeWidth={3}
                                dot={{
                                    r: 4,
                                    fill: "#83AE91",
                                    strokeWidth: 2,
                                    stroke: "#FFFFFF"
                                }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}

            </div>

            {/* Claims by Type */}

            <div className="chart-card">

                <div className="chart-heading">
                    <div>
                        <h3>Claims by Type</h3>
                        <p>Distribution across categories</p>
                    </div>
                </div>

                {typeData.length === 0 ? (
                    <div className="chart-empty">
                        No category data available.
                    </div>
                ) : (
                    <>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={typeData}
                                    dataKey="count"
                                    nameKey="type"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={55}
                                    outerRadius={85}
                                    paddingAngle={4}
                                >
                                    {typeData.map((entry, index) => (
                                        <Cell
                                            key={entry.type}
                                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="chart-legend">
                            {typeData.map((item, index) => (
                                <div key={item.type}>
                                    <span
                                        className="legend-dot"
                                        style={{
                                            backgroundColor:
                                                CHART_COLORS[index % CHART_COLORS.length]
                                        }}
                                    />

                                    {item.type}

                                    <strong>{item.count}</strong>
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </div>

            {/* Claims by Severity */}

            <div className="chart-card severity-chart">

                <div className="chart-heading">
                    <div>
                        <h3>Severity Analysis</h3>
                        <p>Claims grouped by severity level</p>
                    </div>
                </div>

                <ResponsiveContainer width="100%" height={250}>
                    <BarChart
                        data={severityData}
                        margin={{
                            top: 15,
                            right: 10,
                            left: -20,
                            bottom: 5
                        }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#EAF0EA"
                        />

                        <XAxis
                            dataKey="severity"
                            tick={{ fill: "#829187", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            allowDecimals={false}
                            tick={{ fill: "#829187", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <Tooltip contentStyle={tooltipStyle} />

                        <Bar
                            dataKey="count"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={48}
                        >
                            {severityData.map(item => (
                                <Cell
                                    key={item.severity}
                                    fill={item.fill}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>

            </div>

        </div>
    );
}
export default App;
import { useState } from "react";
import "./App.css";

const RESOURCES = [
  { id: "r-001", name: "prod-webapp-eastus", type: "App Service", category: "Compute", region: "East US", status: "Running", cost: 142.5, tags: ["production", "web", "frontend"], description: "Main production web application hosting the React frontend for end users.", compliance: "SOC2", lastModified: "2025-03-10" },
  { id: "r-002", name: "analytics-sql-db", type: "Azure SQL Database", category: "Database", region: "West Europe", status: "Running", cost: 320.0, tags: ["analytics", "sql", "production"], description: "Primary analytics database powering business intelligence dashboards.", compliance: "HIPAA", lastModified: "2025-03-08" },
  { id: "r-003", name: "aks-cluster-prod", type: "AKS Cluster", category: "Containers", region: "East US 2", status: "Running", cost: 890.0, tags: ["kubernetes", "production", "microservices"], description: "Production Kubernetes cluster orchestrating 24 microservices.", compliance: "PCI-DSS", lastModified: "2025-03-12" },
  { id: "r-004", name: "blob-storage-archive", type: "Azure Blob Storage", category: "Storage", region: "Central US", status: "Running", cost: 45.2, tags: ["storage", "archive", "cold"], description: "Long-term archive storage tier for compliance and audit data.", compliance: "GDPR", lastModified: "2025-02-28" },
  { id: "r-005", name: "openai-cognitive-svc", type: "Azure OpenAI", category: "AI + ML", region: "East US", status: "Running", cost: 210.0, tags: ["ai", "openai", "nlp"], description: "Azure OpenAI service powering intelligent catalog search features.", compliance: "SOC2", lastModified: "2025-03-15" },
  { id: "r-006", name: "keyvault-secrets-prod", type: "Key Vault", category: "Security", region: "East US", status: "Running", cost: 18.0, tags: ["security", "secrets", "certificates"], description: "Centralized secrets and certificate management for all services.", compliance: "FIPS-140", lastModified: "2025-03-01" },
  { id: "r-007", name: "cosmosdb-global", type: "Azure Cosmos DB", category: "Database", region: "Multi-region", status: "Running", cost: 560.0, tags: ["nosql", "global", "realtime"], description: "Globally distributed NoSQL database for real-time user data.", compliance: "SOC2", lastModified: "2025-03-11" },
  { id: "r-008", name: "func-event-processor", type: "Azure Functions", category: "Serverless", region: "West US 2", status: "Warning", cost: 12.5, tags: ["serverless", "events", "processing"], description: "Event-driven function app for async message processing — elevated error rate.", compliance: "SOC2", lastModified: "2025-03-14" },
  { id: "r-009", name: "vnet-prod-hub", type: "Virtual Network", category: "Networking", region: "East US", status: "Running", cost: 0.0, tags: ["networking", "hub", "security"], description: "Hub virtual network underpinning all production workloads.", compliance: "ISO-27001", lastModified: "2025-01-15" },
  { id: "r-010", name: "monitor-workspace", type: "Azure Monitor", category: "Monitoring", region: "East US", status: "Running", cost: 95.0, tags: ["monitoring", "logs", "alerts"], description: "Centralized Log Analytics workspace for all platform observability.", compliance: "SOC2", lastModified: "2025-03-13" },
  { id: "r-011", name: "cdn-profile-global", type: "Azure CDN", category: "Networking", region: "Global", status: "Running", cost: 67.0, tags: ["cdn", "performance", "global"], description: "Global content delivery network for static asset acceleration.", compliance: "SOC2", lastModified: "2025-03-05" },
  { id: "r-012", name: "redis-cache-prod", type: "Azure Cache for Redis", category: "Database", region: "East US", status: "Stopped", cost: 0.0, tags: ["cache", "redis", "performance"], description: "In-memory cache layer for session data — currently deallocated.", compliance: "SOC2", lastModified: "2025-03-09" },
];

const CATEGORIES = ["All", "Compute", "Database", "Storage", "AI + ML", "Networking", "Security", "Containers", "Serverless", "Monitoring"];

const CAT_CLASS = {
  "Compute": "cat-compute", "Database": "cat-database", "Storage": "cat-storage",
  "AI + ML": "cat-ai", "Networking": "cat-networking", "Security": "cat-security",
  "Containers": "cat-containers", "Serverless": "cat-serverless", "Monitoring": "cat-monitoring",
};

// ── API base: point to your Node.js backend ──
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function App() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [results, setResults] = useState(RESOURCES);
  const [searching, setSearching] = useState(false);
  const [aiInsight, setAiInsight] = useState(null);
  const [selected, setSelected] = useState(null);
  const [aiExplain, setAiExplain] = useState(null);
  const [aiExplaining, setAiExplaining] = useState(false);

  const stats = {
    total: RESOURCES.length,
    running: RESOURCES.filter(r => r.status === "Running").length,
    warning: RESOURCES.filter(r => r.status === "Warning").length,
    stopped: RESOURCES.filter(r => r.status === "Stopped").length,
    cost: RESOURCES.reduce((s, r) => s + r.cost, 0),
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      setResults(RESOURCES);
      setAiInsight(null);
      setActiveCategory("All");
      return;
    }
    setSearching(true);
    setSelected(null);
    setAiExplain(null);
    try {
      const res = await fetch(`${API_BASE}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResults(data.results || []);
      setAiInsight(data.aiInsight || null);
      setActiveCategory("All");
    } catch {
      // Fallback: local keyword search
      const q = query.toLowerCase();
      setResults(RESOURCES.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.tags.some(t => t.includes(q))
      ));
      setAiInsight("Backend unavailable — showing local keyword results.");
    }
    setSearching(false);
  };

  const handleCategoryFilter = (cat) => {
    setActiveCategory(cat);
    setSelected(null);
    setAiInsight(null);
    const q = query.toLowerCase();
    setResults(RESOURCES.filter(r => {
      const catMatch = cat === "All" || r.category === cat;
      const qMatch = !q || r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    }));
  };

  const handleExplain = async () => {
    if (!selected || aiExplaining) return;
    setAiExplaining(true);
    setAiExplain(null);
    try {
      const res = await fetch(`${API_BASE}/api/resources/${selected.id}/explain`, {
        method: "POST",
      });
      const data = await res.json();
      setAiExplain(data.explanation);
    } catch {
      setAiExplain("AI explanation unavailable — ensure the backend is running.");
    }
    setAiExplaining(false);
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <div className="header">
        <div className="header-top">
          <span className="azure-badge">Microsoft Azure</span>
          <span className="header-sub">Intelligent Cloud Catalog</span>
        </div>
        <h1>Cloud Resource Catalog</h1>
        <p>AI-powered search and discovery across your Azure infrastructure</p>
      </div>

      {/* ── Stats ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total resources</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">across {[...new Set(RESOURCES.map(r => r.region))].length} regions</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Running</div>
          <div className="stat-value running">{stats.running}</div>
          <div className="stat-sub">{Math.round(stats.running / stats.total * 100)}% healthy</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Alerts</div>
          <div className="stat-value warning">{stats.warning}</div>
          <div className="stat-sub">{stats.stopped} stopped</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Monthly cost</div>
          <div className="stat-value">${stats.cost.toFixed(0)}</div>
          <div className="stat-sub">Azure spend</div>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="search-section">
        <div className="search-bar">
          <input
            className="search-input"
            type="text"
            placeholder='Try "show me all databases" or "AI services running in East US"...'
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
          />
          <button className="search-btn" onClick={handleSearch} disabled={searching}>
            {searching ? "Searching..." : "✦ AI Search"}
          </button>
        </div>
        <div className="filter-row">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`filter-chip ${activeCategory === cat ? "active" : ""}`}
              onClick={() => handleCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── AI Insight ── */}
      {aiInsight && (
        <div className="ai-insight">
          <span className="ai-icon">✦</span>
          <span>{aiInsight}</span>
        </div>
      )}

      {/* ── Detail Panel ── */}
      {selected && (
        <div className="detail-panel">
          <div className="detail-title">{selected.name}</div>
          <div className="detail-desc">{selected.description}</div>
          <div className="detail-grid">
            {[
              ["Type", selected.type], ["Category", selected.category],
              ["Region", selected.region], ["Status", selected.status],
              ["Monthly cost", selected.cost > 0 ? `$${selected.cost.toFixed(2)}` : "Free"],
              ["Compliance", selected.compliance], ["Last modified", selected.lastModified],
            ].map(([k, v]) => (
              <div key={k} className="detail-item">
                <div className="detail-key">{k}</div>
                <div className={`detail-val ${k === "Status" ? `status-${v.toLowerCase()}` : ""}`}>{v}</div>
              </div>
            ))}
          </div>
          <div className="tags-wrap">
            {selected.tags.map(t => <span key={t} className="tag">#{t}</span>)}
          </div>
          <button className="ai-explain-btn" onClick={handleExplain} disabled={aiExplaining}>
            {aiExplaining ? "Generating..." : "✦ Explain with AI"}
          </button>
          {aiExplain && <div className="ai-explain-box">{aiExplain}</div>}
        </div>
      )}

      {/* ── Results ── */}
      <div className="results-header">
        <span>Showing <strong>{results.length}</strong> resource{results.length !== 1 ? "s" : ""}</span>
        {query && <span className="results-query">for "{query}"</span>}
      </div>

      <div className="resource-list">
        {results.length === 0 ? (
          <div className="empty">No resources match your search. Try different keywords.</div>
        ) : (
          results.map(r => (
            <div
              key={r.id}
              className={`resource-card ${selected?.id === r.id ? "selected" : ""}`}
              onClick={() => {
                setSelected(prev => prev?.id === r.id ? null : r);
                setAiExplain(null);
              }}
            >
              <div className="rc-top">
                <div>
                  <div className="rc-name">{r.name}</div>
                  <div className="rc-type">{r.type}</div>
                </div>
                <div className="rc-right">
                  <span className={`status-dot status-${r.status.toLowerCase()}`}>
                    <span className={`dot dot-${r.status.toLowerCase()}`}></span>
                    {r.status}
                  </span>
                  <span className="cost">{r.cost > 0 ? `$${r.cost.toFixed(2)}/mo` : "Free"}</span>
                </div>
              </div>
              <div className="rc-meta">
                <span className={`category-pill ${CAT_CLASS[r.category] || ""}`}>{r.category}</span>
                <span className="region-tag">📍 {r.region}</span>
                <span className="compliance-tag">{r.compliance}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

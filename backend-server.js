/**
 * Intelligent Cloud Catalog — Azure AI-Powered Backend
 * Stack: Node.js + Express
 * Features: AI search, resource catalog, Azure service discovery
 */

const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// MOCK Azure Resource Data (replace with real Azure SDK calls)
// ─────────────────────────────────────────────
const azureResources = [
  { id: "r-001", name: "prod-webapp-eastus", type: "App Service", category: "Compute", region: "East US", status: "Running", cost: 142.5, tags: ["production", "web", "frontend"], description: "Main production web application hosting React frontend.", compliance: "SOC2", lastModified: "2025-03-10" },
  { id: "r-002", name: "analytics-sql-db", type: "Azure SQL Database", category: "Database", region: "West Europe", status: "Running", cost: 320.0, tags: ["analytics", "sql", "production"], description: "Primary analytics database for business intelligence.", compliance: "HIPAA", lastModified: "2025-03-08" },
  { id: "r-003", name: "aks-cluster-prod", type: "AKS Cluster", category: "Containers", region: "East US 2", status: "Running", cost: 890.0, tags: ["kubernetes", "production", "microservices"], description: "Production Kubernetes cluster running 24 microservices.", compliance: "PCI-DSS", lastModified: "2025-03-12" },
  { id: "r-004", name: "blob-storage-archive", type: "Azure Blob Storage", category: "Storage", region: "Central US", status: "Running", cost: 45.2, tags: ["storage", "archive", "cold"], description: "Long-term archive storage for compliance data.", compliance: "GDPR", lastModified: "2025-02-28" },
  { id: "r-005", name: "openai-cognitive-svc", type: "Azure OpenAI", category: "AI + ML", region: "East US", status: "Running", cost: 210.0, tags: ["ai", "openai", "nlp"], description: "Azure OpenAI service powering intelligent search features.", compliance: "SOC2", lastModified: "2025-03-15" },
  { id: "r-006", name: "keyvault-secrets-prod", type: "Key Vault", category: "Security", region: "East US", status: "Running", cost: 18.0, tags: ["security", "secrets", "certificates"], description: "Centralized secrets and certificate management.", compliance: "FIPS-140", lastModified: "2025-03-01" },
  { id: "r-007", name: "cosmosdb-global", type: "Azure Cosmos DB", category: "Database", region: "Multi-region", status: "Running", cost: 560.0, tags: ["nosql", "global", "realtime"], description: "Globally distributed NoSQL database for user data.", compliance: "SOC2", lastModified: "2025-03-11" },
  { id: "r-008", name: "func-event-processor", type: "Azure Functions", category: "Serverless", region: "West US 2", status: "Warning", cost: 12.5, tags: ["serverless", "events", "processing"], description: "Event-driven function app for async message processing.", compliance: "SOC2", lastModified: "2025-03-14" },
  { id: "r-009", name: "vnet-prod-hub", type: "Virtual Network", category: "Networking", region: "East US", status: "Running", cost: 0.0, tags: ["networking", "hub", "security"], description: "Hub virtual network for production workloads.", compliance: "ISO-27001", lastModified: "2025-01-15" },
  { id: "r-010", name: "monitor-workspace", type: "Azure Monitor", category: "Monitoring", region: "East US", status: "Running", cost: 95.0, tags: ["monitoring", "logs", "alerts"], description: "Centralized monitoring and logging workspace.", compliance: "SOC2", lastModified: "2025-03-13" },
  { id: "r-011", name: "cdn-profile-global", type: "Azure CDN", category: "Networking", region: "Global", status: "Running", cost: 67.0, tags: ["cdn", "performance", "global"], description: "Global CDN for static asset delivery.", compliance: "SOC2", lastModified: "2025-03-05" },
  { id: "r-012", name: "redis-cache-prod", type: "Azure Cache for Redis", category: "Database", region: "East US", status: "Stopped", cost: 0.0, tags: ["cache", "redis", "performance"], description: "In-memory cache layer for session data and API responses.", compliance: "SOC2", lastModified: "2025-03-09" },
];

// ─────────────────────────────────────────────
// AI-POWERED SEARCH ENDPOINT
// Integrates with Azure OpenAI for semantic understanding
// ─────────────────────────────────────────────
app.post("/api/search", async (req, res) => {
  const { query, filters = {} } = req.body;

  if (!query || query.trim().length === 0) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    // --- Step 1: Call Azure OpenAI for semantic query understanding ---
    // Replace endpoint/key with your actual Azure OpenAI resource
    const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT || "https://YOUR_RESOURCE.openai.azure.com";
    const AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY || "YOUR_KEY_HERE";
    const DEPLOYMENT_NAME = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o";

    let aiInsight = null;

    try {
      const aiRes = await fetch(
        `${AZURE_OPENAI_ENDPOINT}/openai/deployments/${DEPLOYMENT_NAME}/chat/completions?api-version=2024-02-15-preview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": AZURE_OPENAI_KEY,
          },
          body: JSON.stringify({
            messages: [
              {
                role: "system",
                content: `You are an Azure cloud resource expert. Given a search query, extract:
1. Relevant resource categories (Compute, Database, Storage, AI + ML, Networking, Security, Containers, Serverless, Monitoring)
2. Status filters (Running, Stopped, Warning)
3. A 1-sentence AI insight about what the user is likely looking for.
Respond in JSON: { "categories": [], "statuses": [], "insight": "..." }`,
              },
              { role: "user", content: query },
            ],
            max_tokens: 200,
            temperature: 0.2,
          }),
        }
      );

      const aiData = await aiRes.json();
      const raw = aiData.choices?.[0]?.message?.content || "{}";
      aiInsight = JSON.parse(raw.replace(/```json|```/g, "").trim());
    } catch (_) {
      // AI unavailable — fallback to keyword search
      aiInsight = null;
    }

    // --- Step 2: Filter resources ---
    const lowerQ = query.toLowerCase();
    let results = azureResources.filter((r) => {
      const matchesQuery =
        r.name.toLowerCase().includes(lowerQ) ||
        r.type.toLowerCase().includes(lowerQ) ||
        r.category.toLowerCase().includes(lowerQ) ||
        r.description.toLowerCase().includes(lowerQ) ||
        r.tags.some((t) => t.toLowerCase().includes(lowerQ));

      const aiCategories = aiInsight?.categories || [];
      const aiStatuses = aiInsight?.statuses || [];

      const matchesAI =
        aiCategories.length === 0 || aiCategories.includes(r.category);
      const matchesStatus =
        aiStatuses.length === 0 || aiStatuses.includes(r.status);

      const matchesFilters =
        (!filters.category || r.category === filters.category) &&
        (!filters.status || r.status === filters.status) &&
        (!filters.region || r.region.includes(filters.region));

      return (matchesQuery || (aiCategories.length > 0 && matchesAI)) &&
        matchesStatus &&
        matchesFilters;
    });

    // Score by relevance
    results = results
      .map((r) => ({
        ...r,
        score: scoreRelevance(r, lowerQ),
      }))
      .sort((a, b) => b.score - a.score);

    return res.json({
      results,
      total: results.length,
      aiInsight: aiInsight?.insight || null,
      query,
    });
  } catch (err) {
    console.error("Search error:", err);
    return res.status(500).json({ error: "Search failed", detail: err.message });
  }
});

function scoreRelevance(resource, query) {
  let score = 0;
  if (resource.name.toLowerCase().includes(query)) score += 10;
  if (resource.type.toLowerCase().includes(query)) score += 8;
  if (resource.category.toLowerCase().includes(query)) score += 6;
  if (resource.tags.some((t) => t.toLowerCase().includes(query))) score += 4;
  if (resource.description.toLowerCase().includes(query)) score += 2;
  if (resource.status === "Running") score += 1;
  return score;
}

// ─────────────────────────────────────────────
// CATALOG ENDPOINTS
// ─────────────────────────────────────────────

// GET all resources (with optional filters)
app.get("/api/resources", (req, res) => {
  const { category, status, region, page = 1, limit = 20 } = req.query;
  let filtered = azureResources;

  if (category) filtered = filtered.filter((r) => r.category === category);
  if (status) filtered = filtered.filter((r) => r.status === status);
  if (region) filtered = filtered.filter((r) => r.region.includes(region));

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + parseInt(limit));

  res.json({
    resources: paginated,
    total: filtered.length,
    page: parseInt(page),
    totalPages: Math.ceil(filtered.length / limit),
  });
});

// GET single resource
app.get("/api/resources/:id", (req, res) => {
  const resource = azureResources.find((r) => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: "Resource not found" });
  res.json(resource);
});

// GET catalog summary / stats
app.get("/api/summary", (req, res) => {
  const totalCost = azureResources.reduce((sum, r) => sum + r.cost, 0);
  const categories = [...new Set(azureResources.map((r) => r.category))];
  const statusCounts = azureResources.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const categoryCosts = categories.map((cat) => ({
    category: cat,
    count: azureResources.filter((r) => r.category === cat).length,
    cost: azureResources
      .filter((r) => r.category === cat)
      .reduce((s, r) => s + r.cost, 0),
  }));

  res.json({
    totalResources: azureResources.length,
    totalMonthlyCost: totalCost.toFixed(2),
    statusCounts,
    categoryCosts,
    regions: [...new Set(azureResources.map((r) => r.region))],
  });
});

// ─────────────────────────────────────────────
// AI EXPLAIN ENDPOINT — explain a resource in plain English
// ─────────────────────────────────────────────
app.post("/api/resources/:id/explain", async (req, res) => {
  const resource = azureResources.find((r) => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: "Resource not found" });

  const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
  const AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY;
  const DEPLOYMENT_NAME = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o";

  try {
    const aiRes = await fetch(
      `${AZURE_OPENAI_ENDPOINT}/openai/deployments/${DEPLOYMENT_NAME}/chat/completions?api-version=2024-02-15-preview`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "api-key": AZURE_OPENAI_KEY },
        body: JSON.stringify({
          messages: [
            { role: "system", content: "You are an Azure cloud expert. Explain Azure resources in 2-3 clear sentences for non-technical stakeholders. Include what it does, why it matters, and one cost/optimization tip." },
            { role: "user", content: `Explain this Azure resource: ${JSON.stringify(resource)}` },
          ],
          max_tokens: 200,
          temperature: 0.4,
        }),
      }
    );
    const data = await aiRes.json();
    const explanation = data.choices?.[0]?.message?.content || "Explanation unavailable.";
    res.json({ explanation, resource });
  } catch (err) {
    res.status(500).json({ error: "AI explain failed", detail: err.message });
  }
});

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Intelligent Cloud Catalog API running on http://localhost:${PORT}`);
  console.log(`   GET  /api/resources       — list all resources`);
  console.log(`   GET  /api/resources/:id   — get single resource`);
  console.log(`   GET  /api/summary         — catalog stats`);
  console.log(`   POST /api/search          — AI-powered search`);
  console.log(`   POST /api/resources/:id/explain — AI explain\n`);
});

module.exports = app;

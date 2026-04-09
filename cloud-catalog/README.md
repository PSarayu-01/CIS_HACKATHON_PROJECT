# ☁️ Intelligent Cloud Catalog — Azure

AI-powered search and discovery for Azure cloud resources.
Built with **React + Vite** (frontend) and **Node.js + Express** (backend).

---

## 📁 Project Structure

```
cloud-catalog/          ← Frontend (this folder)
  src/
    App.jsx             ← Main React component
    App.css             ← Styles
    main.jsx            ← Entry point
  index.html
  vite.config.js
  package.json

backend-server.js       ← Node.js API server (separate folder)
package.json            ← Backend dependencies
```

---

## 🚀 Quick Start

### 1. Start the Backend

```bash
# In your backend folder
npm install
node backend-server.js
# → Running on http://localhost:3001
```

**With Azure OpenAI (for real AI search):**
```bash
AZURE_OPENAI_ENDPOINT=https://YOUR_RESOURCE.openai.azure.com \
AZURE_OPENAI_KEY=your_api_key_here \
AZURE_OPENAI_DEPLOYMENT=gpt-4o \
node backend-server.js
```

### 2. Start the Frontend

```bash
# In the cloud-catalog/ folder
npm install
npm run dev
# → Open http://localhost:5173
```

---

## ✨ Features

| Feature | Description |
|---|---|
| **AI Search** | Type natural language — "show databases" or "security resources in East US" |
| **AI Explain** | Click any resource → "Explain with AI" for a plain-English summary |
| **Category Filters** | One-click filter by Azure service type |
| **Live Stats** | Resource count, health status, monthly cost at a glance |
| **Detail Panel** | Click any card to expand full resource details + tags |

---

## 🔌 API Endpoints (Backend)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/resources` | List all resources (paginated) |
| `GET` | `/api/resources/:id` | Get single resource |
| `GET` | `/api/summary` | Dashboard stats |
| `POST` | `/api/search` | AI-powered semantic search |
| `POST` | `/api/resources/:id/explain` | AI explain a resource |

---

## 🏗️ Extending This

- **Real Azure data**: Replace mock `RESOURCES` array with Azure SDK calls (`@azure/arm-resources`)
- **Authentication**: Add Azure AD / MSAL for user login
- **More AI**: Add cost optimization recommendations, compliance checks
- **Database**: Store catalog in Azure Cosmos DB for persistence

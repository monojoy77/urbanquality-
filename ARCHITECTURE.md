# System Architecture & Technical Specifications
## Urban Quality Assistant (UQA)

---

## 1. System Overview & Data Flow

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Next.js 14 / React 18 + Tailwind)"]
        UI[Interactive Dashboard & Gauge]
        Location[GPS Geolocation & City Selector]
        Charts[Recharts 24h Predictive Timeline]
        Planner[Personalized Daily Action Planner]
        IAQ[Indoor Air Defense & Purifier Sizing]
        Chat[Gemini Grounded Assistant]
        LocalStore[(Browser LocalStorage: Private Health Profiles)]
    end

    subgraph Server["Next.js Serverless Edge / Node API Layer"]
        API_AQ["/api/air-quality: Multi-Source Aggregator"]
        API_AI["/api/assistant: Grounded Reasoning Gateway"]
        Calculators[NAQI & US EPA Mathematical Engine]
        InversionModel[Diurnal Boundary Layer Inversion Detector]
    end

    subgraph DataLayer["External Telemetry & AI Providers"]
        OpenMeteo["Open-Meteo AQ & Weather API (CAMS / ECMWF)"]
        OpenAQ["OpenAQ v3 (CPCB & EPA Ground Stations)"]
        Gemini["Google Gemini 1.5 Flash (Grounded Reasoning)"]
    end

    Location --> UI
    LocalStore <--> UI
    UI --> API_AQ
    UI --> API_AI
    API_AQ --> Calculators
    API_AQ --> InversionModel
    API_AQ --> OpenMeteo
    API_AQ --> OpenAQ
    API_AI --> Gemini
    UI --> Charts
    UI --> Planner
    UI --> IAQ
    UI --> Chat
```

---

## 2. Multi-Tier Data Aggregation & Resilience Pattern

To guarantee **99.9% uptime during competitive evaluations and offline demos**, the data pipeline uses a multi-tiered fallback architecture:

1. **Tier 1 — Ground Truth Sensors (OpenAQ v3)**:
   - Queries physical ground reference monitors (including CPCB stations across India).
   - If available within 25 km, tags report as `Physical Ground Station`.
2. **Tier 2 — High-Resolution Atmospheric Model (Open-Meteo)**:
   - Queries global 11 km CAMS reanalysis and 24-hour predictive meteorological forecasts.
   - Requires zero authentication keys, offering 100% free availability and high reliability.
   - Tags report as `Atmospheric Reanalysis`.
3. **Tier 3 — Deterministic Demo Snapshot (`DEMO_DELHI_REPORT`)**:
   - If third-party networks timeout or rate-limit, the application seamlessly serves a realistic urban smog snapshot with a clear badge, preventing blank screens or unhandled exceptions.

---

## 3. Grounded Gemini AI Prompt Architecture

Rather than allowing an LLM to guess unverified environmental parameters, the server encapsulates measured telemetry in a structured prompt:

```typescript
const prompt = `
You are the Urban Quality Assistant AI.
Answer the citizen's question strictly grounded in these verified environmental measurements for ${city}:
- Indian NAQI: ${report.aqiIndian.aqi} (${report.aqiIndian.label})
- PM2.5: ${report.pollutants.pm2_5} µg/m³
- Temperature: ${report.weather.temperature}°C
- Wind: ${report.weather.windSpeed} km/h
- Inversion: ${report.inversionRisk.hasInversion ? 'Yes' : 'No'}
- User Persona: ${persona}

User's Question: "${question}"
`;
```

### Hallucination Safeguards:
- Numerical limits are locked to the verified telemetry contract.
- Temperature is set to `0.2` for deterministic advice.
- Health liability disclaimer attached to all AI responses.

---

## 4. Privacy & Zero-Knowledge Security Model

- **No Remote Health Logging**: Conditions such as "Infant in house", "Asthmatic", or "Elderly" are stored solely in client-side `localStorage`.
- **Coordinate Truncation**: GPS coordinates are truncated to 2 decimals (~1.1 km) before passing to weather models.
- **Key Isolation**: Secret API keys (`GEMINI_API_KEY`, `OPENAQ_API_KEY`) remain strictly on the server backend.

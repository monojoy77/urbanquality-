# URBAN QUALITY ASSISTANT (UQA)
## Comprehensive Technical Architecture, Product Strategy & Implementation Plan

---

## 1. Executive Summary & Product Requirements Analysis

### 1.1 Project Vision
**Urban Quality Assistant (UQA)** is an AI-powered urban environmental intelligence web application designed to help families, parents, elderly citizens, and active urbanites understand atmospheric pollution in real-time and translate complex environmental metrics into actionable, safe everyday decisions.

### 1.2 The Problem
1. **Raw Numbers without Meaning**: Citizens see "PM2.5: 142 µg/m³" or "AQI: 295" without knowing what it means for their specific situation (e.g., "Can I take my 6-year-old child to the park?", "Should I open windows for cross-ventilation?").
2. **One-Size-Fits-All Advice**: General government alerts ("Sensitive groups should reduce exertion") are too vague to be useful for daily routines like school commutes, infant care, morning runs, or elderly heart patients.
3. **Black-Box AI & Lack of Data Trust**: Many AI tools hallucinate recommendations without citing measured parameters, eroding public trust.
4. **Data Sparsity & Confusion**: Ground monitoring stations are unevenly distributed, and different portals report conflicting numbers without explaining whether the data is from a ground sensor, a satellite model, or a forecast.

### 1.3 Target Personas
| Persona | Key Need | Primary Pain Point |
|---|---|---|
| **Priya (Parent of young child & asthmatic)** | Safe school commute times, outdoor play windows | Vague alerts don't help plan morning schedules or playground visits |
| **Rajesh (Senior citizen with heart condition)** | Morning vs. evening walk safety, indoor ventilation advice | Inability to tell if pollution peaks at 6:00 AM due to temperature inversion |
| **Vikram (Runner / Cyclist)** | Low-pollution workout windows, diurnal curve insights | Exercising during peak ozone or winter inversion periods unknowingly |
| **Ananya (Urban apartment resident)** | Indoor air quality mitigation, purifier efficiency, window timing | Overusing purifiers or opening windows during peak smog hours |

### 1.4 Core Capabilities Breakdown
1. **Location-Based Monitoring**: Reverse geocoding (GPS) + resilient search for cities, neighborhoods, and pincodes.
2. **AQI, PM2.5, and PM10 Visualizations**: Color-coded gauges, pollutant breakdown cards, and pollutant severity scales.
3. **Weather & Atmospheric Integration**: Temperature, relative humidity, wind speed, wind direction, boundary layer inversion indicators, and UV index.
4. **Personalized Daily Pollution Action Planner**: Dynamic 24-hour activity schedules tailored to user risk profiles (Infants/Kids, Asthmatics, Elderly, Athletes, General public).
5. **Indoor Air Quality (IAQ) Wizard**: Evidence-based room ventilation timing, air purifier CADR guidance, and indoor source mitigation (cooking, incense).
6. **Gemini-Powered Environmental Intelligence Assistant**: Context-grounded conversational agent explaining environmental chemistry in layman's terms.
7. **Explainable Recommendations**: Explicitly citing the exact measured metric (e.g., "Recommended: Delay outdoor run to 3:00 PM because morning ground-level PM2.5 is 185 µg/m³ with near-zero wind (1.8 km/h)").
8. **Pollution Trends & Diurnal Visualization**: Interactive Recharts graphs showing 24-hour hourly forecasts, 7-day trends, and diurnal cycles.
9. **Data Source Transparency & Privacy Controls**: Data origin badges (Physical Ground Sensor vs. Copernicus Atmospheric Model), zero-tracking local-first privacy, and transparent calculation methodology.

---

## 2. MVP Scope vs. Post-MVP Roadmap

To win in a competitive hackathon or product showcase, an application must be **functional, truthful, robust to network drops, and visually compelling**. An over-engineered system with broken APIs will fail.

```
+-------------------------------------------------------------------------------+
|                                  MVP SCOPE                                    |
| +-------------------------+ +-------------------------+ +-------------------+ |
| | Live Dashboard          | | Gemini Action Planner   | | Indoor IAQ Wizard | |
| | - GPS + City Search     | | - Grounded in real data | | - Ventilation win.| |
| | - AQI / PM2.5 / PM10    | | - Persona tailoring     | | - Purifier advice | |
| | - Weather & Wind        | | - Explainable metrics   | | - Source alerts   | |
| +-------------------------+ +-------------------------+ +-------------------+ |
| +-------------------------+ +-------------------------+ +-------------------+ |
| | Multi-Source Resiliency | | Trend Visualizations    | | Privacy & Origin  | |
| | - Open-Meteo (Reliable) | | - 24-hr hourly forecast | | - Local-first     | |
| | - OpenAQ (Ground truth) | | - 7-day historical      | | - Origin badges   | |
| | - Fallback Demo Mode    | | - Diurnal patterns      | | - US vs IN AQI    | |
| +-------------------------+ +-------------------------+ +-------------------+ |
+-------------------------------------------------------------------------------+
                                       |
                                       v
+-------------------------------------------------------------------------------+
|                            POST-MVP / PHASE 2                                 |
| - Firebase Auth & Multi-device cloud sync                                     |
| - WebPush / WhatsApp severe smog alerts                                       |
| - Clean route commute navigation (least-polluted cycling path)                |
| - IoT physical sensor integration (Home Assistant / ESP32 custom monitors)    |
+-------------------------------------------------------------------------------+
```

---

## 3. Complete Technical Architecture

### 3.1 Architectural Diagram

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Next.js 15 / React 19 + Tailwind CSS)"]
        UI[User Interface & Interactive Dashboard]
        Search[Geolocation & City Search Bar]
        Gauge[AQI Gauge & Pollutant Cards]
        Charts[Recharts: 24h Forecast & 7-Day Trends]
        Planner[Personalized Daily Action Planner]
        IAQ[Indoor Air Quality Advisor]
        Chat[Gemini Environmental Assistant]
        LocalStorage[(Browser LocalStorage: User Profile & Preferences)]
    end

    subgraph Server["Next.js Serverless Edge / Node API Layer (Backend)"]
        API_AQ["/api/air-quality: Data Aggregator & Normalizer"]
        API_Weather["/api/weather: Atmospheric Data Handler"]
        API_Gemini["/api/assistant: Grounded AI Reasoning Engine"]
        Cache[(In-Memory / ISR Server Cache: 15-min TTL)]
    end

    subgraph ExternalAPIs["External Data Providers & AI"]
        OpenMeteo["Open-Meteo Air Quality & Weather API\n(Global CAMS Model, Free, No Key)"]
        OpenAQ["OpenAQ v3 API\n(Physical Government Ground Stations)"]
        CPCB["CPCB / Data.gov.in NAQI\n(India Ground Stations / OpenAQ Mirror)"]
        GeminiAPI["Google Gemini 1.5/2.5 Flash API\n(Structured JSON Outputs & Grounded Reasoning)"]
    end

    Search --> UI
    LocalStorage <--> UI
    UI --> Charts
    UI --> Gauge
    UI --> Planner
    UI --> IAQ
    UI --> Chat

    UI --> API_AQ
    UI --> API_Weather
    Chat --> API_Gemini
    Planner --> API_Gemini

    API_AQ <--> Cache
    API_AQ --> OpenMeteo
    API_AQ --> OpenAQ
    API_AQ -.-> CPCB
    API_Weather --> OpenMeteo
    API_Gemini --> GeminiAPI
```

### 3.2 Data Flow & Fallback Architecture
To guarantee 99.9% uptime during competition demos without failing if an external API rate-limits or has latency:
1. **Primary Ground Truth**: The backend queries OpenAQ v3 for official reference monitors (CPCB/EPA) within a 25 km radius.
2. **Atmospheric Model & Forecast**: Simultaneously, the backend queries Open-Meteo Air Quality & Weather APIs (which operate worldwide with zero key requirements and high reliability).
3. **Data Normalization Layer**: Merges ground measurements with atmospheric reanalysis. If a ground station is offline or lacks PM10/O3, the gridded model seamlessly fills the gap and flags the origin transparently.
4. **Mock / Demo Resilience**: If third-party APIs encounter network issues or rate limits, the system serves structured, realistic regional snapshots with a clear "Demonstration Mode" banner so the judges can evaluate every feature without disruption.

---

## 4. Proposed Folder Structure

A production-grade, modular Next.js (App Router) project structure adhering to industry best practices:

```
urban-quality-assistant/
├── public/
│   ├── favicon.ico
│   ├── og-image.png
│   └── icons/
│       ├── aqi-good.svg
│       ├── aqi-moderate.svg
│       └── aqi-hazardous.svg
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── air-quality/
│   │   │   │   └── route.ts          # Aggregates Open-Meteo, OpenAQ, CPCB
│   │   │   ├── weather/
│   │   │   │   └── route.ts          # Temperature, humidity, wind, inversion
│   │   │   ├── assistant/
│   │   │   │   └── route.ts          # Gemini API grounded advisory endpoint
│   │   │   └── geocode/
│   │   │       └── route.ts          # City/coordinate translation
│   │   ├── layout.tsx                # Root layout with Theme & Query providers
│   │   ├── page.tsx                  # Main Environmental Intelligence Dashboard
│   │   ├── planner/
│   │   │   └── page.tsx              # Personalized 24h Action Planner
│   │   ├── indoor/
│   │   │   └── page.tsx              # Indoor Air Quality & Purifier Wizard
│   │   ├── trends/
│   │   │   └── page.tsx              # Historical trends & Diurnal cycle analytics
│   │   ├── transparency/
│   │   │   └── page.tsx              # Data source provenance & calculations
│   │   └── privacy/
│   │       └── page.tsx              # Privacy controls & local data management
│   ├── components/
│   │   ├── ui/                       # Reusable primitives (buttons, modals, badges)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── select.tsx
│   │   │   └── tabs.tsx
│   │   ├── dashboard/                # Main dashboard components
│   │   │   ├── AqiSpeedometer.tsx    # Radial / Gauge AQI visualization
│   │   │   ├── PollutantCard.tsx     # PM2.5, PM10, NO2, SO2, CO, O3 cards
│   │   │   ├── WeatherStrip.tsx      # Wind speed, direction, inversion status
│   │   │   ├── ProvenanceBadge.tsx   # Live sensor vs. model reanalysis tag
│   │   │   └── StandardSelector.tsx  # Toggle between Indian NAQI & US EPA AQI
│   │   ├── charts/                   # Recharts wrapper components
│   │   │   ├── HourlyAqiChart.tsx    # 24-hour forecast timeline
│   │   │   ├── PollutantMultiLine.tsx# PM2.5 vs PM10 trends
│   │   │   └── DiurnalPatternChart.tsx# Typical morning/afternoon pollution curves
│   │   ├── ai/                       # Gemini-powered components
│   │   │   ├── ActionPlannerView.tsx # Hour-by-hour recommended schedule
│   │   │   ├── AssistantChat.tsx     # Conversational urban intelligence agent
│   │   │   ├── ExplainableCard.tsx   # "Why is AQI high right now?" explanation
│   │   │   └── PersonaSelector.tsx   # Kid, Senior, Athlete, Sensitive selector
│   │   ├── indoor/                   # Indoor quality wizard components
│   │   │   ├── VentilationAdvisor.tsx# Best window opening times
│   │   │   ├── PurifierSizingCalc.tsx# Room area (sq ft) to CADR calculation
│   │   │   └── HazardMitigation.tsx  # Cooking, incense, and mold mitigation
│   │   ├── search/                   # Location discovery
│   │   │   ├── LocationSearch.tsx    # Autocomplete city search
│   │   │   └── GpsButton.tsx         # Browser Geolocation trigger
│   │   └── layout/
│   │       ├── Navbar.tsx
│   │       └── Footer.tsx
│   ├── lib/
│   │   ├── apis/                     # External API service clients
│   │   │   ├── open-meteo.ts         # Open-Meteo AQ & Weather client
│   │   │   ├── openaq.ts             # OpenAQ v3 client
│   │   │   ├── cpcb-mapping.ts       # CPCB station ID & location mappings
│   │   │   ├── geocoding.ts          # Reverse & forward geocoding
│   │   │   └── aggregator.ts         # Unified normalization & fallback logic
│   │   ├── aqi/                      # Domain calculations
│   │   │   ├── calculators.ts        # US EPA AQI vs Indian NAQI algorithms
│   │   │   ├── thresholds.ts         # PM2.5 & PM10 breakpoints & color scales
│   │   │   └── health-advisories.ts  # Standard epidemiological guidelines
│   │   ├── gemini/                   # AI integration
│   │   │   ├── client.ts             # Google GenAI SDK initialization
│   │   │   ├── prompts.ts            # System instructions with grounding
│   │   │   └── schemas.ts            # Structured JSON output definitions
│   │   ├── constants/
│   │   │   ├── cities.ts             # Major Indian & global metro presets
│   │   │   └── demo-data.ts          # Realistic fallback snapshots
│   │   └── utils/
│   │       ├── cache.ts              # Server-side in-memory cache helper
│   │       ├── date-helpers.ts       # Diurnal and timestamp formatting
│   │       └── cn.ts                 # Tailwind class merging utility
│   ├── hooks/
│   │   ├── useAirQuality.ts          # React query / SWR hook for AQ data
│   │   ├── useGeolocation.ts         # Browser GPS with state handling
│   │   └── useUserProfile.ts         # LocalStorage hook for health profile
│   └── types/
│       ├── air-quality.ts            # Normalized data contracts
│       ├── weather.ts                # Meteorological data types
│       ├── gemini.ts                 # AI prompt & response types
│       └── user.ts                   # Persona & settings types
├── .env.example
├── .gitignore
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 5. Frontend and Backend Responsibilities

### 5.1 Frontend Responsibilities (Client-Side)
1. **Interactive, Accessible UI**:
   - Zero-jank rendering using React server and client components.
   - High-contrast, colorblind-friendly indicators for AQI severity (incorporating text badges like "Hazardous" alongside red/purple colors).
2. **Local-First Privacy Management**:
   - Stores user vulnerability settings (e.g., "Family with 4-year-old child", "Asthma: Yes", "Pinned Locations: Delhi, Mumbai") in browser `localStorage`.
   - Never sends identifiable health markers to any server database.
3. **Location Permission Handling**:
   - Prompts for browser GPS with clear explanations.
   - Provides instant manual fallback search if the user declines location permissions.
4. **Data Visualization**:
   - Interactive charts with tooltips, time-scrubbing, and day/night overlays via Recharts.
5. **Client-Side Sizing Calculations**:
   - Indoor air purifier CADR requirement calculation performed instantly in the browser without server roundtrips.

### 5.2 Backend Responsibilities (Serverless Routes)
1. **API Key Security & Secret Protection**:
   - Securely stores `GEMINI_API_KEY` and optional `OPENAQ_API_KEY` on the server; never exposed to client browsers.
2. **Multi-Source Aggregation & Normalization**:
   - Converts heterogenous units (e.g., parts per million to µg/m³, differing AQI scales) into a standard TypeScript contract: `UnifiedAirQualityReport`.
3. **Resilient Caching Layer**:
   - Implements a 15-minute server-side memory cache keyed by rounded latitude/longitude (`lat.toFixed(2), lon.toFixed(2)`).
   - Prevents hitting third-party API rate limits during high traffic or automated demos.
4. **Grounded AI Prompt Engineering**:
   - Injects actual measured parameters into Gemini system instructions.
   - Enforces strict temperature (temperature: 0.2) and structured JSON output to eliminate hallucinations.

---

## 6. API Integration Details & Ground Truth Analysis

### 6.1 Open-Meteo Air Quality & Weather API (Core Backbone)
* **Status**: Highly verified, open-access, zero-cost, no API key required for non-commercial use.
* **Coverage**: Global coverage with ~11 km resolution based on ECMWF and Copernicus Atmosphere Monitoring Service (CAMS).
* **Endpoints**:
  - Air Quality: `https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi&timezone=auto`
  - Weather: `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&hourly=temperature_2m,relative_humidity_2m,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m&timezone=auto`
* **Data Classification**: **Gridded Atmospheric Model Reanalysis & Forecast**.
* **Capabilities**: Provides continuous 24h/7d hourly predictions and historical data, making it ideal for the Action Planner and Trends.

### 6.2 OpenAQ v3 API (Physical Ground Sensor Truth)
* **Status**: Requires free API key (`X-API-Key` header).
* **Coverage**: Global index of physical government and community ground monitors (including EPA, CPCB, EEA).
* **Endpoint**: `https://api.openaq.org/v3/locations?coordinates={lat},{lon}&radius=25000`
* **Data Classification**: **Physical Ground Measurement Station**.
* **Limitation**: Station latency is typically 1 to 4 hours. Stations may experience downtime. The application will flag when ground data is older than 2 hours and augment it with Open-Meteo.

### 6.3 CPCB (Central Pollution Control Board - India)
* **Status**: CPCB operates the National Air Quality Index (NAQI) portal. Official API access is offered through India's Open Government Data (data.gov.in) portal (`Real-time Air Quality Index`).
* **Integration Strategy**:
  1. Primary: Many CPCB monitoring stations are mirrored directly within the OpenAQ v3 database (tagged with `provider: "CPCB"` or `country: "IN"`). This provides structured, authenticated JSON without fragile screen-scraping.
  2. Secondary: If direct data.gov.in API keys are supplied by the user, query the OGD NAQI resource.
  3. Calculation: Implement the official Indian NAQI sub-index formula (based on 24-hour average breakpoints for PM2.5, PM10, etc., where PM2.5 > 250 µg/m³ corresponds to Severe / 401-500).

### 6.4 Google Gemini API (Environmental Reasoning Engine)
* **Status**: Industry-leading multimodal and structured reasoning model (`gemini-1.5-flash` or `gemini-2.5-flash`).
* **Role**:
  - Translate numeric telemetry into human-centric risk assessments.
  - Explain *why* conditions are dangerous (e.g., "High particulate matter trapped by winter thermal inversion and stagnant 2 km/h surface wind").
  - Formulate personalized 24-hour schedules based on the user's selected persona.
* **Grounding & Guardrails**:
  - The model is supplied with a strict JSON context containing:
    ```json
    {
      "location": "New Delhi, India",
      "timestamp": "2026-11-27T16:30:00Z",
      "measurements": {
        "us_aqi": 312,
        "india_naqi": 380,
        "pm2_5": 195.4,
        "pm10": 310.2,
        "temp": 19.2,
        "humidity": 68,
        "wind_speed": 2.4,
        "wind_direction": "NW"
      },
      "user_persona": "Parent with 5-year-old child with mild respiratory sensitivity"
    }
    ```
  - **System Guardrail**: "You must only use the numbers provided in the input JSON. Never invent or estimate alternative AQI or PM values. Provide actionable outdoor/indoor advice. State clearly that you provide environmental risk information, not medical diagnosis."

### 6.5 Transparent Data Classification Matrix
Every data point displayed in the UI will carry one of three distinct labels:
| Label Badge | Meaning | Provider |
|---|---|---|
| 🟢 **Live Ground Sensor** | Real physical measurement from a calibrated ground station | OpenAQ / CPCB |
| 🔵 **Atmospheric Model** | High-resolution satellite & meteorological assimilation | Open-Meteo (CAMS) |
| 🟣 **Hourly Forecast** | Predictive forward simulation for the next 24-72 hours | Open-Meteo Forecast |
| 🟡 **Demo Snapshot** | Fallback sample used when external networks or keys are unavailable | Curated Regional Snapshot |

---

## 7. Security and Privacy Risks

### 7.1 Geolocation Privacy
* **Risk**: Transmitting raw GPS coordinates (`28.6139384, 77.2090212`) can compromise personal home or workplace privacy.
* **Mitigation**:
  - Coordinates are rounded to 2 decimal places (~1.1 km precision) before any server-side caching or third-party call.
  - No user location history is saved to any backend database.
  - Manual search by city name or district is prominently supported without requiring GPS.

### 7.2 Personal Health Profile Protection
* **Risk**: Users entering personal medical conditions (e.g., asthma, cardiac disease, pregnancy) could suffer data exposure if stored improperly.
* **Mitigation**:
  - **Zero-Cloud Health Storage**: Persona and health tags remain strictly in browser `localStorage`.
  - When communicating with `/api/assistant`, the backend receives the persona tag (e.g., `asthmatic_child`) anonymously without any session token or PII.

### 7.3 API Credential Security
* **Risk**: Leaking `GEMINI_API_KEY` or `OPENAQ_API_KEY` to client-side bundles.
* **Mitigation**:
  - All keys are restricted to server-side environments (`.env.local`).
  - Strict Next.js API route boundaries ensure client code never imports `@google/genai` or API tokens directly.

### 7.4 Medical Disclaimer & Liability
* **Risk**: Users mistaking AI environmental guidance for professional medical care during an asthma emergency.
* **Mitigation**:
  - Prominent disclaimer on all AI recommendations: *"Urban Quality Assistant translates air measurements into everyday precautions. It does not provide medical diagnosis or replace physician advice."*

---

## 8. Potential Technical Challenges & Mitigations

| Challenge | Impact | Concrete Mitigation |
|---|---|---|
| **Conflicting AQI Scales** | US EPA AQI (0-500) and Indian NAQI (0-500) use completely different breakpoints. A PM2.5 of 120 µg/m³ is ~184 (Unhealthy) in US AQI, but ~300 (Very Poor) in Indian NAQI. | Provide an explicit toggle in the UI: `Indian NAQI (CPCB)` vs `US EPA AQI`. Display both when in India, explaining the calculation difference clearly in the transparency drawer. |
| **Ground Station Sparsity** | Many small cities or rural zones do not have an active physical monitoring station within 30 km. | Automatic fallback to Open-Meteo's 11 km gridded satellite model with an automatic badge: *"Showing regional atmospheric model data (No ground station within 25 km)"*. |
| **Diurnal Smog Inversions** | Winter morning air quality is often 3x worse than afternoon air quality due to nighttime boundary layer temperature inversions, confusing users. | The AI specifically checks if `time < 10:00 AM` and `wind < 5 km/h`, explicitly notifying the user about the morning inversion phenomenon and advising afternoon outdoor activities. |
| **Gemini Output Hallucinations** | An LLM might hallucinate safe PM2.5 limits or invent unmeasured toxins. | Enforce JSON Schema (`responseSchema` via Gemini SDK) requiring specific typed fields (`severityLevel`, `safeOutdoorWindows`, `riskSummary`, `indoorActions`). |
| **Third-Party API Outages** | Live API downtime during evaluation or competition judging. | Built-in offline fallback dataset covering 4 realistic urban archetypes (Severe Smog, Moderate Urban, Coastal Clean, Industrial Peak). |

---

## 9. Realistic Development Sequence (Step-by-Step)

```mermaid
timeline
    title Urban Quality Assistant Development Roadmap
    Phase 1 : Project Scaffolding : Data Aggregation Engine : Open-Meteo & OpenAQ Integration
    Phase 2 : Core Dashboard UI : AQI Gauges & Cards : Recharts Hourly & 7-Day Forecasts
    Phase 3 : Gemini API Integration : Prompt Grounding Engine : Personalized Action Planner
    Phase 4 : Indoor Air Quality Wizard : Purifier Sizing Calculator : Ventilation Planner
    Phase 5 : Data Transparency Page : Local Privacy Controls : Production Polish & Vercel Deploy
```

### Phase 1: Foundation & Data Aggregation Engine
* Initialize Next.js 15 TypeScript project with Tailwind CSS, Lucide icons, and Radix UI primitives.
* Build `/lib/apis/open-meteo.ts` for air quality and weather forecasts.
* Build `/lib/apis/openaq.ts` for ground station discovery.
* Implement `/lib/aqi/calculators.ts` with exact mathematical formulas for both US EPA and Indian NAQI breakpoint algorithms.
* Build the unified `/api/air-quality` route with 15-minute server caching and fallback resilience.

### Phase 2: Core Environmental Dashboard & Visualizations
* Implement the top bar with GPS location trigger and city autocomplete search.
* Design the interactive `AqiSpeedometer` gauge with color-coded health severity intervals.
* Build detailed pollutant cards (PM2.5, PM10, NO2, SO2, CO, O3) showing instantaneous concentrations against WHO safety thresholds.
* Develop the atmospheric strip (temperature, humidity, wind direction arrow, wind speed, surface pressure).
* Implement Recharts components: 24-hour forward forecast timeline and 7-day retrospective trend graphs.

### Phase 3: Gemini-Powered Environmental Intelligence & Action Planner
* Configure Google GenAI SDK on the server (`/api/assistant`).
* Formulate structured system prompts with zero-hallucination grounding.
* Build the `PersonaSelector` (Family/Kids, Asthmatics, Seniors, Athletes, General).
* Create the `PersonalizedActionPlanner`: an hourly timeline recommending safe times for outdoor play, running, or school transit.
* Implement the conversational "Ask Assistant" widget to answer natural questions like: *"Why does the air smell like smoke today?"* or *"Can I open my balcony doors right now?"*

### Phase 4: Indoor Air Quality (IAQ) & Home Defense Wizard
* Build the `VentilationAdvisor`: dynamic window opening schedule based on the lowest diurnal pollution window (typically 1:00 PM - 4:00 PM).
* Develop the `PurifierSizingCalc`: input room dimensions (length, width, ceiling height) and target ACH (Air Changes per Hour) to calculate required CADR (Clean Air Delivery Rate) in m³/h and CFM.
* Create indoor hazard mitigation guides: kitchen cooking ventilation, incense burning, and vacuuming tips during smog episodes.

### Phase 5: Transparency, Privacy, Testing & Vercel Deployment
* Build the `/transparency` view displaying exact equations, API status, and data provenance.
* Build the `/privacy` modal allowing users to clear local cache and download their saved preferences.
* Test responsiveness across mobile, tablet, and desktop viewports.
* Add automated fallbacks for demo reliability.
* Configure Vercel deployment with environment variables and build verification.

---

## 10. Phase Acceptance Criteria

| Phase | Key Deliverables | Measurable Acceptance Criteria |
|---|---|---|
| **Phase 1** | API Services & Calculators | 1. Querying `/api/air-quality?lat=28.61&lon=77.20` returns a normalized JSON response with PM2.5, PM10, AQI, and weather.<br>2. Unit tests verify US AQI and Indian NAQI calculations match official EPA/CPCB tables.<br>3. When simulated offline, the API smoothly returns the cached or fallback demo dataset without a 500 error. |
| **Phase 2** | Dashboard & Visualizations | 1. User can enter "Mumbai", "London", or click "Use Current Location" and see data update in < 1 second.<br>2. AQI gauge renders with appropriate color, label, and numerical needle position.<br>3. 24-hour hourly forecast chart renders cleanly on mobile screen widths without overflowing. |
| **Phase 3** | Gemini AI & Action Planner | 1. Selecting "Asthmatic Child" produces an hour-by-hour schedule that explicitly restricts outdoor activity during high PM2.5 hours.<br>2. Gemini responses cite the exact numerical PM2.5 and wind values from the current state.<br>3. Assistant refuses to make medical diagnoses and includes standard health disclaimers. |
| **Phase 4** | Indoor Wizard | 1. Sizing calculator accurately outputs recommended CADR for a 200 sq ft bedroom at 4 ACH (~250 m³/h).<br>2. Ventilation scheduler identifies the day's lowest pollution window and clearly marks "Keep Windows Closed" during morning/night hours. |
| **Phase 5** | Privacy & Production Ready | 1. Zero personal data logged in server logs or databases.<br>2. Lighthouse Accessibility and Best Practices scores >= 90.<br>3. Deployed and fully operational on Vercel with HTTPS and mobile responsiveness. |

---

## 11. Beginner-Friendly Explanations of Core Technical Concepts

1. **What is PM2.5 and why does it matter?**
   * *Analogy*: Imagine a single strand of human hair. A PM2.5 particle is about **30 times smaller** than the width of that hair. Because it is microscopic, when you breathe it in, your nose and lungs cannot filter it out; it enters directly into your bloodstream. That is why monitoring it is critical for children and the elderly.
2. **Why do US AQI and Indian NAQI show different numbers for the exact same air?**
   * *Explanation*: Think of it like shoe sizes in the US versus the UK. Both countries measure air pollution, but their scoring formulas differ. India's standard (NAQI) is calibrated for higher regional pollution baselines, while the US EPA standard has tighter thresholds. Our app provides a toggle so you can see both and understand the difference.
3. **What is a "Temperature Inversion" and why are mornings so polluted?**
   * *Analogy*: Usually, warm air near the ground rises up into the sky like smoke from a campfire, carrying pollution away. But on cold winter nights, a layer of cold air gets trapped under a layer of warm air like a giant lid on a cooking pot. Pollution from cars and stoves gets trapped right where people walk and breathe until the afternoon sun breaks the lid.
4. **How does Gemini help without making things up?**
   * *Explanation*: Rather than letting the AI search the open web or guess the weather, we supply Gemini with a locked "briefcase" containing your exact local air numbers (e.g., AQI 240, wind 3 km/h). Gemini's sole job is to translate that briefcase of numbers into plain English advice tailored to your family.

# Urban Quality Assistant (UQA)
> **AI-Powered Urban Environmental Intelligence for Families & Citizens**

Urban Quality Assistant is an AI-powered web platform designed to translate cold atmospheric measurements (PM2.5, PM10, thermal inversions, wind stagnation) into actionable everyday decisions for vulnerable populations—including families with infants, asthmatics, outdoor athletes, and elderly citizens.

---

## 🌟 Core Features

1. **Location-Based Air Quality Monitoring**:
   - One-click GPS geolocation detection.
   - Quick presets for major metropolitan areas (Delhi, Mumbai, Bengaluru, London, New York, Tokyo).
   - Global search by city or pincode.
2. **Dual AQI Scale Engine**:
   - Instant toggle between **Indian National Air Quality Index (NAQI - CPCB)** and **US EPA AQI**.
   - Calculates pollutant sub-indices according to official breakpoint formulas.
3. **Diurnal Inversion & Smog Detection**:
   - Mathematical modeling detecting thermal boundary layer inversions trapping surface PM2.5 during winter nights and mornings.
4. **Interactive 24-Hour Predictive Timeline**:
   - Responsive Recharts area charts displaying day/night cycles, peak pollution hours, and optimal solar mixing windows.
5. **Grounded Gemini AI Assistant**:
   - Cites actual measured concentrations (e.g. `PM2.5: 248 µg/m³`, `Wind: 3.2 km/h`) rather than generating unverified assertions.
   - Built-in medical disclaimers to prevent diagnostic misunderstandings.
6. **Personalized 24-Hour Action Planner**:
   - Hour-by-hour activity schedule tailored to 5 citizen personas:
     - 👶 **Kids & Family**: Playground and school transit timing.
     - 🫁 **Asthma & Lung**: Bronchospasm alert and high-PM2.5 avoidance.
     - 🏃 **Runners & Athletes**: Least-polluted endurance training windows.
     - 👵 **Senior Citizens**: Morning vs. afternoon walk safety.
     - 💼 **General Adult**: Standard commute & window ventilation.
7. **Indoor Air Defense & Purifier Wizard**:
   - Interactive Room Air Purifier **CADR Sizing Calculator** (AHAM AC-1 compliant) converting room dimensions and ACH into required clean air delivery rate (m³/h and CFM).
   - Smart window airing windows and indoor combustion mitigation checklist.
8. **Data Transparency & Local-First Privacy**:
   - Clear provenance badges identifying data origins (**Physical Ground Sensor**, **Atmospheric Model**, or **Demo Snapshot**).
   - Zero cloud database tracking: all personal health vulnerabilities stay strictly in local storage.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Dark Navy & Electric Cyan theme)
- **Charts**: Recharts
- **Icons**: Lucide React
- **AI Intelligence**: Google Gemini API (`@google/generative-ai`)
- **Data Providers**:
  - Open-Meteo Air Quality & Weather API (Global CAMS & ECMWF reanalysis)
  - OpenAQ v3 API (Physical government reference stations)
  - CPCB NAQI standards

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ or 20+ installed.

### 2. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your API keys (optional: app runs in deterministic rule-based demo mode even without API keys):
```ini
GEMINI_API_KEY=your_gemini_api_key_here
OPENAQ_API_KEY=your_openaq_api_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

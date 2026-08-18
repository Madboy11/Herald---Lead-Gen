<div align="center">
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/React-Dark.svg" width="40" />
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/NodeJS-Dark.svg" width="40" />
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/TypeScript.svg" width="40" />
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/TailwindCSS-Dark.svg" width="40" />

  <h1 align="center">Herald AI — Lead Generation Engine</h1>

  <p align="center">
    <strong>A high-performance, dual-source local lead generation application powered by Puppeteer, OpenStreetMap, and Large Language Models.</strong>
  </p>

  <p align="center">
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#installation">Installation</a> •
    <a href="#usage">Usage</a>
  </p>
</div>

---

## ⚡ Introduction

**Herald AI** is a state-of-the-art lead generation tool designed for sales teams, marketers, and researchers. By inputting a simple set of geographical coordinates, Herald scans the area using a proprietary **Dual-Source Engine**—simultaneously crawling Google Maps and OpenStreetMap—to instantly aggregate hundreds of high-quality local leads. 

It doesn't just stop at scraping; Herald automatically categorizes every lead into highly granular buckets (e.g., `Clinics`, `Arcades`, `Car Repair`) and optionally leverages cutting-edge LLMs (Anthropic/OpenAI/Gemini via OpenRouter) to write a customized, 1-sentence business brief for every single prospect.

Finally, with a single click, it exports a meticulously organized `.csv` file ready for Excel, Salesforce, or your cold-calling team.

---

## 🌟 Key Features

- **🚀 Dual-Source Extraction Engine**: Never miss a lead. Herald merges data from two of the world's largest geographic databases:
  - **Google Maps**: Driven by an invisible, auto-scrolling Puppeteer headless browser.
  - **OpenStreetMap (OSM)**: Powered by direct integration with the Overpass API, fetching raw geodata.
- **🎯 Precision Targeting**: Set an exact `Target Count` limit. The engine will intelligently crawl and scroll until your quota is completely fulfilled.
- **🔬 Granular Categorization**: No more generic "Business" labels. The system accurately identifies specific categories like `Hospital`, `Beauty Salon`, `Fast Food`, or `Game Zone`.
- **🧠 AI Business Brief Enrichment**: Toggle the AI Brief Generator to automatically batch-process your leads through an LLM. The AI deduces exactly what each business does, giving your sales reps crucial context before they even pick up the phone.
- **🔄 Auto-Deduplication**: Intelligent set-based deduplication algorithms ensure your final list is completely purged of duplicate entries.
- **📊 1-Click CSV Export**: Downloads your fully enriched dataset into a beautifully formatted CSV spreadsheet instantly.

---

## 🏗️ Architecture

Herald AI is built as a robust **monorepo** utilizing modern web technologies.

### Frontend (`@herald/frontend`)
- **Framework**: React 18 with Vite for lightning-fast HMR.
- **Language**: TypeScript for end-to-end type safety.
- **Styling**: Pure CSS / Tailwind-inspired utility systems with dark mode and glassmorphism UI elements.

### Backend (`@herald/server`)
- **Runtime**: Node.js & Express.
- **Web Scraping**: Puppeteer (headless browser automation).
- **Geodata Pipeline**: Advanced Overpass QL for OpenStreetMap API querying.
- **AI Integration**: Custom LLM batched-pipeline using `@ai-sdk/anthropic` and OpenRouter for maximum model flexibility.

---

## 🚀 Installation & Setup

### Prerequisites
Before you begin, ensure you have the following installed:
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/<YOUR-USERNAME>/herald-lead-gen-ai.git
cd herald-lead-gen-ai
```

### 2. Install Dependencies
Run the install command from the root directory to install dependencies for both the frontend and the backend simultaneously:
```bash
npm install
```

### 3. Configure Environment Variables
You need to configure your AI Provider to enable the AI Brief Generation feature.
In the root directory, create a `.env` file:
```env
# Choose your preferred LLM provider (e.g., openrouter, anthropic, gemini)
LLM_PROVIDER=openrouter

# Insert your API key here
LLM_API_KEY=your_api_key_goes_here
```

### 4. Boot Up the Engines
You will need two terminal windows to run the application locally.

**Terminal 1: Start the Backend Server**
```bash
npm run start --workspace=@herald/server
```
*(The backend will securely initialize on `http://localhost:4177`)*

**Terminal 2: Start the Frontend UI**
```bash
npm run dev --workspace=@herald/frontend
```
*(The frontend will instantly launch on `http://localhost:5173`)*

---

## 🎯 How to Use Herald AI

1. **Access the Dashboard**: Open `http://localhost:5173` in your favorite browser.
2. **Input Coordinates**: Grab the Latitude and Longitude of your target city/neighborhood from Google Maps (e.g., `23.03684, 72.673145`) and paste them into the coordinate fields.
3. **Configure Targets**: 
   - Set your **Target Count** (e.g., 100 leads).
   - Set your **Search Radius** (in meters, e.g., 5000).
4. **AI Toggle**: Flip the **Generate AI Briefs** switch if you want the LLM to write custom descriptions for each business. *(Note: Leave this off for maximum speed when scraping massive lists).*
5. **Execute**: Click the **Find Leads** button.
6. **Watch the Magic**: The backend will spin up the Puppeteer browser, query Overpass, merge the datasets, and return beautiful UI cards to your screen.
7. **Export**: Click the prominent **Download CSV** button to get your Excel-ready lead list!

---

## 🛠️ Advanced Technical Notes

- **Puppeteer Auto-Scrolling**: The Google Maps scraper includes intelligent infinite-scroll bypass algorithms. It hooks into the DOM and programmatically forces the Google Maps feed to continuously load data until it hits the target threshold.
- **Overpass Load Balancing**: To avoid triggering `406 Not Acceptable` or `504 Gateway Timeout` errors on OpenStreetMap's public servers, the Overpass query is surgically constructed with `[timeout:25]` and specifically targets only highly relevant OSM nodes (`amenity`, `shop`, `leisure`, `tourism`, `craft`).
- **AI Token Management**: If `generateBriefs` is enabled, the backend chunks the LLM payload to avoid hitting context window limits, returning a structured JSON array of descriptions mapped seamlessly to the original leads.

<div align="center">
  <br />
  <br />
  <p><i>Engineered for maximum lead velocity.</i></p>
</div>

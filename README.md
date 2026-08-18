# Herald AI Lead Generation Tool

Herald is a powerful, dual-source local lead generation application built to instantly find and organize hundreds of local businesses (shops, restaurants, clinics, arcades, and more) into an Excel-ready CSV file. It automatically extracts business categories and leverages AI to generate customized one-sentence briefs for every lead.

## Features

- **Dual-Source Extraction**: Scrapes data simultaneously from **Google Maps** (via an invisible Puppeteer browser) and **OpenStreetMap** (via the Overpass API).
- **Target Count Limitation**: Specify exactly how many leads you want (e.g. 100, 500) and the backend will scroll and scrape until the quota is filled.
- **Granular Categories**: Extracts highly specific business types (e.g. `fast food`, `hairdresser`, `hospital`) rather than just labeling them "Business".
- **AI Business Briefs**: Automatically sends the scraped leads to an LLM (OpenRouter/Anthropic/Gemini/OpenAI) to write a 1-sentence description of what the business does.
- **One-Click CSV Export**: Download the leads, their contact info, website status, and AI brief directly into a CSV ready for your sales and cold-calling teams.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, CSS (No Tailwind)
- **Backend**: Node.js, Express, TypeScript
- **Scraping**: Puppeteer (Google Maps), Overpass API (OpenStreetMap)
- **AI Integration**: Anthropic SDK / OpenRouter API

## How it Works

1. **The Request**: The user enters coordinates (Latitude, Longitude), a target lead count, and an optional search radius on the frontend.
2. **Parallel Scraping**:
   - The backend launches a headless Chrome browser to navigate Google Maps, automatically scrolling the results panel and extracting HTML text to parse out the Business Name, Address, Phone, Website, and exact Category.
   - Simultaneously, it queries the Overpass API for all nodes tagged as `amenity`, `shop`, `leisure`, `tourism`, and `craft` in the area.
3. **Deduplication**: Both lists are merged into one mega-list, and identical business names are purged to avoid double-calling.
4. **AI Enrichment**: The entire list is batched and sent to the LLM. The AI analyzes the business name and category to generate a short brief.
5. **Delivery**: The enriched JSON array is sent back to the React frontend, displayed on sleek UI cards, and formatted into a downloadable `.csv` file.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory (or use the built-in configuration UI) and add your AI API key:
```env
LLM_PROVIDER=openrouter  # or anthropic, gemini, openai
LLM_API_KEY=your_api_key_here
```

### 3. Start the Servers
Start the backend server:
```bash
npm run start --workspace=@herald/server
```

Start the frontend development server:
```bash
npm run dev --workspace=@herald/frontend
```

## Usage
1. Open `http://localhost:5173` in your browser.
2. Ensure you have an API key configured.
3. Paste your target coordinates (e.g. `40.7128, -74.0060`).
4. Set your target lead limit and toggle the AI brief generator.
5. Hit **Find Leads** and wait for the extraction to finish.
6. Click **Download CSV** to export the leads for your sales team!

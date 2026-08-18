# Herald AI

<p align="center">
  <a href="https://github.com/your-username/herald-lead-gen-ai">
    <!-- Replace this URL with your project's logo or banner -->
    <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/React-Dark.svg" width="200" alt="Herald AI Logo">
  </a>
</p>

## Dual-source local lead generation engine

**Herald AI is a powerful, cross-platform tool to instantly generate highly specific local leads from a unified interface.** It provides a robust backend that simultaneously extracts data from two of the world's largest geographic databases, allowing your sales and marketing teams to focus on outreach without having to manually scrape leads. Lists can be enriched with AI business briefs and exported with one click to Excel-ready CSV files.

## Deep granular categorization and AI-enrichment

Herald doesn't just stop at scraping generic labels. By deeply integrating with the Overpass API, Herald accurately categorizes every single lead down to its precise specific tag (e.g., `Clinics`, `Game Zone`, `Fast Food`, `Car Repair`).

Once the leads are extracted, the system leverages Large Language Models to automatically write a customized, one-sentence description of what each business does, giving your team immediate context before they even pick up the phone.

![Screenshot of the Herald AI Lead Dashboard](packages/frontend/src/assets/hero.png)

## Getting the application

### Cloning the source

The full source code for the Herald engine can be cloned directly from GitHub.

```bash
git clone https://github.com/your-username/herald-lead-gen-ai.git
cd herald-lead-gen-ai
```

### Installation and building

Herald is built as a robust monorepo utilizing Node.js and React. To get started, you must install the dependencies for both the frontend and backend engines simultaneously.

```bash
npm install
```

To configure the AI enrichment pipeline, create a `.env` file in the root directory:
```env
LLM_PROVIDER=openrouter
LLM_API_KEY=your_api_key_goes_here
```

To boot up the engine, run the backend and frontend in separate terminals:
```bash
npm run start --workspace=@herald/server
npm run dev --workspace=@herald/frontend
```

## Architecture and technical details

Herald is not just a simple scraper; it utilizes a proprietary **Dual-Source Engine**:

1. **Google Maps Extraction**: Driven by an invisible Puppeteer headless browser. The engine includes an intelligent auto-scroll algorithm that bypasses typical DOM-loading limitations by programmatically forcing the map results panel to load dozens of elements.
2. **OpenStreetMap Integration**: Powered by advanced Overpass QL, directly communicating with OpenStreetMap. The engine utilizes load balancing techniques (such as strict timeouts and precise node targeting) to prevent `406 Not Acceptable` crashes on dense city queries.
3. **Deduplication Engine**: Merges the two geographic datasets and runs a strict set-based deduplication pass to ensure sales reps are never given duplicate leads to call.

## Community and contributing

Herald is an ever-growing lead generation engine. If you wish to contribute to the parsing logic or the LLM prompt pipeline, feel free to submit a pull request or open an issue on our GitHub repository. 

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)

export interface BusinessData {
  place_id: string;
  name: string;
  category?: string;
  address?: string;
  phone?: string;
  hours?: string[];
  photoUrls?: string[];
}

export interface GeneratedCopy {
  headline: string;
  about: string;
  services: string[];
  ctaText: string;
}

export interface SiteDraft {
  businessData: BusinessData;
  copy: GeneratedCopy;
  brandTokens: {
    primaryColor: string;
    fontFamily: string;
  };
}

export function renderTemplate(draft: SiteDraft): string {
  // A minimal token-driven template as per DESIGN.md
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${draft.businessData.name} | Preview</title>
  <style>
    :root {
      --primary: ${draft.brandTokens.primaryColor};
      --font: ${draft.brandTokens.fontFamily};
    }
    body { font-family: var(--font), sans-serif; margin: 0; padding: 0; }
    header { background: var(--primary); color: white; padding: 2rem; text-align: center; }
    main { padding: 2rem; max-width: 800px; margin: auto; }
    ul { list-style-type: none; padding: 0; }
    li { padding: 0.5rem 0; }
    button { background: var(--primary); color: white; border: none; padding: 1rem 2rem; font-size: 1.1rem; cursor: pointer; }
  </style>
</head>
<body>
  <header>
    <h1>${draft.copy.headline}</h1>
  </header>
  <main>
    <h2>About ${draft.businessData.name}</h2>
    <p>${draft.copy.about}</p>
    
    <h3>Our Services</h3>
    <ul>
      ${draft.copy.services.map(s => `<li>✓ ${s}</li>`).join('')}
    </ul>
    
    <div style="margin-top: 2rem; text-align: center;">
      <button>${draft.copy.ctaText}</button>
    </div>
  </main>
</body>
</html>
  `;
}

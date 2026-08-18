import puppeteer from 'puppeteer';

export interface ScrapedBusiness {
  place_id: string;
  name: string;
  address: string;
  phone?: string;
  website?: string;
  type?: string;
}

export async function scrapeGoogleMaps(type: string, lat: number, lng: number): Promise<ScrapedBusiness[]> {
  console.log(`Starting Google Maps scraper for "${type}" near ${lat}, ${lng}...`);
  
  // Launch browser
  const browser = await puppeteer.launch({ 
    headless: true, 
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] 
  });
  
  try {
    const page = await browser.newPage();
    
    // Disguise as a normal browser
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1280, height: 800 });
    
    const query = `${type} near ${lat},${lng}`;
    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(query)}/`;
    
    console.log(`Navigating to ${searchUrl}`);
    await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Attempt to dismiss Google Consent popup if it appears
    try {
      const consentButton = await page.$('button[aria-label="Accept all"], button[aria-label="Reject all"]');
      if (consentButton) {
        console.log('Dismissing consent dialog...');
        await consentButton.click();
        await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 5000 }).catch(() => {});
      }
    } catch (e) {}
    
    // Wait for the results panel to load
    await page.waitForSelector('a[href*="/maps/place/"]', { timeout: 10000 }).catch(() => {
      console.log('Timeout waiting for place links. Might be an empty result or different DOM.');
    });
    
    // Scroll down to load more results
    console.log('Scrolling to load more leads...');
    let previousCount = 0;
    let scrollAttempts = 0;
    
    while (scrollAttempts < 5) { // Try up to 5 times without new items
      const currentCount = await page.evaluate(() => {
        // Try scrolling the standard feed container
        const feed = document.querySelector('[role="feed"]') || document.querySelector('.m6QErb[aria-label]');
        if (feed) {
          feed.scrollTop = feed.scrollHeight;
        }
        
        // Also scroll the last loaded element into view as a fallback
        const elements = document.querySelectorAll('a[href*="/maps/place/"]');
        if (elements.length > 0) {
          elements[elements.length - 1].scrollIntoView();
        }
        
        return elements.length;
      });
      
      if (currentCount === previousCount) {
        scrollAttempts++;
      } else {
        scrollAttempts = 0;
        previousCount = currentCount;
      }
      
      // Wait for network requests to finish loading new items
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // If we have loaded a good amount, we can stop scrolling early to save time
      if (currentCount >= 80) break;
    }
    
    // Extract data from the DOM
    const results = await page.evaluate(() => {
      const items: ScrapedBusiness[] = [];
      const processedNames = new Set<string>();
      
      // All place links
      const elements = document.querySelectorAll('a[href*="/maps/place/"]');
      
      // Process all loaded elements up to 100
      for (let i = 0; i < Math.min(elements.length, 100); i++) {
        const el = elements[i];
        
        // Find the main container card for this result
        // usually the parent element that contains all the text
        const parent = el.closest('[role="article"]') || el.parentElement?.parentElement?.parentElement;
        if (!parent) continue;
        
        // Get all text content
        const textContent = (parent as HTMLElement).innerText || '';
        const lines = textContent.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        
        if (lines.length < 2) continue;
        
        const name = lines[0];
        
        // Skip duplicates
        if (processedNames.has(name)) continue;
        processedNames.add(name);
        
        let address = 'Address unknown';
        let phone = '';
        let hasWebsite = false;
        let type = 'Business';
        
        for (const line of lines) {
          // Check for website button
          if (line.toLowerCase().includes('website') || line.endsWith('.com') || line.endsWith('.in') || line.endsWith('.org')) {
            hasWebsite = true;
          } 
          // Basic phone number detection
          else if (line.match(/[\d\s\-\+]{10,}/) && !line.includes('Open')) {
            phone = line;
          } 
          // Address heuristic (usually the line after the rating/category)
          else if (line !== name && !line.includes('★') && !line.includes('(') && !line.includes('Open') && !line.includes('Closed') && !line.includes('Directions')) {
            if (address === 'Address unknown' && line.length > 5) {
              // The line often looks like "Hospital ·  · 123 Main St"
              const parts = line.split('·').map(p => p.trim());
              if (parts.length > 1) {
                type = parts[0]; // First part is usually the category
                address = parts.slice(-1)[0]; // Last part is usually the address
              } else {
                address = line;
              }
            }
          }
        }
        
        items.push({
          place_id: name.replace(/\s+/g, '-').toLowerCase() + '-' + Math.floor(Math.random() * 10000),
          name,
          address,
          phone: phone || undefined,
          website: hasWebsite ? 'yes' : undefined,
          type
        });
      }
      
      return items;
    });
    
    console.log(`Scraped ${results.length} total businesses from Google Maps.`);
    
    // Return all businesses for the lead list
    return results;
    
  } finally {
    await browser.close();
  }
}

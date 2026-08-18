const overpassQuery = `[out:json];node(around:10000, 23.027056, 72.590417)["amenity"="hospital"];out tags;`;

fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  body: 'data=' + encodeURIComponent(overpassQuery),
  headers: { 
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'application/json, */*'
  }
}).then(r => {
  console.log(r.status, r.statusText);
  return r.text();
}).then(console.log);

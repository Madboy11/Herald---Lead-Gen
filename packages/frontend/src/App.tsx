import { useState } from 'react';
import { Search, MapPin, Loader2, Globe, Phone, ExternalLink } from 'lucide-react';
import './index.css';

interface Business {
  place_id: string;
  name: string;
  address: string;
  phone?: string;
  website?: string;
  type?: string;
  brief?: string;
}



function App() {
  const [coordinates, setCoordinates] = useState('40.7128, -74.0060');
  const [radius, setRadius] = useState('5000');
  const [targetCount, setTargetCount] = useState('100');
  const [generateBriefs, setGenerateBriefs] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [error, setError] = useState('');



  const API_BASE = 'http://127.0.0.1:4177';

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setBusinesses([]);

    try {
      const res = await fetch(`${API_BASE}/discover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: parseFloat(coordinates.split(',')[0].trim()),
          lng: parseFloat(coordinates.split(',')[1].trim()),
          radius: parseInt(radius),
          targetCount: parseInt(targetCount),
          generateBriefs
        })
      });

      if (!res.ok) throw new Error('Failed to discover businesses');
      const data = await res.json();
      setBusinesses(data.candidates || []);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (businesses.length === 0) return;
    
    // CSV Header
    const headers = ['Name', 'Type', 'Address', 'Phone', 'Has Website', 'AI Brief'];
    
    // CSV Rows
    const rows = businesses.map(biz => [
      `"${biz.name.replace(/"/g, '""')}"`,
      `"${(biz.type || 'Business').replace(/"/g, '""')}"`,
      `"${biz.address.replace(/"/g, '""')}"`,
      `"${(biz.phone || '').replace(/"/g, '""')}"`,
      `"${biz.website || 'no'}"`,
      `"${(biz.brief || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    // Create Blob and Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">Herald</h1>
        <p className="app-subtitle">Discover local business leads and export them to CSV.</p>
      </header>

      <div className="glass-panel" style={{ marginBottom: '3rem' }}>
        <form onSubmit={handleDiscover}>
          <div className="grid grid-cols-2">
            <div className="input-group">
              <label className="input-label">Coordinates (Lat, Lng)</label>
              <input 
                type="text" 
                className="input-field" 
                value={coordinates} 
                onChange={(e) => setCoordinates(e.target.value)} 
                placeholder="e.g. 40.7128, -74.0060"
                required 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Radius (meters)</label>
              <input 
                type="number" 
                className="input-field" 
                value={radius} 
                onChange={(e) => setRadius(e.target.value)} 
                required 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Target Count (Leads)</label>
              <input 
                type="number" 
                className="input-field" 
                value={targetCount} 
                onChange={(e) => setTargetCount(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="checkbox" 
              id="aiBriefToggle"
              checked={generateBriefs}
              onChange={(e) => setGenerateBriefs(e.target.checked)}
              style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary)' }}
            />
            <label htmlFor="aiBriefToggle" style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Generate AI Business Briefs (Disable for faster loading)
            </label>
          </div>
          
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1.5rem' }}>
            {loading ? <Loader2 className="spinner" size={20} /> : <Search size={20} />}
            {loading ? 'Searching...' : 'Find Leads'}
          </button>
        </form>
      </div>

      {error && (
        <div className="glass-panel" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', marginBottom: '2rem' }}>
          <p style={{ color: '#fca5a5' }}>{error}</p>
        </div>
      )}



      {businesses.length > 0 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2>Found {businesses.length} Leads</h2>
            <button className="btn-primary" onClick={downloadCSV} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
              Download CSV
            </button>
          </div>
          <div className="grid grid-cols-2">
            {businesses.map((biz) => (
              <div key={biz.place_id} className="business-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 className="business-title" style={{ margin: 0 }}>{biz.name}</h3>
                  {biz.type && (
                    <span style={{ fontSize: '0.75rem', backgroundColor: 'var(--bg-tertiary)', padding: '0.2rem 0.5rem', borderRadius: '1rem', textTransform: 'capitalize' }}>
                      {biz.type}
                    </span>
                  )}
                </div>
                
                {biz.brief && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0.5rem 0', borderLeft: '2px solid var(--primary)', paddingLeft: '0.5rem' }}>
                    {biz.brief}
                  </p>
                )}

                <div className="business-address" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.25rem', marginTop: 'auto' }}>
                  <MapPin size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{biz.address}</span>
                </div>
                {biz.phone && (
                  <div className="business-address" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}>
                    <Phone size={16} />
                    <span>{biz.phone}</span>
                  </div>
                )}
                {biz.website === 'yes' && (
                  <div className="business-address" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem', color: '#60a5fa' }}>
                    <Globe size={16} />
                    <span>Has Website</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

import { useState, useEffect } from 'react';

function ImageDiagnostic({ imageUrl, propertyId }) {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!imageUrl) {
      setStatus('no-url');
      return;
    }

    const img = new Image();
    
    img.onload = () => {
      setStatus('loaded');
      console.log(` ${imageUrl}`);
    };
    
    img.onerror = (e) => {
      setStatus('error');
      setError(`Failed to load: ${imageUrl}`);
      console.error(`❌ Image failed: ${imageUrl}`);
      
      // Try to fetch with HEAD request to see what error we get
      fetch(imageUrl, { method: 'HEAD' })
        .then(res => {
          console.error(`HTTP Status: ${res.status} ${res.statusText}`);
          if (res.status === 404) {
            setError(`404 Not Found: ${imageUrl}`);
          } else if (res.status === 403) {
            setError(`403 Forbidden: ${imageUrl}`);
          } else {
            setError(`HTTP ${res.status}: ${imageUrl}`);
          }
        })
        .catch(err => {
          console.error('Fetch error:', err);
          setError(`Network error: ${err.message}`);
        });
    };
    
    img.src = imageUrl;
  }, [imageUrl]);

  if (status === 'checking') {
    return <span style={{ color: '#999' }}>Checking...</span>;
  }
  
  if (status === 'loaded') {
    return <span style={{ color: 'green' }}>✅ Loaded</span>;
  }
  
  if (status === 'no-url') {
    return <span style={{ color: 'orange' }}>⚠️ No URL</span>;
  }
  
  return (
    <div style={{ color: 'red', fontSize: '11px' }}>
      ❌ {error || 'Failed'}
    </div>
  );
}

export default ImageDiagnostic;

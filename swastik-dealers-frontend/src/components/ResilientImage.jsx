import { useState, useCallback } from 'react';

const PLACEHOLDER_SVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not available%3C/text%3E%3C/svg%3E';

/**
 * Renders an img that tries multiple URLs in order on error, then shows a placeholder.
 * urls: string | string[] - single URL or array of fallback URLs to try
 */
function ResilientImage({ urls, alt = '', className, loading = 'lazy', ...props }) {
  const urlList = Array.isArray(urls) ? urls.filter(Boolean) : urls ? [urls] : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const currentUrl = urlList[currentIndex];

  const handleError = useCallback(() => {
    if (currentIndex + 1 < urlList.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      setFailed(true);
    }
  }, [currentIndex, urlList.length]);

  // Minimal fallback if placeholder SVG ever fails (e.g. CSP)
  const handlePlaceholderError = useCallback((e) => {
    e.target.onerror = null;
    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23eee" width="400" height="300"/%3E%3C/svg%3E';
  }, []);

  if (urlList.length === 0 || failed) {
    return (
      <img
        src={PLACEHOLDER_SVG}
        alt={alt}
        className={className}
        loading={loading}
        onError={handlePlaceholderError}
        {...props}
      />
    );
  }

  return (
    <img
      src={currentUrl}
      alt={alt}
      className={className}
      loading={loading}
      onError={handleError}
      {...props}
    />
  );
}

export default ResilientImage;
export { PLACEHOLDER_SVG };

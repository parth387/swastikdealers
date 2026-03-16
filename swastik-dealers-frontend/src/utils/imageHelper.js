/**
 * Build a single image URL from path with optional alias application
 */
function buildImageUrl(imagePath, options = { applyAliases: true }) {
  if (!imagePath || typeof imagePath !== 'string') return null;
  const trimmed = imagePath.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  let path = trimmed;
  if (!path.startsWith('/')) {
    path = '/' + path.replace(/^\/+/, '');
  }
  let cleanPath = path.replace(/\/+/g, '/');
  const segments = cleanPath.split('/').filter(Boolean);

  if (options.applyAliases) {
    const stateFolderAliases = { Gujarat: 'Gujrat' };
    const cityFolderAliases = {
      Bangalore: 'Banglore',
      Bengaluru: 'Banglore',
      Jaipur: 'jaipur',
    };
    if (segments.length > 0 && stateFolderAliases[segments[0]]) {
      segments[0] = stateFolderAliases[segments[0]];
    }
    if (segments.length > 1 && cityFolderAliases[segments[1]]) {
      segments[1] = cityFolderAliases[segments[1]];
    }
  }

  const encodedSegments = segments.map((segment) => {
    if (!segment) return segment;
    if (segment.includes(' ') || segment.includes('%') || segment.includes('&')) {
      return encodeURIComponent(segment);
    }
    return segment;
  });
  const joined = '/' + encodedSegments.join('/');

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin + joined;
  }
  return joined;
}

/**
 * Return alternate filename variants (e.g. sg-highway <-> s.g-highway in filename)
 */
function getFilenameFallbackUrls(primaryUrl) {
  if (!primaryUrl || typeof primaryUrl !== 'string') return [];
  const fallbacks = [];
  try {
    const origin = typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
    const path = primaryUrl.replace(origin, '');
    const lastSlash = path.lastIndexOf('/');
    if (lastSlash === -1) return [];
    const dir = path.slice(0, lastSlash + 1);
    const filename = path.slice(lastSlash + 1);
    if (filename.includes('sg-highway') && !filename.includes('s.g-highway')) {
      fallbacks.push(origin + dir + filename.replace(/sg-highway/g, 's.g-highway'));
    }
    if (filename.includes('s.g-highway')) {
      fallbacks.push(origin + dir + filename.replace(/s\.g-highway/g, 'sg-highway'));
    }
  } catch (_) {}
  return fallbacks;
}

/**
 * Get a single image URL (with aliases). Use this when you only need one URL.
 */
export function getImageUrl(imagePath) {
  return buildImageUrl(imagePath, { applyAliases: true });
}

/**
 * Get an array of URLs to try in order so that at least one should load.
 * 1) Primary with folder aliases (Gujarat->Gujrat, Bangalore->Banglore)
 * 2) Filename variants (sg-highway <-> s.g-highway)
 * 3) Raw path without aliases (in case folder names match backend)
 */
export function getImageUrlFallbacks(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return [];
  const trimmed = imagePath.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return [trimmed];
  }

  const primary = buildImageUrl(trimmed, { applyAliases: true });
  const urls = [primary];
  const filenameFallbacks = getFilenameFallbackUrls(primary);
  filenameFallbacks.forEach((u) => {
    if (u && !urls.includes(u)) urls.push(u);
  });
  const raw = buildImageUrl(trimmed, { applyAliases: false });
  if (raw && raw !== primary && !urls.includes(raw)) {
    urls.push(raw);
  }
  const rawFilenameFallbacks = getFilenameFallbackUrls(raw);
  rawFilenameFallbacks.forEach((u) => {
    if (u && !urls.includes(u)) urls.push(u);
  });
  // Try lowercase city (e.g. Jaipur -> jaipur) for case-sensitive folders
  try {
    let path = trimmed.startsWith('/') ? trimmed : '/' + trimmed;
    const segments = path.replace(/\/+/g, '/').split('/').filter(Boolean);
    if (segments.length >= 2) {
      const lowerCity = segments[1].toLowerCase();
      if (lowerCity !== segments[1]) {
        segments[1] = lowerCity;
        const pathWithLowerCity = '/' + segments.join('/');
        const lowerCityUrl = buildImageUrl(pathWithLowerCity, { applyAliases: true });
        if (lowerCityUrl && !urls.includes(lowerCityUrl)) urls.push(lowerCityUrl);
      }
    }
  } catch (_) {}
  return urls;
}

export async function checkImageExists(imageUrl) {
  if (!imageUrl) return false;
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    return false;
  }
}

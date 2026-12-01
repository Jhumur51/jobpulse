const app = require('../backend/src/app');

module.exports = (req, res) => {
  // Reconstruct original /api/... path when Vercel rewrites /api/(.*) -> /api?__path=$1
  try {
    const urlObj = new URL(req.url, 'http://localhost');
    const rewrittenPath = urlObj.searchParams.get('__path');

    if (rewrittenPath !== null) {
      urlObj.searchParams.delete('__path');
      const cleanPath = rewrittenPath.replace(/^\/+/, '');
      const remainingQuery = urlObj.searchParams.toString();
      req.url = `/api${cleanPath ? `/${cleanPath}` : ''}${remainingQuery ? `?${remainingQuery}` : ''}`;
    } else if (urlObj.pathname === '/' || urlObj.pathname === '/api/index') {
      const remainingQuery = urlObj.searchParams.toString();
      req.url = `/api${remainingQuery ? `?${remainingQuery}` : ''}`;
    }
  } catch (err) {
    // Keep original req.url on parse fallback
  }

  return app(req, res);
};

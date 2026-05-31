/**
 * Request Logger Middleware
 * Logs method, path, status, and response time for every request
 */

const requestLogger = (req, res, next) => {
  const start = Date.now();
  const { method, originalUrl } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const color = status >= 500 ? '\x1b[31m'   // red
                : status >= 400 ? '\x1b[33m'   // yellow
                : status >= 200 ? '\x1b[32m'   // green
                : '\x1b[36m';                  // cyan
    const reset = '\x1b[0m';
    console.log(`${color}${method}${reset} ${originalUrl} → ${color}${status}${reset} (${duration}ms)`);
  });

  next();
};

module.exports = { requestLogger };

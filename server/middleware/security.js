const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again later.' }
});

const bodySizeLimiter = (req, res, next) => {
  if (req.headers['content-length'] && req.headers['content-length'] > 1048576) {
    return res.status(413).json({ error: 'Payload too large, maximum 1MB.' });
  }
  next();
};

const secretSanitizer = (req, res, next) => {
  const sensitivePatterns = [/secret/i, /token/i, /key/i, /password/i];
  const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    const result = Array.isArray(obj) ? [] : {};
    for (const [key, value] of Object.entries(obj)) {
      if (sensitivePatterns.some(p => p.test(key))) {
        result[key] = '***REDACTED***';
      } else if (value && typeof value === 'object') {
        result[key] = sanitizeObject(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  };

  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
};

module.exports = function mountSecurity(app) {
  const isDev = process.env.NODE_ENV !== 'production';

  app.use(helmet({
    contentSecurityPolicy: isDev ? false : {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'", 'ws:', 'wss:', 'https:'],
        mediaSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  }));

  app.use('/api', apiLimiter);
  app.use(bodySizeLimiter);
  app.use(secretSanitizer);

  app.use((req, res, next) => {
    if (req.path.startsWith('/api') && req.secret) {
      return res.status(403).json({ error: 'Secret data detected in request.' });
    }
    next();
  });
};
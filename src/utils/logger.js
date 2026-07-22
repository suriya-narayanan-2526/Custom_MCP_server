/**
 * Simple logger utility for the MCP server.
 * Ensures we don't log sensitive information.
 */

const censorSensitiveData = (data) => {
  if (typeof data !== 'object' || data === null) return data;
  
  const censored = { ...data };
  const sensitiveKeys = ['password', 'token', 'jwt', 'authorization'];
  
  for (const key of Object.keys(censored)) {
    if (sensitiveKeys.includes(key.toLowerCase())) {
      censored[key] = '[REDACTED]';
    } else if (typeof censored[key] === 'object') {
      censored[key] = censorSensitiveData(censored[key]);
    }
  }
  
  return censored;
};

export const logger = {
  info: (message, meta = {}) => {
    console.error(JSON.stringify({
      level: 'INFO',
      timestamp: new Date().toISOString(),
      message,
      meta: censorSensitiveData(meta)
    }));
  },
  error: (message, meta = {}) => {
    console.error(JSON.stringify({
      level: 'ERROR',
      timestamp: new Date().toISOString(),
      message,
      meta: censorSensitiveData(meta)
    }));
  }
};

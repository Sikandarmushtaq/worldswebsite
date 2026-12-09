import { loadEnvFile } from 'node:process';

try {
  loadEnvFile();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const apiPrefix = process.env.REACT_APP_RELAYDESK_API_PREFIX?.trim().replace(/\/+$/, '');
const healthPath = process.env.REACT_APP_RELAYDESK_HEALTH_PATH?.trim();
const apiTarget = process.env.RELAYDESK_API_TARGET?.trim();

if (!apiPrefix || !healthPath || !apiTarget) {
  throw new Error('Configure the RelayDesk API prefix, health path, and RELAYDESK_API_TARGET before deploying.');
}

const backend = new URL(apiTarget);
if (
  !['http:', 'https:'].includes(backend.protocol) ||
  backend.username || backend.password || backend.pathname !== '/' || backend.search || backend.hash
) {
  throw new Error('RELAYDESK_API_TARGET must be an HTTP or HTTPS server origin without a path.');
}

const routePath = /^(?:\/[a-zA-Z0-9_-]+)+$/;
if (!routePath.test(apiPrefix) || !routePath.test(healthPath)) {
  throw new Error('The RelayDesk API prefix and health path must be absolute paths with literal segments.');
}

export const config = {
  outputDirectory: 'build',
  rewrites: [
    { source: healthPath, destination: `${backend.origin}${healthPath}` },
    { source: apiPrefix, destination: `${backend.origin}${apiPrefix}` },
    { source: `${apiPrefix}/:path*`, destination: `${backend.origin}${apiPrefix}/:path*` },
    { source: '/(.*)', destination: '/index.html' },
  ],
};

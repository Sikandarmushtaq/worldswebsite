const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  const target = process.env.RELAYDESK_DEV_PROXY_TARGET;
  const prefix = process.env.REACT_APP_RELAYDESK_API_PREFIX;
  const healthPath = process.env.REACT_APP_RELAYDESK_HEALTH_PATH;
  if (!target || !prefix || !healthPath) return;
  app.use(
    createProxyMiddleware(
      (path) =>
        path === healthPath || path === prefix || path.startsWith(prefix + "/"),
      { target, changeOrigin: true },
    ),
  );
};

# BitChat RelayDesk frontend

Run `npm ci` and `npm start` from this directory. The frontend listens on the `PORT` in `.env`.

The browser uses same-origin API paths with `REACT_APP_RELAYDESK_API_ORIGIN=/`. Both the local development proxy and Vercel forward the configured API prefix and health path to `RELAYDESK_API_TARGET` from the same `.env` file. Set the target to the RelayDesk server origin without the API prefix. On Vercel, deploy this directory as the project root so it loads `vercel.mjs`. The Vercel configuration also serves the React entry point for direct visits to dashboard routes.

Values prefixed with `REACT_APP_` are included in the browser build. Keep provider secrets and backend feature flags on the server.

## Sign-in and recovery

- `/admin/login` opens admin sign-in. `/login` uses the same RelayDesk authentication service.
- RelayDesk determines account access. The app stores and rotates access and refresh credentials in browser local storage.
- Workspaces use email reset links. Email links may open `/reset-password?token=…`. The reset page removes the token from the address bar before the form is shown. RelayDesk handles superadmin recovery separately.
- Provisioned users change their initial password before entering the workspace. Successful password changes require sign-in again.

Admin and organization-scoped operations follow the authenticated account's permissions. Provider purchasing, number configuration, release, inbound webhooks, and SMS dispatch depend on the capabilities enabled on the RelayDesk server.

Run `npm run build` to create a production build.

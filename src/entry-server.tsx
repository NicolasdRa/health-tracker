import { createHandler, StartServer } from "@solidjs/start/server";

/**
 * Runs before any CSS paint. Reads the persisted theme from localStorage and sets
 * data-theme on <html> so the correct palette is active on the first render pass.
 * Without this, users with light mode saved see a flash of dark before the client
 * hydrates. Kept inline and minimal; try/catch so private-mode localStorage errors
 * don't block the render.
 */
const themeInitScript = `
(function () {
  try {
    var t = localStorage.getItem('ht:theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch (e) {}
})();
`;

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
          <script>{themeInitScript}</script>
          {assets}
        </head>
        <body>
          <div id="app">{children}</div>
          {scripts}
        </body>
      </html>
    )}
  />
));

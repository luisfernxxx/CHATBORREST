import open from 'open';

const baseUrl = process.env.FRONTEND_BASE_URL ?? 'http://localhost:5173';
const paths = ['/cliente', '/manager', '/caja', '/chef', '/mozo'];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  console.log('[Tabs] Waiting for frontend to boot...');
  await wait(3000);

  for (const path of paths) {
    const url = `${baseUrl.replace(/\/$/, '')}${path}`;
    console.log(`[Tabs] Opening ${url}`);
    await open(url, { wait: false }).catch((err) => {
      console.error(`[Tabs] Failed to open ${url}:`, err.message);
    });
    await wait(300);
  }

  console.log('[Tabs] All role views launched.');
})();

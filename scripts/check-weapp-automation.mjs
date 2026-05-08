import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const automator = require('miniprogram-automator');

const wsEndpoint = process.env.WEAPP_WS_ENDPOINT || 'ws://127.0.0.1:9420';

let miniProgram;
let exitCode = 0;

try {
  miniProgram = await automator.connect({ wsEndpoint });
  const page = await miniProgram.currentPage();
  if (!page) {
    throw new Error('当前页面栈为空，无法读取当前页面。');
  }

  let buttonCount = 0;
  try {
    const buttons = await page.$$('button');
    buttonCount = Array.isArray(buttons) ? buttons.length : 0;
  } catch (error) {
    buttonCount = 0;
  }

  const result = {
    connected: true,
    wsEndpoint,
    currentPage: {
      path: page.path,
      query: page.query ?? {},
    },
    buttonCount,
  };

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  exitCode = 1;
  console.error(JSON.stringify({
    connected: false,
    wsEndpoint,
    error: message,
  }, null, 2));
} finally {
  if (miniProgram) {
    try {
      miniProgram.disconnect();
    } catch (error) {
      // Keep the smoke check non-fatal on disconnect cleanup.
    }
  }

  process.exit(exitCode);
}

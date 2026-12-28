import { config } from './config/config.js';
import app from './app.js';

app.listen(config.port, () => {
  const modeLabel = config.demoMode ? 'DEMO MODE' : 'LIVE AIRLABS MODE';
  console.log(`Flight Track India server listening on http://localhost:${config.port} (${modeLabel})`);
});

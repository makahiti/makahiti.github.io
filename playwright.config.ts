import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/browser',
	fullyParallel: true,
	reporter: 'line',
	use: { baseURL: 'http://127.0.0.1:4321', trace: 'retain-on-failure' },
	webServer: process.env.PW_EXTERNAL_SERVER ? undefined : { command: 'node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1', url: 'http://127.0.0.1:4321', reuseExistingServer: false, timeout: 30_000, env: { ASTRO_TELEMETRY_DISABLED: '1' } },
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});

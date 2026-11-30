import { spawn } from 'node:child_process';

const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' };
const preview = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', '127.0.0.1'], { env, stdio: 'inherit' });

const waitForServer = async () => {
	for (let attempt = 0; attempt < 60; attempt += 1) {
		if (preview.exitCode !== null) throw new Error(`Preview exited with code ${preview.exitCode}`);
		try { const response = await fetch('http://127.0.0.1:4321/'); if (response.ok) return; } catch {}
		await new Promise((resolve) => setTimeout(resolve, 250));
	}
	throw new Error('Preview did not become ready');
};

try {
	await waitForServer();
	const tests = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--workers=1'], { env: { ...env, PW_EXTERNAL_SERVER: '1' }, stdio: 'inherit' });
	const code = await new Promise((resolve) => tests.once('exit', resolve));
	if (code !== 0) process.exitCode = typeof code === 'number' ? code : 1;
} finally {
	preview.kill('SIGTERM');
}

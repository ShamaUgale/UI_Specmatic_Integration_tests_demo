/**
 * Specmatic Stub Helper
 *
 * Starts and stops the Specmatic stub server that mocks the backend API
 * using our OpenAPI specification as the single source of truth.
 *
 * This ensures that all frontend tests run against a mock that is
 * ALWAYS compliant with the API contract.
 */
import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPEC_PATH = path.resolve(__dirname, '../../backend/openapi.yaml');
const STUB_PORT = 8090;
const STUB_HOST = 'localhost';

let stubProcess = null;

/**
 * Start the Specmatic stub server.
 * Returns a promise that resolves when the stub is ready.
 */
export function startSpecmaticStub() {
    return new Promise((resolve, reject) => {
        const npxPath = 'npx';

        stubProcess = exec(
            `${npxPath} specmatic stub "${SPEC_PATH}" --host ${STUB_HOST} --port ${STUB_PORT}`,
            { cwd: path.resolve(__dirname, '..') }
        );

        let started = false;

        stubProcess.stdout.on('data', (data) => {
            const output = data.toString();
            console.log('[Specmatic Stub]', output.trim());
            if (!started && (output.includes('Stub server is running') || output.includes('port'))) {
                started = true;
                // Give it a moment to fully initialize
                setTimeout(() => resolve(STUB_PORT), 1000);
            }
        });

        stubProcess.stderr.on('data', (data) => {
            const output = data.toString();
            // Specmatic sometimes logs info to stderr
            console.log('[Specmatic Stub stderr]', output.trim());
            if (!started && (output.includes('Stub server is running') || output.includes('port'))) {
                started = true;
                setTimeout(() => resolve(STUB_PORT), 1000);
            }
        });

        stubProcess.on('error', (err) => {
            console.error('[Specmatic Stub] Failed to start:', err.message);
            reject(err);
        });

        stubProcess.on('exit', (code) => {
            if (!started) {
                reject(new Error(`Specmatic stub exited with code ${code}`));
            }
        });

        // Timeout safety: if stub doesn't start in 30s, resolve anyway
        // (it may have printed the ready message in a different format)
        setTimeout(() => {
            if (!started) {
                started = true;
                console.log('[Specmatic Stub] Timeout waiting for ready signal, proceeding...');
                resolve(STUB_PORT);
            }
        }, 30000);
    });
}

/**
 * Stop the Specmatic stub server.
 */
export function stopSpecmaticStub() {
    return new Promise((resolve) => {
        if (stubProcess) {
            stubProcess.kill();
            stubProcess = null;
        }
        // Small delay to ensure cleanup
        setTimeout(resolve, 500);
    });
}

export const STUB_BASE_URL = `http://${STUB_HOST}:${STUB_PORT}`;

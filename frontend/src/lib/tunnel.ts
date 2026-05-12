
import { spawn, ChildProcess } from 'child_process';
import path from 'path';

// Prevent multiple tunnels during HMR
const globalForTunnel = globalThis as unknown as {
    tunnelProcess: ChildProcess | undefined;
    tunnelUrl: string | undefined;
};

export async function startTunnel(port: number): Promise<string> {
    if (globalForTunnel.tunnelUrl) {
        console.log('Tunnel already open:', globalForTunnel.tunnelUrl);
        return globalForTunnel.tunnelUrl;
    }

    return new Promise((resolve, reject) => {
        console.log('Starting Cloudflare tunnel via npx cloudflared...');

        // Spawn: npx cloudflared tunnel --url http://localhost:PORT
        const child = spawn('npx.cmd', ['cloudflared', 'tunnel', '--url', `http://localhost:${port}`], {
            stdio: ['ignore', 'pipe', 'pipe'],
            shell: true
        });

        let urlFound = false;

        const onData = (data: Buffer) => {
            const str = data.toString();
            console.log('[Cloudflared]:', str);

            // Regex to find: https://<random>.trycloudflare.com
            const match = str.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
            if (match && !urlFound) {
                urlFound = true;
                const url = match[0];
                globalForTunnel.tunnelUrl = url;
                resolve(url);
            }
        };

        child.stdout?.on('data', onData);
        child.stderr?.on('data', onData);

        child.on('error', (err) => {
            console.error('Failed to start cloudflared:', err);
            if (!urlFound) reject(err);
        });

        child.on('exit', (code) => {
            console.log('Cloudflared exited code:', code);
            globalForTunnel.tunnelProcess = undefined;
            globalForTunnel.tunnelUrl = undefined;
        });

        globalForTunnel.tunnelProcess = child;
    });
}

export function closeTunnel() {
    if (globalForTunnel.tunnelProcess) {
        globalForTunnel.tunnelProcess.kill();
        globalForTunnel.tunnelProcess = undefined;
        globalForTunnel.tunnelUrl = undefined;
    }
}

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// Global reference to prevent garbage collection
let mainWindow;
let serverProcess;

const isDev = !app.isPackaged;
const PORT = 3000;
const USER_DATA_PATH = app.getPath('userData');
const SERVER_CONFIG_FILE = path.join(USER_DATA_PATH, 'server-config.json');

// IPC to save server config
ipcMain.handle('set-server-url', async (event, url) => {
    try {
        fs.writeFileSync(SERVER_CONFIG_FILE, JSON.stringify({ url }));
        // Relaunch to apply changes
        app.relaunch();
        app.exit();
        return { success: true };
    } catch (error) {
        console.error('Failed to save server config:', error);
        return { success: false, error: error.message };
    }
});

// IPC to reset server config/mode
ipcMain.handle('reset-server-mode', async () => {
    try {
        if (fs.existsSync(SERVER_CONFIG_FILE)) {
            fs.unlinkSync(SERVER_CONFIG_FILE);
        }
        app.relaunch();
        app.exit();
    } catch (error) {
        console.error('Failed to reset server mode:', error);
    }
});

// Window Control Handlers
ipcMain.on('window-control', (event, action) => {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return;

    switch (action) {
        case 'minimize':
            win.minimize();
            break;
        case 'maximize':
            if (win.isMaximized()) {
                win.unmaximize();
            } else {
                win.maximize();
            }
            break;
        case 'close':
            win.close();
            break;
    }
});

function createWindow() {
    // Determine Start URL
    let startUrl = isDev ? `http://127.0.0.1:${PORT}` : `http://127.0.0.1:${PORT}`;
    let isRemote = false;

    // Check for custom server config
    if (fs.existsSync(SERVER_CONFIG_FILE)) {
        try {
            const config = JSON.parse(fs.readFileSync(SERVER_CONFIG_FILE, 'utf-8'));
            if (config.url) {
                startUrl = config.url;
                isRemote = true;
                console.log('🔗 Connecting to remote server:', startUrl);
            }
        } catch (e) {
            console.error('Failed to read server config, falling back to local.', e);
        }
    }

    // Create the splash window
    const splashWindow = new BrowserWindow({
        width: 500,
        height: 400,
        transparent: false,
        frame: false,
        alwaysOnTop: true,
        resizable: false,
        center: true,
        icon: path.join(__dirname, '../public/app-icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    splashWindow.loadFile(path.join(__dirname, 'splash.html'));

    // Create the main window but keep it hidden
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        title: isRemote ? `Kiasoft Desktop (Rede: ${startUrl})` : 'Kiasoft Desktop',
        icon: path.join(__dirname, '../public/app-icon.png'),
        show: false, // Don't show immediately
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    mainWindow.maximize();

    console.log(`Loading URL: ${startUrl}`);

    // --- STANDARD NETWORK HANDLING ---
    // No interceptors needed manually if Server is updated.
    // Electron will handle standard browsing behavior.

    // --- END COMPATIBILITY LAYER ---


    // Check if server is ready
    const checkServer = () => {
        const http = require('http');

        // Parse URL to handle IPs correctly
        let requestUrl = startUrl;

        // Simple timeout for remote connections
        const req = http.get(requestUrl, { timeout: 2000 }, (res) => {
            if (res.statusCode >= 200 && res.statusCode < 400) {
                // Server is ready!
                mainWindow.loadURL(startUrl).catch(err => {
                    console.error("Failed to load URL in window:", err);
                    // If remote fails to load in window despite HTTP 200 (e.g. SSL error), keep retrying or show error?
                    // For now, we assume if http.get works, electron loadURL works.
                });

                // Wait for page to finish loading content before showing
                mainWindow.once('ready-to-show', () => {
                    try {
                        if (!splashWindow.isDestroyed()) splashWindow.destroy();
                    } catch (e) { }
                    mainWindow.show();
                });
            } else {
                setTimeout(checkServer, 1000);
            }
        });

        req.on('error', (err) => {
            console.log("Waiting for server...", err.message);
            setTimeout(checkServer, 1000);
        });

        req.on('timeout', () => {
            req.destroy();
            console.log("Server check timeout");
            setTimeout(checkServer, 1000);
        });
    };

    checkServer();

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

function startServer() {
    // If we are in "Remote Mode" (server-config exists), we DO NOT start the local server.
    // unless we want to allow hybrid? usually client mode does not run server.
    if (fs.existsSync(SERVER_CONFIG_FILE)) {
        console.log('REMOTE MODE DETECTED: Skipping local server startup.');
        createWindow();
        return;
    }

    if (isDev) {
        console.log('Development mode: Expecting Next.js server to be running separately.');
        createWindow();
        return;
    }

    console.log('Starting production server...');

    // 1. Setup Database in UserData (Read/Write)
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'dev.db');

    // In production, resources are in resources/database/dev.db
    const sourceDbPath = path.join(process.resourcesPath, 'database', 'dev.db');

    try {
        if (!fs.existsSync(dbPath)) {
            console.log('Database not found in UserData, copying from resources...');
            if (fs.existsSync(sourceDbPath)) {
                fs.copyFileSync(sourceDbPath, dbPath);
                console.log('Database initialized successfully.');
            } else {
                console.error('CRITICAL: Source database not found at:', sourceDbPath);
            }
        } else {
            console.log('Using existing database at:', dbPath);
        }
    } catch (err) {
        console.error('Failed to initialize database:', err);
    }

    // 2. Spawn Local Next.js Server
    const checkPort = (port) => {
        return new Promise((resolve) => {
            const net = require('net');
            const client = new net.Socket();
            client.once('connect', () => {
                client.destroy();
                resolve(true); // Port is in use
            });
            client.once('error', () => {
                resolve(false); // Port is free
            });
            client.connect(port, '127.0.0.1');
        });
    };

    const serverPath = path.join(process.resourcesPath, 'standalone', 'server.js');
    const serverCwd = path.join(process.resourcesPath, 'standalone');

    checkPort(PORT).then((isRunning) => {
        if (isRunning) {
            console.log('Server already running on port ' + PORT + '. Connecting...');
            createWindow();
            return;
        }

        if (!fs.existsSync(serverPath)) {
            console.error('CRITICAL: Server script not found at:', serverPath);
        } else {
            console.log('Spawning server from:', serverPath);

            // NODE_EXE is handled by the batch script mostly, but here electron spawns it directly.
            // If bundled node is adjacent to executable, we should use it? 
            // The batch script 'iniciar_servidor.bat' is for auto-start.
            // This electron spawn is for when user opens the EXE directly without background service.
            // We should try to use the bundled node if available.

            // In dist/win-unpacked, Node.exe is at root.
            // process.execPath is '.../Kiasoft.exe'
            const bundledNodePath = path.join(path.dirname(process.execPath), 'node.exe');
            const nodeExecutable = fs.existsSync(bundledNodePath) ? bundledNodePath : 'node';

            const env = {
                ...process.env,
                DATABASE_URL: `file:${dbPath}`,
                PORT: PORT.toString(),
                HOSTNAME: '0.0.0.0', // Expose to network
                NODE_ENV: 'production',
                NEXTAUTH_URL: `http://127.0.0.1:${PORT}`,
                NEXTAUTH_SECRET: 'kiasoft-desktop-secret-key-change-me-in-production',
                ADMIN_SETUP_TOKEN: '123456'
            };

            serverProcess = spawn(nodeExecutable, [serverPath], {
                cwd: serverCwd,
                env: env,
                stdio: 'ignore',
                windowsHide: true
            });

            serverProcess.on('error', (err) => {
                console.error('Failed to start server process:', err);
            });

            serverProcess.on('close', (code) => {
                console.log(`Server process exited with code ${code}`);
            });
        }

        createWindow();
    });
}

app.on('ready', () => {
    startServer();
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
    if (mainWindow === null) createWindow();
});

app.on('will-quit', () => {
    if (serverProcess) {
        serverProcess.kill();
    }
});

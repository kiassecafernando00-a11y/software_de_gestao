// Service Worker - Auto Pre-Cache
const CACHE_NAME = 'attendance-v3';
const DB_NAME = 'AttendanceDB';
const DB_VERSION = 1;
const STORE_NAME = 'pending_registrations';

// URLs to pre-cache during install
const PRECACHE_URLS = [
    '/attendance/scan',
    '/manifest.json',
    '/_next/static/css/',
    '/_next/static/chunks/'
];

// Install event - Pre-cache everything
self.addEventListener('install', (event) => {
    console.log('[SW] Installing v3 with pre-caching...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[SW] Pre-caching attendance page...');
                // Pre-cache the scan page
                return fetch('/attendance/scan?precache=true')
                    .then(response => {
                        return cache.put('/attendance/scan', response);
                    });
            })
            .then(() => self.skipWaiting())
            .catch(err => {
                console.error('[SW] Pre-cache failed:', err);
                return self.skipWaiting();
            })
    );
});

// Activate event
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating v3...');

    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('[SW] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch event - Cache first for scan page, network first for API
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Attendance scan page - CACHE FIRST (works offline!)
    if (url.pathname === '/attendance/scan') {
        event.respondWith(
            caches.match(event.request)
                .then(cachedResponse => {
                    if (cachedResponse) {
                        console.log('[SW] Serving scan page from cache (offline capable)');
                        return cachedResponse;
                    }

                    // Not in cache, fetch and cache
                    return fetch(event.request)
                        .then(response => {
                            const responseClone = response.clone();
                            caches.open(CACHE_NAME).then(cache => {
                                cache.put(event.request, responseClone);
                            });
                            return response;
                        });
                })
        );
        return;
    }

    // Attendance registration API - Network first, save offline on failure
    if (url.pathname === '/api/attendance/register' && event.request.method === 'POST') {
        event.respondWith(handleAttendanceRegistration(event.request));
        return;
    }

    // All other requests - network first
    event.respondWith(
        fetch(event.request)
            .catch(() => caches.match(event.request))
    );
});

// Handle attendance registration
async function handleAttendanceRegistration(request) {
    try {
        const response = await fetch(request.clone());

        if (response.ok) {
            console.log('[SW] Online registration successful');
            return response;
        }

        throw new Error('Server error');

    } catch (error) {
        console.log('[SW] Offline mode - saving locally');

        const data = await request.clone().json();
        await saveOfflineRegistration(data);

        // Try to register sync
        try {
            await self.registration.sync.register('sync-attendance');
        } catch (e) {
            console.log('[SW] Background sync not available');
        }

        return new Response(JSON.stringify({
            success: true,
            offline: true,
            message: 'Salvo localmente. Será sincronizado automaticamente.'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// IndexedDB functions
async function saveOfflineRegistration(data) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        const record = {
            ...data,
            savedAt: new Date().toISOString(),
            synced: false,
            offline: true
        };

        const request = store.add(record);
        request.onsuccess = () => {
            console.log('[SW] Saved offline:', record);
            resolve();
        };
        request.onerror = () => reject(request.error);
    });
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, {
                    keyPath: 'id',
                    autoIncrement: true
                });

                store.createIndex('synced', 'synced', { unique: false });
                store.createIndex('savedAt', 'savedAt', { unique: false });
            }
        };
    });
}

// Background sync
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-attendance') {
        console.log('[SW] Syncing...');
        event.waitUntil(syncPendingRegistrations());
    }
});

async function syncPendingRegistrations() {
    const db = await openDatabase();
    const pending = await getPendingRegistrations(db);

    console.log(`[SW] ${pending.length} pending`);

    let synced = 0;

    for (const record of pending) {
        try {
            const response = await fetch('/api/attendance/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId: record.employeeId,
                    type: record.type,
                    timestamp: record.timestamp,
                    device: 'Mobile (Offline)'
                })
            });

            if (response.ok) {
                await markAsSynced(db, record.id);
                synced++;
            }
        } catch (error) {
            console.error('[SW] Sync failed:', error);
        }
    }

    if (synced > 0) {
        self.registration.showNotification('Registros Sincronizados', {
            body: `${synced} registro(s) sincronizado(s)!`,
            icon: '/icon-192.png'
        });
    }
}

function getPendingRegistrations(db) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_NAME], 'readonly');
        const index = tx.objectStore(STORE_NAME).index('synced');
        const request = index.getAll(false);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function markAsSynced(db, id) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        const getRequest = store.get(id);

        getRequest.onsuccess = () => {
            const record = getRequest.result;
            if (record) {
                record.synced = true;
                record.syncedAt = new Date().toISOString();

                const putRequest = store.put(record);
                putRequest.onsuccess = () => resolve();
                putRequest.onerror = () => reject(putRequest.error);
            } else {
                resolve();
            }
        };

        getRequest.onerror = () => reject(getRequest.error);
    });
}

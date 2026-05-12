/**
 * IndexedDB Manager for Offline Attendance
 * Professional-grade local database management
 */

const DB_NAME = 'AttendanceDB';
const DB_VERSION = 1;
const STORE_NAME = 'pending_registrations';

export class AttendanceDB {
    private db: IDBDatabase | null = null;

    async init(): Promise<void> {
        if (this.db) return;

        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, {
                        keyPath: 'id',
                        autoIncrement: true
                    });

                    store.createIndex('synced', 'synced', { unique: false });
                    store.createIndex('savedAt', 'savedAt', { unique: false });
                    store.createIndex('employeeId', 'employeeId', { unique: false });
                }
            };
        });
    }

    async saveOffline(registration: {
        employeeId: string;
        type: 'CHECK_IN' | 'CHECK_OUT';
        timestamp: string;
        device?: string;
    }): Promise<number> {
        await this.init();

        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            const record = {
                ...registration,
                savedAt: new Date().toISOString(),
                synced: false,
                offline: true
            };

            const request = store.add(record);

            request.onsuccess = () => {
                console.log('✅ Saved offline registration:', request.result);
                resolve(request.result as number);
            };

            request.onerror = () => reject(request.error);
        });
    }

    async getPending(): Promise<any[]> {
        await this.init();

        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('synced');

            // Use IDBKeyRange to get only unsynced (false) records
            const request = index.getAll(IDBKeyRange.only(false));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async markSynced(id: number): Promise<void> {
        await this.init();

        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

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

    async deleteRecord(id: number): Promise<void> {
        await this.init();

        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async count(): Promise<number> {
        await this.init();

        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('synced');

            // Use IDBKeyRange to count only unsynced (false) records
            const request = index.count(IDBKeyRange.only(false));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

}

// Export singleton instance
export const attendanceDB = new AttendanceDB();

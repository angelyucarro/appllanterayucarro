import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'TireManagementDB'
const DB_VERSION = 5

export async function getDB(): Promise<IDBPDatabase> {
    return openDB(DB_NAME, DB_VERSION, {
        upgrade(db, _oldVersion, _newVersion, _transaction) {
            // Store: users (Created in v1/v2)
            if (!db.objectStoreNames.contains('users')) {
                const store = db.createObjectStore('users', { keyPath: 'user_id' })
                store.createIndex('email', 'email', { unique: true })
                store.createIndex('role', 'role', { unique: false })
            }

            // Store: units (New in v3)
            if (!db.objectStoreNames.contains('units')) {
                const store = db.createObjectStore('units', { keyPath: 'unit_id' })
                store.createIndex('economic_number', 'economic_number', { unique: true })
                store.createIndex('status', 'status', { unique: false })
                store.createIndex('company_id', 'company_id', { unique: false })
            }

            // Store: tires (New in v4)
            if (!db.objectStoreNames.contains('tires')) {
                const store = db.createObjectStore('tires', { keyPath: 'tire_id' })
                store.createIndex('serial_number', 'serial_number', { unique: true })
                store.createIndex('brand', 'brand', { unique: false })
                store.createIndex('current_unit_id', 'current_unit_id', { unique: false })
                // Index for search (optional, but good for autocomplete)
            }
        },
    })
}

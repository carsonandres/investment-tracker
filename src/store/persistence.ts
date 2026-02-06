import { openDB } from 'idb'
import type { PersistStorage, StorageValue } from 'zustand/middleware'

const DB_NAME = 'retirement-planner'
const STORE_NAME = 'app-state'
const DB_VERSION = 1

function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    },
  })
}

let writeTimeout: ReturnType<typeof setTimeout> | null = null

export function createIdbStorage<T>(): PersistStorage<T> {
  return {
    getItem: async (name: string): Promise<StorageValue<T> | null> => {
      const db = await getDb()
      const value = await db.get(STORE_NAME, name)
      return value ?? null
    },
    setItem: async (name: string, value: StorageValue<T>): Promise<void> => {
      if (writeTimeout) clearTimeout(writeTimeout)
      writeTimeout = setTimeout(async () => {
        const db = await getDb()
        await db.put(STORE_NAME, value, name)
      }, 500)
    },
    removeItem: async (name: string): Promise<void> => {
      const db = await getDb()
      await db.delete(STORE_NAME, name)
    },
  }
}

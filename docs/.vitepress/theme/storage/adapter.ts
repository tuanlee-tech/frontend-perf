import type { StorageAdapter } from './types'

export class LocalStorageAdapter implements StorageAdapter {
  private isAvailable(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  }

  read(key: string): string | null {
    if (!this.isAvailable()) return null
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  }

  write(key: string, value: string): void {
    if (!this.isAvailable()) return
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Ignore quota / privacy mode errors safely
    }
  }

  remove(key: string): void {
    if (!this.isAvailable()) return
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Ignore storage removal errors safely
    }
  }
}

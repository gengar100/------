import { readStorage, writeStorage } from '@/utils/storage'

const SAHARA_THEME_STORAGE_KEY = 'sahara-theme-mode'

const listeners = new Set()

function normalizeThemeMode(value) {
  return value === 'dark' ? 'dark' : 'light'
}

export function getSaharaThemeMode() {
  return normalizeThemeMode(readStorage(SAHARA_THEME_STORAGE_KEY, 'light'))
}

export function isSaharaDarkTheme() {
  return getSaharaThemeMode() === 'dark'
}

export function setSaharaThemeMode(mode) {
  const nextMode = normalizeThemeMode(mode)
  writeStorage(SAHARA_THEME_STORAGE_KEY, nextMode)
  listeners.forEach((listener) => {
    try {
      listener(nextMode)
    } catch (error) {
      console.warn('[sahara-theme] listener failed', error)
    }
  })
  return nextMode
}

export function toggleSaharaThemeMode() {
  return setSaharaThemeMode(isSaharaDarkTheme() ? 'light' : 'dark')
}

export function subscribeSaharaTheme(listener) {
  if (typeof listener !== 'function') {
    return () => {}
  }

  listeners.add(listener)
  listener(getSaharaThemeMode())

  return () => {
    listeners.delete(listener)
  }
}

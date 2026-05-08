export function readStorage(key, fallbackValue) {
  const value = uni.getStorageSync(key)
  return value === '' || value === undefined ? fallbackValue : value
}

export function writeStorage(key, value) {
  uni.setStorageSync(key, value)
  return value
}

export function removeStorage(key) {
  uni.removeStorageSync(key)
}

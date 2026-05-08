import { STORAGE_KEYS } from '@/constants/storage'
import { readStorage, removeStorage, writeStorage } from '@/utils/storage'

export function getStudentSession() {
  return readStorage(STORAGE_KEYS.session, null)
}

export function saveStudentSession(session) {
  if (!session) {
    removeStorage(STORAGE_KEYS.session)
    return null
  }

  return writeStorage(STORAGE_KEYS.session, session)
}

export function getStudentStorageScope(session = getStudentSession()) {
  return session?.storageScope || 'anonymous'
}

function createStudentStorageScope(loginCode = '') {
  const normalizedCode = String(loginCode || '').trim()
  return normalizedCode ? `wechat-${normalizedCode}` : `local-${Date.now()}`
}

export function createStudentSession(overrides = {}) {
  const nextSession = {
    loggedInAt: Date.now(),
    source: 'local-preview',
    platform: getStudentLoginMode().platform,
    ...overrides
  }

  nextSession.storageScope =
    nextSession.storageScope || createStudentStorageScope(nextSession.code)

  return nextSession
}

export function ensureStudentSession() {
  const currentSession = getStudentSession()

  if (currentSession?.storageScope) {
    return currentSession
  }

  // 页面初始化只做只读检查，不能在清缓存后自动恢复登录态。
  return null
}

export function getStudentLoginMode() {
  const mode = {
    platform: 'local-preview',
    source: 'local-preview',
    buttonText: '本地登录并继续',
    statusText: '当前使用本地预览登录态，数据保存在本机浏览器或当前运行环境。'
  }

  // #ifdef H5
  Object.assign(mode, {
    platform: 'h5',
    source: 'h5-local-preview',
    buttonText: 'H5 本地登录并继续',
    statusText: 'H5 第一阶段使用本地登录态和本地存储，暂不接入微信登录。'
  })
  // #endif

  // #ifdef MP-WEIXIN
  Object.assign(mode, {
    platform: 'mp-weixin',
    source: 'wechat-login-pending-cloud',
    buttonText: '微信登录并继续',
    statusText: '微信小程序端会优先调用微信登录能力，并保留后续云端会话接入位置。'
  })
  // #endif

  return mode
}

export async function loginStudent() {
  const previousSession = getStudentSession()
  const loginMode = getStudentLoginMode()
  const session = createStudentSession({
    platform: loginMode.platform,
    source: loginMode.source
  })

  // #ifdef MP-WEIXIN
  if (loginMode.platform === 'mp-weixin' && typeof uni.login === 'function') {
    try {
      const loginResult = await new Promise((resolve, reject) => {
        uni.login({
          success: resolve,
          fail: reject
        })
      })

      session.code = loginResult.code || ''
      session.source = 'wechat-login-pending-cloud'
    } catch (error) {
      console.warn('[auth] uni.login 调用失败，继续保留本地预览会话。', error)
    }
  }
  // #endif

  // 当前阶段以“单用户本地演示稳定性”优先：
  // 若本地已存在工作区，则优先复用旧的 storageScope，
  // 避免用户重新进入登录页后把问卷结果、学习记录、历史对比等本地数据意外切走或清空。
  session.storageScope = previousSession?.storageScope || createStudentStorageScope(session.code)

  // 当前先把登录态保存到本地存储；后续会替换为微信云开发登录态与 openid 会话。
  return saveStudentSession(session)
}

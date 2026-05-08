import {
  getWechatCloudPendingMessage,
  isWechatCloudConfigured,
  WECHAT_CLOUD_CONFIG
} from '@/config/cloud'

export const RUNTIME_PLATFORMS = Object.freeze({
  h5: 'h5',
  mpWeixin: 'mp-weixin',
  other: 'other'
})

export const H5_CLOUDBASE_TODO_MESSAGE =
  'H5 第一阶段使用本地存储，暂不接入 CloudBase Web SDK。'

export function getUniRuntimePlatform() {
  let platform = RUNTIME_PLATFORMS.other

  // #ifdef H5
  platform = RUNTIME_PLATFORMS.h5
  // #endif

  // #ifdef MP-WEIXIN
  platform = RUNTIME_PLATFORMS.mpWeixin
  // #endif

  return platform
}

export function isH5Runtime() {
  return getUniRuntimePlatform() === RUNTIME_PLATFORMS.h5
}

export function isMpWeixinRuntime() {
  return getUniRuntimePlatform() === RUNTIME_PLATFORMS.mpWeixin
}

function createCloudStatus(overrides = {}) {
  return {
    initialized: false,
    platform: getUniRuntimePlatform(),
    mode: 'local-preview',
    envId: WECHAT_CLOUD_CONFIG.envId,
    traceUser: WECHAT_CLOUD_CONFIG.traceUser,
    message: '',
    ...overrides
  }
}

let cloudStatus = createCloudStatus()

export function initWechatCloud() {
  if (isH5Runtime()) {
    // TODO(H5 CloudBase): 后续接入 @cloudbase/js-sdk 时，在这里初始化 Web SDK，并替换学生端 safe wrapper 的本地兜底。
    cloudStatus = createCloudStatus({
      mode: 'h5-local-preview',
      message: H5_CLOUDBASE_TODO_MESSAGE
    })
    return cloudStatus
  }

  if (!isMpWeixinRuntime()) {
    cloudStatus = createCloudStatus({
      mode: 'local-preview',
      message: '当前平台暂不启用微信云开发，继续使用本地预览模式。'
    })
    return cloudStatus
  }

  if (typeof wx === 'undefined' || !wx.cloud) {
    cloudStatus = createCloudStatus({
      mode: 'local-preview',
      message: '当前运行环境不支持 wx.cloud，继续使用本地骨架模式。'
    })
    return cloudStatus
  }

  if (!isWechatCloudConfigured()) {
    const pendingMessage = getWechatCloudPendingMessage()
    console.warn(`[cloud] ${pendingMessage}`)

    cloudStatus = createCloudStatus({
      mode: 'wechat-cloud-pending-env',
      message: pendingMessage
    })
    return cloudStatus
  }

  try {
    wx.cloud.init({
      env: WECHAT_CLOUD_CONFIG.envId,
      traceUser: WECHAT_CLOUD_CONFIG.traceUser
    })

    cloudStatus = createCloudStatus({
      initialized: true,
      mode: 'wechat-cloud',
      message: '微信云开发已完成初始化。'
    })
  } catch (error) {
    console.error('[cloud] 微信云开发初始化失败', error)

    cloudStatus = createCloudStatus({
      mode: 'wechat-cloud-init-failed',
      message: '微信云开发初始化失败，请检查 envId 和当前小程序环境。'
    })
  }

  return cloudStatus
}

export function getWechatCloudStatus() {
  return cloudStatus
}

export function isWechatCloudCallable() {
  return cloudStatus.initialized && isMpWeixinRuntime() && typeof wx !== 'undefined' && Boolean(wx.cloud)
}

export function ensureWechatCloudReady() {
  if (!isWechatCloudCallable()) {
    throw new Error(cloudStatus.message || '微信云开发尚未完成初始化。')
  }
}

export async function callWechatCloudFunction(name, data = {}) {
  ensureWechatCloudReady()

  return wx.cloud.callFunction({
    name,
    data
  })
}

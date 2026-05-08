const CLOUD_ENV_ID = 'deliang-door-window-4ce22f1ce55a'
const CLOUD_TRACE_USER = true

export const WECHAT_CLOUD_CONFIG = Object.freeze({
  // 在这里填写微信云开发环境 ID，例如：xxx-123abc
  envId: CLOUD_ENV_ID.trim(),
  // 第一版建议保持开启，便于后续关联用户维度数据
  traceUser: CLOUD_TRACE_USER
})

export function isWechatCloudConfigured(config = WECHAT_CLOUD_CONFIG) {
  return Boolean(config.envId)
}

export function getWechatCloudPendingMessage() {
  return '请先在 config/cloud.js 中填写微信云开发 envId。'
}

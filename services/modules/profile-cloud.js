import { callWechatCloudFunction, isH5Runtime } from '@/services/cloud/wechat-cloud'
import { getStudentSession } from '@/services/modules/auth'

function unwrapCloudResult(response) {
  return response?.result || response || {}
}

function pickSessionForCloud(session = getStudentSession()) {
  return {
    storageScope: session?.storageScope || '',
    source: session?.source || '',
    loggedInAt: session?.loggedInAt || null
  }
}

export async function saveProfileToCloud(profile) {
  return callWechatCloudFunction('saveProfile', {
    profile: { ...(profile || {}) },
    session: pickSessionForCloud(),
    clientSavedAt: Date.now()
  })
}

export function saveProfileToCloudSafely(profile) {
  if (isH5Runtime()) {
    return Promise.resolve(null)
  }

  return saveProfileToCloud(profile).catch((error) => {
    console.warn('[profile] 个人信息云端保存失败，已保留本地草稿。', error)
    return null
  })
}

export async function getProfileFromCloud() {
  return unwrapCloudResult(await callWechatCloudFunction('getMyProfile'))
}

export function getProfileFromCloudSafely() {
  if (isH5Runtime()) {
    return Promise.resolve(null)
  }

  return getProfileFromCloud().catch((error) => {
    console.warn('[profile] 个人信息云端读取失败，回退到本地草稿。', error)
    return null
  })
}

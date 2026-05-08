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

export async function submitAssessmentToCloud(assessment) {
  return callWechatCloudFunction('submitAssessment', {
    assessment: { ...(assessment || {}) },
    localAssessmentId: assessment?.assessmentId || '',
    session: pickSessionForCloud(),
    clientSubmittedAt: Date.now()
  })
}

export function submitAssessmentToCloudSafely(assessment) {
  if (isH5Runtime()) {
    return Promise.resolve(null)
  }

  return submitAssessmentToCloud(assessment).catch((error) => {
    console.warn('[assessment] 测评结果云端提交失败，已保留本地结果。', error)
    return null
  })
}

export async function getLatestAssessmentFromCloud() {
  return unwrapCloudResult(await callWechatCloudFunction('getMyLatestAssessment'))
}

export function getLatestAssessmentFromCloudSafely() {
  if (isH5Runtime()) {
    return Promise.resolve(null)
  }

  return getLatestAssessmentFromCloud().catch((error) => {
    console.warn('[assessment] 最近测评云端读取失败，回退到本地结果。', error)
    return null
  })
}

export async function getAssessmentHistoryFromCloud() {
  return unwrapCloudResult(await callWechatCloudFunction('getMyAssessmentHistory'))
}

export function getAssessmentHistoryFromCloudSafely() {
  if (isH5Runtime()) {
    return Promise.resolve(null)
  }

  return getAssessmentHistoryFromCloud().catch((error) => {
    console.warn('[assessment] 历史测评云端读取失败，回退到本地历史。', error)
    return null
  })
}

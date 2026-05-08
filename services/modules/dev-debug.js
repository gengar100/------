import { DEV_DEBUG_CONFIG } from '@/constants/dev-debug'
import { STUDENT_ROUTES, withLeadingSlash } from '@/constants/routes'
import { STORAGE_KEYS, createStudentScopedStorageKey, getStudentScopedStorageKeys } from '@/constants/storage'
import {
  createStudentSession,
  getStudentSession,
  saveStudentSession
} from '@/services/modules/auth'
import { getProfileDraft, isProfileComplete, saveProfileDraft } from '@/services/modules/profile'
import { resetQuestionnaireDraft } from '@/services/modules/questionnaire'
import { getStudyGoal, getStudyRecords, saveStudyGoal, appendStudyRecord } from '@/services/modules/study'
import { QUESTIONNAIRE_1_META } from '@/data/问卷一'
import { createQuestionnaireAnswerTemplate } from '@/data/问卷答案模板'
import { 计算问卷结果 } from '@/utils/问卷计分'
import { readStorage, writeStorage, removeStorage } from '@/utils/storage'

const DEBUG_MODE_STORAGE_KEY = '__sahara_debug_mode__'

const 调试入口列表 = Object.freeze([
  { key: 'session', label: '建立调试登录态' },
  { key: 'profile', label: '进入个人信息页' },
  { key: 'questionnaireIntro', label: '进入问卷说明页' },
  { key: 'questionnaire', label: '进入问卷页' },
  { key: 'result', label: '进入结果页' },
  { key: 'study', label: '进入学习目标页' },
  { key: 'compare', label: '进入历史对比页' }
])

const 当前测评答案 = Object.freeze({
  1: 4, 2: 4, 3: 4, 4: 3, 5: 4,
  6: 4, 7: 4, 8: 4, 9: 4, 10: 4,
  11: 3, 12: 3, 13: 4, 14: 3, 15: 3,
  16: 3, 17: 4, 18: 3, 19: 3, 20: 4
})

const 上次测评答案 = Object.freeze({
  1: 3, 2: 3, 3: 3, 4: 2, 5: 3,
  6: 3, 7: 3, 8: 3, 9: 3, 10: 3,
  11: 2, 12: 2, 13: 3, 14: 2, 15: 2,
  16: 2, 17: 3, 18: 2, 19: 2, 20: 3
})

function 获取当前调试会话() {
  const currentSession = getStudentSession()

  if (currentSession?.storageScope) {
    return currentSession
  }

  const debugSession = createStudentSession({
    source: 'debug-shortcut',
    storageScope: DEV_DEBUG_CONFIG.storageScope
  })

  return saveStudentSession(debugSession)
}

function 获取作用域存储键(key) {
  return createStudentScopedStorageKey(key, 获取当前调试会话().storageScope)
}

function 创建调试问卷提交(answerMap) {
  const template = createQuestionnaireAnswerTemplate()
  const profile = {
    ...template.profile,
    ...DEV_DEBUG_CONFIG.sampleProfile
  }

  return {
    questionnaireId: template.questionnaireId,
    profile,
    answers: {
      ...template.answers,
      ...answerMap
    }
  }
}

function 创建调试测评结果(answerMap, options = {}) {
  return 计算问卷结果(创建调试问卷提交(answerMap), options)
}

function 补齐调试个人信息() {
  if (isProfileComplete(getProfileDraft())) {
    return
  }

  saveProfileDraft(DEV_DEBUG_CONFIG.sampleProfile)
}

function 补齐调试问卷草稿() {
  const currentDraft = readStorage(获取问卷草稿存储键(), null)

  if (currentDraft) {
    return
  }

  resetQuestionnaireDraft()
}

function 获取最近测评存储键() {
  return 获取作用域存储键(STORAGE_KEYS.latestAssessment)
}

function 获取历史测评存储键() {
  return 获取作用域存储键(STORAGE_KEYS.assessmentHistory)
}

function 获取问卷草稿存储键() {
  return 获取作用域存储键(STORAGE_KEYS.questionnaireDraft)
}

function 补齐调试测评结果() {
  const latestKey = 获取最近测评存储键()
  const historyKey = 获取历史测评存储键()
  const latestAssessment = readStorage(latestKey, null)
  const history = readStorage(historyKey, [])

  if (latestAssessment && Array.isArray(history) && history.length) {
    return {
      latestAssessment,
      history
    }
  }

  const now = Date.now()
  const currentAssessment = 创建调试测评结果(当前测评答案, {
    assessmentId: 'debug-current-assessment',
    generatedAt: now - 1000 * 60 * 30
  })
  const nextHistory = [currentAssessment]

  writeStorage(latestKey, currentAssessment)
  writeStorage(historyKey, nextHistory)

  return {
    latestAssessment: currentAssessment,
    history: nextHistory
  }
}

function 补齐调试历史对比() {
  const latestKey = 获取最近测评存储键()
  const historyKey = 获取历史测评存储键()
  const latestAssessment = readStorage(latestKey, null)
  const history = readStorage(historyKey, [])

  if (latestAssessment && Array.isArray(history) && history.length >= 2) {
    return history
  }

  const now = Date.now()
  const currentAssessment =
    latestAssessment ||
    创建调试测评结果(当前测评答案, {
      assessmentId: 'debug-current-assessment',
      generatedAt: now - 1000 * 60 * 30
    })
  const previousAssessment = 创建调试测评结果(上次测评答案, {
    assessmentId: 'debug-previous-assessment',
    generatedAt: now - 1000 * 60 * 60 * 24 * 7
  })

  const nextHistory = [currentAssessment, previousAssessment]

  writeStorage(latestKey, currentAssessment)
  writeStorage(historyKey, nextHistory)

  return nextHistory
}

function 补齐调试学习记录() {
  const latestGoal = getStudyGoal()
  const latestRecords = getStudyRecords()
  const assessment = 补齐调试测评结果().latestAssessment
  const suggestedGoalText =
    assessment?.corePainPoint?.studyTargetTemplate || '🎯 微目标：先专注 25 分钟，只推进今天最重要的一道题。'
  const dimensionKey = assessment?.corePainPoint?.dimensionKey || ''
  const dimensionName = assessment?.corePainPoint?.dimensionName || ''

  if (!latestGoal?.text) {
    saveStudyGoal(suggestedGoalText, {
      source: 'debug-seed',
      dimensionKey,
      dimensionName,
      suggestedGoalText
    })
  }

  if (!latestRecords.length) {
    appendStudyRecord('先把今天最难开始的一小部分拆开，已经开始动起来了。', {
      completionStatus: 'partial'
    })
  }
}

function 获取目标页面地址(targetKey) {
  if (targetKey === 'questionnaireIntro') {
    return withLeadingSlash(STUDENT_ROUTES.questionnaireIntro)
  }

  if (targetKey === 'questionnaire') {
    return withLeadingSlash(STUDENT_ROUTES.questionnaire)
  }

  if (targetKey === 'result') {
    return withLeadingSlash(STUDENT_ROUTES.result)
  }

  if (targetKey === 'study') {
    return withLeadingSlash(STUDENT_ROUTES.study)
  }

  if (targetKey === 'compare') {
    return withLeadingSlash(STUDENT_ROUTES.compare)
  }

  return withLeadingSlash(STUDENT_ROUTES.profile)
}

export function isDevDebugEnabled() {
  return Boolean(DEV_DEBUG_CONFIG.enabled)
}

export function getDebugShortcutItems() {
  return 调试入口列表
}

export function getDevDebugTriggerDescription() {
  return '长按欢迎区约 1 秒，或连续轻点品牌标识 5 次'
}

export function prepareDebugShortcut(targetKey) {
  const session = 获取当前调试会话()

  if (targetKey === 'session') {
    return {
      session,
      mode: 'session',
      url: '',
      toastText: '调试登录态已准备，可直接继续检查页面。'
    }
  }

  补齐调试个人信息()

  if (targetKey === 'questionnaire' || targetKey === 'questionnaireIntro') {
    补齐调试问卷草稿()
  }

  if (targetKey === 'result') {
    补齐调试测评结果()
  }

  if (targetKey === 'study') {
    补齐调试学习记录()
  }

  if (targetKey === 'compare') {
    补齐调试历史对比()
  }

  return {
    session,
    mode: 'route',
    url: 获取目标页面地址(targetKey),
    toastText: '调试数据已准备，正在进入页面。'
  }
}

export function getDebugStorageSummary() {
  const currentSession = getStudentSession()

  if (!currentSession?.storageScope) {
    return {
      session: null,
      historyCount: 0,
      totalQuestions: QUESTIONNAIRE_1_META.totalQuestions
    }
  }

  const history = readStorage(获取历史测评存储键(), [])

  return {
    session: currentSession,
    historyCount: Array.isArray(history) ? history.length : 0,
    totalQuestions: QUESTIONNAIRE_1_META.totalQuestions
  }
}

export function isDebugModeActive() {
  if (!DEV_DEBUG_CONFIG.enabled) {
    return false
  }

  return readStorage(DEBUG_MODE_STORAGE_KEY, false) === true
}

export function setDebugModeActive(active) {
  if (active) {
    writeStorage(DEBUG_MODE_STORAGE_KEY, true)
  } else {
    removeStorage(DEBUG_MODE_STORAGE_KEY)
  }

  return active
}

export function toggleDebugMode() {
  const next = !isDebugModeActive()
  setDebugModeActive(next)
  return next
}

export function seedAllDebugData() {
  获取当前调试会话()
  补齐调试个人信息()
  补齐调试测评结果()
  补齐调试学习记录()
  补齐调试历史对比()
}

export function clearAllDebugData() {
  const currentSession = getStudentSession()

  if (currentSession?.storageScope) {
    const scopedKeys = getStudentScopedStorageKeys(currentSession.storageScope)
    scopedKeys.forEach((key) => removeStorage(key))
  }

  removeStorage(STORAGE_KEYS.session)
  removeStorage(STORAGE_KEYS.profileDraft)
  removeStorage(DEBUG_MODE_STORAGE_KEY)
}

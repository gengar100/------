import { STORAGE_KEYS, createStudentScopedStorageKey } from '@/constants/storage'
import { getStudentStorageScope } from '@/services/modules/auth'
import { getLatestAssessment } from '@/services/modules/questionnaire'
import { readStorage, writeStorage } from '@/utils/storage'
import { 解析测评结果学习引导, 解析维度元信息 } from '@/utils/结果展示规则'

const STUDY_STATUS_OPTIONS = Object.freeze([
  'completed',
  'partial',
  'pending'
])

const LEGACY_DEBUG_STUDY_TEXT_VALUES = Object.freeze(['1111'])

function cleanLegacyDebugStudyText(value) {
  const normalizedValue = String(value || '').trim()
  return LEGACY_DEBUG_STUDY_TEXT_VALUES.includes(normalizedValue) ? '' : normalizedValue
}

function createEmptyStudyGuidance() {
  return {
    sourceType: 'none',
    focusSourceLabel: '当前还没有推荐来源',
    focusHint: '完成测评后可从结果页带入更精准的主攻维度，当前也可以先手动写一个最小目标。',
    entryHint: '',
    suggestedGoalSourceLabel: '当前推荐微目标',
    goalInputHint: '推荐的是本次建议，输入框里填写的是你今天真正准备执行的目标。',
    dimensionKey: '',
    dimensionName: '',
    suggestedGoalText: '',
    profile: '',
    action: '',
    needStudyGuide: false,
    isAllRoundHigh: false
  }
}

function getStudyGoalStorageKey() {
  // 当前学习目标保存在本地存储：
  // study-goal::<storageScope>
  return createStudentScopedStorageKey(STORAGE_KEYS.studyGoal, getStudentStorageScope())
}

function getStudyRecordsStorageKey() {
  // 当前学习记录保存在本地存储：
  // study-records::<storageScope>
  return createStudentScopedStorageKey(STORAGE_KEYS.studyRecords, getStudentStorageScope())
}

function createEmptyStudyGoal() {
  return {
    text: '',
    updatedAt: null,
    source: '',
    dimensionKey: '',
    dimensionName: '',
    suggestedGoalText: ''
  }
}

function normalizeStudyGoal(goal) {
  const fallbackGoal = createEmptyStudyGoal()

  if (!goal || typeof goal !== 'object') {
    return fallbackGoal
  }

  return {
    text: cleanLegacyDebugStudyText(goal.text),
    updatedAt: goal.updatedAt || null,
    source: String(goal.source || '').trim(),
    dimensionKey: String(goal.dimensionKey || '').trim(),
    dimensionName: String(goal.dimensionName || '').trim(),
    suggestedGoalText: cleanLegacyDebugStudyText(goal.suggestedGoalText)
  }
}

function normalizeRouteParams(routeParams = {}) {
  return {
    source: String(routeParams.source || '').trim(),
    prefillGoal: String(routeParams.prefillGoal || '').trim(),
    dimensionName: String(routeParams.dimensionName || '').trim()
  }
}

function createGuidanceFromRoute(routeParams = {}, assessmentGuidance = createEmptyStudyGuidance()) {
  const normalizedRoute = normalizeRouteParams(routeParams)
  const hasRouteRecommendation =
    normalizedRoute.source === 'result' ||
    Boolean(normalizedRoute.prefillGoal) ||
    Boolean(normalizedRoute.dimensionName)

  if (!hasRouteRecommendation) {
    return null
  }

  const routeDimensionMeta = 解析维度元信息(normalizedRoute.dimensionName)

  return {
    ...createEmptyStudyGuidance(),
    sourceType: 'result',
    focusSourceLabel: '来自本次测评推荐',
    focusHint: '当前主攻维度来自本次测评结果，可先围绕这个维度做一轮微调和记录。',
    entryHint: normalizedRoute.prefillGoal
      ? '该建议来自本次测评结果，你可以先采用推荐微目标，再按自己的节奏微调。'
      : '当前是从结果页进入，这里会优先沿用本次测评给出的推荐方向。',
    suggestedGoalSourceLabel: '来自结果页的推荐微目标',
    dimensionKey: routeDimensionMeta.key || assessmentGuidance.dimensionKey || '',
    dimensionName:
      normalizedRoute.dimensionName ||
      routeDimensionMeta.name ||
      assessmentGuidance.dimensionName ||
      '',
    suggestedGoalText: normalizedRoute.prefillGoal || assessmentGuidance.studyTargetTemplate || '',
    profile: assessmentGuidance.profile || '',
    action: assessmentGuidance.action || '',
    needStudyGuide: Boolean(
      normalizedRoute.prefillGoal || assessmentGuidance.needStudyGuide || assessmentGuidance.studyTargetTemplate
    ),
    isAllRoundHigh: Boolean(assessmentGuidance.isAllRoundHigh)
  }
}

function createGuidanceFromLatestAssessment() {
  const latestAssessment = getLatestAssessment()
  const assessmentGuidance = 解析测评结果学习引导(latestAssessment)

  if (!assessmentGuidance.dimensionKey && !assessmentGuidance.studyTargetTemplate && !assessmentGuidance.isAllRoundHigh) {
    return null
  }

  if (assessmentGuidance.isAllRoundHigh) {
    return {
      ...createEmptyStudyGuidance(),
      sourceType: 'latest_assessment',
      focusSourceLabel: '来自最近一次测评结果',
      focusHint: '最近一次测评显示四个维度整体较均衡，你可以继续沿用自己的节奏保持推进。',
      suggestedGoalSourceLabel: '当前暂无单独补弱微目标',
      goalInputHint: '当前输入框里填写的是你今天真正准备执行的目标，可以直接按自己的节奏设定。',
      isAllRoundHigh: true
    }
  }

  return {
    ...createEmptyStudyGuidance(),
    sourceType: 'latest_assessment',
    focusSourceLabel: '来自最近一次测评推荐',
    focusHint: '即使这次不是从结果页进入，这里也会优先沿用最近一次测评得到的主攻维度。',
    suggestedGoalSourceLabel: '来自最近一次测评的推荐微目标',
    dimensionKey: assessmentGuidance.dimensionKey,
    dimensionName: assessmentGuidance.dimensionName,
    suggestedGoalText: assessmentGuidance.studyTargetTemplate || '',
    profile: assessmentGuidance.profile || '',
    action: assessmentGuidance.action || '',
    needStudyGuide: Boolean(assessmentGuidance.needStudyGuide),
    isAllRoundHigh: false
  }
}

function createGuidanceFromSavedGoal(goal = createEmptyStudyGoal()) {
  const normalizedGoal = normalizeStudyGoal(goal)

  if (!normalizedGoal.dimensionKey && !normalizedGoal.dimensionName && !normalizedGoal.suggestedGoalText) {
    return null
  }

  const dimensionMeta = 解析维度元信息(normalizedGoal.dimensionKey || normalizedGoal.dimensionName)

  return {
    ...createEmptyStudyGuidance(),
    sourceType: 'saved_goal',
    focusSourceLabel: '来自当前已保存目标延续',
    focusHint: '当前主攻维度来自你最近保存的目标信息，今天可以继续沿着这个方向推进。',
    suggestedGoalSourceLabel: normalizedGoal.suggestedGoalText
      ? '沿用当前已保存目标关联的推荐微目标'
      : '当前没有额外推荐微目标',
    dimensionKey: dimensionMeta.key || normalizedGoal.dimensionKey,
    dimensionName: normalizedGoal.dimensionName || dimensionMeta.name || '',
    suggestedGoalText: normalizedGoal.suggestedGoalText || '',
    needStudyGuide: Boolean(normalizedGoal.suggestedGoalText)
  }
}

function normalizeStudyStatus(status) {
  const normalizedStatus = String(status || '').trim()
  return STUDY_STATUS_OPTIONS.includes(normalizedStatus) ? normalizedStatus : ''
}

function normalizeStudyRecord(record) {
  if (!record || typeof record !== 'object') {
    return null
  }

  return {
    id: String(record.id || `study-${Date.now()}`),
    content: String(record.content || '').trim(),
    completionStatus: normalizeStudyStatus(record.completionStatus),
    createdAt: record.createdAt || 0
  }
}

export function getStudyGoal() {
  // 当前学习目标从本地存储读取；
  // 后续会替换为云数据库中的学生目标读取接口。
  return normalizeStudyGoal(readStorage(getStudyGoalStorageKey(), createEmptyStudyGoal()))
}

export function getStudyGuidance(routeParams = {}) {
  const currentGoal = getStudyGoal()
  const assessmentGuidance = createGuidanceFromLatestAssessment()
  const routeGuidance = createGuidanceFromRoute(routeParams, assessmentGuidance || createEmptyStudyGuidance())

  if (routeGuidance) {
    return routeGuidance
  }

  if (assessmentGuidance) {
    return assessmentGuidance
  }

  const savedGoalGuidance = createGuidanceFromSavedGoal(currentGoal)

  if (savedGoalGuidance) {
    return savedGoalGuidance
  }

  return createEmptyStudyGuidance()
}

export function saveStudyGoal(goalText, options = {}) {
  const normalizedGoal = String(goalText || '').trim()
  const goalOptions = options && typeof options === 'object' ? options : {}
  const currentGoal = getStudyGoal()
  const nextGoal = {
    text: normalizedGoal,
    updatedAt: normalizedGoal ? Date.now() : null,
    source: normalizedGoal ? String(goalOptions.source || currentGoal.source || '').trim() : '',
    dimensionKey: normalizedGoal ? String(goalOptions.dimensionKey || currentGoal.dimensionKey || '').trim() : '',
    dimensionName: normalizedGoal ? String(goalOptions.dimensionName || currentGoal.dimensionName || '').trim() : '',
    suggestedGoalText: normalizedGoal
      ? String(goalOptions.suggestedGoalText || currentGoal.suggestedGoalText || '').trim()
      : ''
  }

  // 当前学习目标先写入本地存储；
  // 后续会替换为云开发中的目标保存接口。
  return writeStorage(getStudyGoalStorageKey(), nextGoal)
}

export function getStudyRecords() {
  const records = readStorage(getStudyRecordsStorageKey(), [])

  if (!Array.isArray(records)) {
    return []
  }

  return records
    .map((record) => normalizeStudyRecord(record))
    .filter(Boolean)
    .sort((prevRecord, nextRecord) => {
    return (nextRecord.createdAt || 0) - (prevRecord.createdAt || 0)
  })
}

export function appendStudyRecord(content, options = {}) {
  const normalizedContent = String(content || '').trim()
  const normalizedStatus = normalizeStudyStatus(options.completionStatus)

  if (!normalizedContent && !normalizedStatus) {
    return null
  }

  const nextRecord = {
    id: `study-${Date.now()}`,
    content: normalizedContent,
    completionStatus: normalizedStatus,
    createdAt: Date.now()
  }
  const nextRecords = [nextRecord, ...getStudyRecords()]

  // 当前学习记录先写入本地存储；
  // 后续会替换为云数据库 / 云函数中的学习记录写入接口。
  writeStorage(getStudyRecordsStorageKey(), nextRecords)

  return nextRecord
}

export function saveStudyContent(payload = {}) {
  const nextPayload = payload && typeof payload === 'object' ? payload : {}
  const previousGoal = getStudyGoal()
  const normalizedGoalText = String(nextPayload.goalText || '').trim()
  const shouldPersistGoal = Boolean(normalizedGoalText)
  // 当前保存入口需要兼顾“只写记录”和“只改目标”：
  // 若本次没有填写新的目标文本，则默认沿用已保存目标，避免用户只记录学习情况时隐式清空当前目标。
  // 后续若需要支持“清空当前目标”，应改成单独且明确的交互入口，而不是复用当前通用保存按钮。
  const goal = shouldPersistGoal
    ? saveStudyGoal(normalizedGoalText, nextPayload.goalMeta)
    : previousGoal
  const record = appendStudyRecord(nextPayload.recordText, {
    completionStatus: nextPayload.recordStatus
  })
  const goalChanged =
    previousGoal.text !== goal.text ||
    previousGoal.dimensionKey !== goal.dimensionKey ||
    previousGoal.dimensionName !== goal.dimensionName ||
    previousGoal.suggestedGoalText !== goal.suggestedGoalText

  return {
    goal,
    record,
    goalChanged,
    recordCreated: Boolean(record),
    records: getStudyRecords()
  }
}

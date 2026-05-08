import { getAssessmentHistory, getAssessmentHistoryWithCloud } from '@/services/modules/questionnaire'
import {
  获取历史对比综合反馈,
  获取历史对比维度反馈,
  提取历史对比关注点
} from '@/utils/结果展示规则'

const 固定维度顺序 = Object.freeze([
  'behavior_control',
  'achievement_value',
  'ability_perception',
  'emotional_experience'
])

function 获取维度顺序值(dimensionKey) {
  const index = 固定维度顺序.indexOf(dimensionKey)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}

function 规范化数值(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function 计算差值(currentValue, previousValue) {
  return currentValue !== null && previousValue !== null
    ? Number((currentValue - previousValue).toFixed(2))
    : null
}

function 获取维度列表(assessment) {
  if (Array.isArray(assessment?.dimensionsList) && assessment.dimensionsList.length) {
    return [...assessment.dimensionsList]
  }

  if (assessment?.dimensions && typeof assessment.dimensions === 'object') {
    return Object.values(assessment.dimensions)
  }

  return []
}

export function getCompareHistoryRecords() {
  // 当前 compare 页面依赖本地存储 key：
  // assessment-history::<storageScope>
  // 后续这里会替换为云开发历史测评记录查询接口。
  const records = getAssessmentHistory()

  if (!Array.isArray(records)) {
    return []
  }

  return [...records].sort((previousRecord, nextRecord) => {
    return (nextRecord.generatedAt || 0) - (previousRecord.generatedAt || 0)
  })
}

export async function getCompareHistoryRecordsWithCloud() {
  const records = await getAssessmentHistoryWithCloud()

  if (!Array.isArray(records)) {
    return getCompareHistoryRecords()
  }

  return [...records].sort((previousRecord, nextRecord) => {
    return (
      (nextRecord.generatedAt || nextRecord.submittedAt || nextRecord.clientSubmittedAt || 0) -
      (previousRecord.generatedAt || previousRecord.submittedAt || previousRecord.clientSubmittedAt || 0)
    )
  })
}

export function getLatestComparisonPair(records = getCompareHistoryRecords()) {
  return {
    current: records[0] || null,
    previous: records[1] || null
  }
}

export function getSummaryComparison(currentAssessment, previousAssessment) {
  const currentValue = 规范化数值(currentAssessment?.summary?.averageScore)
  const previousValue = 规范化数值(previousAssessment?.summary?.averageScore)
  const delta = 计算差值(currentValue, previousValue)
  const feedback = 获取历史对比综合反馈(delta)

  return {
    currentValue,
    previousValue,
    delta,
    statusKey: feedback.statusKey,
    statusLabel: feedback.label,
    feedbackText: feedback.message
  }
}

export function getDimensionComparisonItems(currentAssessment, previousAssessment) {
  const currentDimensions = 获取维度列表(currentAssessment)
  const previousDimensions = 获取维度列表(previousAssessment)

  return currentDimensions
    .map((currentDimension) => {
      const previousDimension = previousDimensions.find((dimension) => {
        return dimension.dimensionKey === currentDimension.dimensionKey
      })
      const currentValue = 规范化数值(currentDimension.averageScore)
      const previousValue = 规范化数值(previousDimension?.averageScore)
      const delta = 计算差值(currentValue, previousValue)
      const feedback = 获取历史对比维度反馈(delta)

      return {
        dimensionKey: currentDimension.dimensionKey,
        dimensionName: currentDimension.dimensionName || previousDimension?.dimensionName || '未命名维度',
        currentValue,
        previousValue,
        delta,
        statusKey: feedback.statusKey,
        statusLabel: feedback.label,
        feedbackText: feedback.message
      }
    })
    .sort((previousDimension, nextDimension) => {
      return 获取维度顺序值(previousDimension.dimensionKey) - 获取维度顺序值(nextDimension.dimensionKey)
    })
}

export function getMostNotableChange(currentAssessment, previousAssessment) {
  const dimensionItems = getDimensionComparisonItems(currentAssessment, previousAssessment)
  return 提取历史对比关注点(dimensionItems)
}

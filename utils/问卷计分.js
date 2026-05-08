import { QUESTIONNAIRE_1_META } from '../data/问卷一.js'
import { 解析综合结果展示, 解析维度结果展示, 提取核心痛点维度 } from './结果展示规则.js'

const 单题满分 = 5
const 已完成题目数 = QUESTIONNAIRE_1_META.totalQuestions
const 固定维度顺序 = Object.freeze([
  'behavior_control',
  'achievement_value',
  'ability_perception',
  'emotional_experience'
])

const 维度顺序索引 = 固定维度顺序.reduce((result, key, index) => {
  result[key] = index
  return result
}, {})

function 规范化答案值(value) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function 保留两位小数(value) {
  return Number(value.toFixed(2))
}

function 获取维度顺序值(dimensionKey) {
  return 维度顺序索引[dimensionKey] ?? Number.MAX_SAFE_INTEGER
}

function 按固定顺序排序维度(dimensions) {
  return [...dimensions].sort((prevDimension, nextDimension) => {
    return 获取维度顺序值(prevDimension.dimensionKey) - 获取维度顺序值(nextDimension.dimensionKey)
  })
}

function 创建维度结果(answers, dimension) {
  const scores = dimension.questionIds
    .map((questionId) => 规范化答案值(answers[questionId]))
    .filter((value) => value !== null)

  const rawScore = scores.reduce((sum, value) => sum + value, 0)
  const answeredCount = scores.length
  const averageScore = answeredCount ? 保留两位小数(rawScore / answeredCount) : null
  const dimensionDisplay = 解析维度结果展示({
    dimensionKey: dimension.key,
    dimensionName: dimension.name,
    answeredCount,
    rawScore,
    averageScore
  })

  return {
    key: dimension.key,
    name: dimension.name,
    dimensionKey: dimension.key,
    dimensionName: dimension.name,
    answeredCount,
    rawScore,
    averageScore,
    levelLabel: dimensionDisplay.levelLabel,
    suggestion: dimensionDisplay.suggestion
  }
}

function 构建维度列表(dimensions) {
  return 按固定顺序排序维度(dimensions).map((dimension) => ({
    dimensionKey: dimension.dimensionKey,
    dimensionName: dimension.dimensionName,
    answeredCount: dimension.answeredCount,
    rawScore: dimension.rawScore,
    averageScore: dimension.averageScore,
    levelLabel: dimension.levelLabel,
    suggestion: dimension.suggestion
  }))
}

function 构建维度对象(dimensionsList) {
  return dimensionsList.reduce((result, dimension) => {
    result[dimension.dimensionKey] = {
      dimensionKey: dimension.dimensionKey,
      dimensionName: dimension.dimensionName,
      answeredCount: dimension.answeredCount,
      rawScore: dimension.rawScore,
      averageScore: dimension.averageScore,
      levelLabel: dimension.levelLabel,
      suggestion: dimension.suggestion
    }
    return result
  }, {})
}

function 获取最高维度(dimensionsList) {
  const completedDimensions = dimensionsList.filter((dimension) => dimension.answeredCount > 0)

  if (!completedDimensions.length) {
    return null
  }

  return completedDimensions.reduce((highestDimension, currentDimension) => {
    if (!highestDimension) {
      return currentDimension
    }

    if (currentDimension.averageScore > highestDimension.averageScore) {
      return currentDimension
    }

    if (
      currentDimension.averageScore === highestDimension.averageScore &&
      获取维度顺序值(currentDimension.dimensionKey) < 获取维度顺序值(highestDimension.dimensionKey)
    ) {
      return currentDimension
    }

    return highestDimension
  }, null)
}

function 获取最低维度(dimensionsList) {
  const completedDimensions = dimensionsList.filter((dimension) => dimension.answeredCount > 0)

  if (!completedDimensions.length) {
    return null
  }

  return completedDimensions.reduce((lowestDimension, currentDimension) => {
    if (!lowestDimension) {
      return currentDimension
    }

    if (currentDimension.averageScore < lowestDimension.averageScore) {
      return currentDimension
    }

    if (
      currentDimension.averageScore === lowestDimension.averageScore &&
      获取维度顺序值(currentDimension.dimensionKey) < 获取维度顺序值(lowestDimension.dimensionKey)
    ) {
      return currentDimension
    }

    return lowestDimension
  }, null)
}

function 生成结果摘要({ answeredCount, totalQuestions, totalScore, overallAverageScore, highestDimension, lowestDimension }) {
  const summaryDisplay = 解析综合结果展示({
    averageScore: overallAverageScore,
    answeredCount,
    totalQuestions,
    totalScore,
    highestDimension,
    lowestDimension
  })

  if (answeredCount === 0) {
    return {
      title: '当前暂无完整测评结果',
      description: '结果页骨架已建立。完成问卷提交后，这里会展示四维结果摘要、最高维度、最低维度与四维结果数据。',
      answeredCount,
      totalQuestions,
      totalScore,
      overallAverageScore,
      averageScore: overallAverageScore,
      levelLabel: summaryDisplay.levelLabel,
      suggestion: summaryDisplay.suggestion
    }
  }

  const isBalancedResult =
    highestDimension &&
    lowestDimension &&
    highestDimension.averageScore === lowestDimension.averageScore

  const description = isBalancedResult
    ? `已完成 ${answeredCount}/${totalQuestions} 题。当前四个维度得分接近，可在后续复测与历史记录中继续观察变化趋势。本结果仅作为产品反馈，不作为医学或心理诊断结论。`
    : `已完成 ${answeredCount}/${totalQuestions} 题。当前相对较高的维度是“${highestDimension ? highestDimension.dimensionName : '暂无'}”，相对较低的维度是“${lowestDimension ? lowestDimension.dimensionName : '暂无'}”。本结果仅作为产品反馈，不作为医学或心理诊断结论。`

  return {
    title: '本次测评已完成',
    description,
    answeredCount,
    totalQuestions,
    totalScore,
    overallAverageScore,
    averageScore: overallAverageScore,
    levelLabel: summaryDisplay.levelLabel,
    suggestion: summaryDisplay.suggestion
  }
}

export function 转换为雷达图数据(result) {
  const dimensionsList = Array.isArray(result?.dimensionsList) ? result.dimensionsList : []

  return {
    items: 固定维度顺序.map((dimensionKey) => {
      const currentDimension = dimensionsList.find((dimension) => dimension.dimensionKey === dimensionKey)

      return {
        name: currentDimension?.dimensionName || '',
        value: currentDimension?.averageScore ?? 0,
        max: 单题满分
      }
    })
  }
}

export function 创建复测对比接口位(result) {
  return {
    enabled: false,
    previousAssessmentId: '',
    currentAssessmentId: result.assessmentId,
    message: '复测对比接口位已预留，待后续接入历史测评记录与对比逻辑。'
  }
}

export function 计算问卷结果(submission, options = {}) {
  const normalizedSubmission = submission || {}
  const answers = normalizedSubmission.answers || {}
  const profile = normalizedSubmission.profile || {}
  const dimensions = QUESTIONNAIRE_1_META.dimensions.map((dimension) => 创建维度结果(answers, dimension))
  const dimensionsList = 构建维度列表(dimensions)
  const dimensionsObject = 构建维度对象(dimensionsList)
  const answeredCount = Object.values(answers).filter((value) => 规范化答案值(value) !== null).length
  const totalScore = dimensionsList.reduce((sum, dimension) => sum + dimension.rawScore, 0)
  const overallAverageScore = answeredCount ? 保留两位小数(totalScore / answeredCount) : null
  const highestDimension = 获取最高维度(dimensionsList)
  const lowestDimension = 获取最低维度(dimensionsList)
  const corePainPoint = 提取核心痛点维度(dimensionsList)
  const completed = answeredCount === 已完成题目数

  const result = {
    assessmentId: options.assessmentId || `local-${Date.now()}`,
    questionnaireId: normalizedSubmission.questionnaireId || QUESTIONNAIRE_1_META.id,
    generatedAt: options.generatedAt || Date.now(),
    completed,
    answeredCount,
    profile,
    answers,
    summary: 生成结果摘要({
      answeredCount,
      totalQuestions: QUESTIONNAIRE_1_META.totalQuestions,
      totalScore,
      overallAverageScore,
      highestDimension,
      lowestDimension
    }),
    dimensions: dimensionsObject,
    dimensionsList,
    highestDimension,
    lowestDimension,
    corePainPoint
  }

  result.radarChartData = 转换为雷达图数据(result)
  result.retestComparison = 创建复测对比接口位(result)

  return result
}

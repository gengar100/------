const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const TEACHERS_COLLECTION = 'teachers'
const PROFILES_COLLECTION = 'student_profiles'
const ASSESSMENTS_COLLECTION = 'assessments'
const HIGH_SCORE_THRESHOLD = 3.8
const MEDIUM_SCORE_THRESHOLD = 2.6
const LOW_DIMENSION_THRESHOLD = 2.6
const DECLINE_THRESHOLD = -0.4
const TREND_MONTH_COUNT = 6

const DIMENSION_META = [
  { key: 'behavior_control', name: '学业行为自控' },
  { key: 'achievement_value', name: '学业成就价值' },
  { key: 'ability_perception', name: '学业能力知觉' },
  { key: 'emotional_experience', name: '学业情感体验' }
]

const REASON_META = [
  { key: 'low_score', label: '综合水平偏低' },
  { key: 'low_dimension', label: '维度得分偏低' },
  { key: 'decline', label: '最近两次下降' },
  { key: 'focus_concentration', label: '关注维度集中' }
]

function isTeacherEnabled(teacher) {
  return Boolean(teacher) && teacher.enabled !== false && teacher.active !== false && teacher.status !== 'disabled'
}

async function ensureTeacher(openid) {
  const result = await db.collection(TEACHERS_COLLECTION).where({ openid }).limit(1).get()
  const teacher = result.data && result.data.length ? result.data[0] : null
  return isTeacherEnabled(teacher) ? teacher : null
}

function normalizeScore(value) {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function normalizeAssessmentPayload(assessment) {
  return assessment && typeof assessment === 'object' ? assessment : {}
}

function getAssessmentTime(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)
  return assessmentPayload.generatedAt || assessmentPayload.submittedAt || assessmentPayload.clientSubmittedAt || 0
}

function getAssessmentScore(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)
  return normalizeScore(assessmentPayload.summary && assessmentPayload.summary.averageScore)
}

function getScoreLevel(score) {
  if (!Number.isFinite(score)) {
    return { key: 'no_assessment', label: '未测评' }
  }

  if (score >= HIGH_SCORE_THRESHOLD) {
    return { key: 'high', label: '高水平' }
  }

  if (score >= MEDIUM_SCORE_THRESHOLD) {
    return { key: 'medium', label: '中水平' }
  }

  return { key: 'low', label: '低水平' }
}

function getProfilePayload(record = {}) {
  return record.profile && typeof record.profile === 'object' ? record.profile : record
}

function getDimensionItems(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)

  if (Array.isArray(assessmentPayload.dimensionsList)) {
    return assessmentPayload.dimensionsList
  }

  if (assessmentPayload.dimensions && typeof assessmentPayload.dimensions === 'object') {
    return Object.values(assessmentPayload.dimensions)
  }

  return []
}

function getDimensionMeta(dimension = {}) {
  const key = dimension.dimensionKey || dimension.key || ''
  return DIMENSION_META.find((item) => item.key === key) || {
    key,
    name: dimension.dimensionName || dimension.name || '未命名维度'
  }
}

function getFocusDimension(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)

  if (assessmentPayload.corePainPoint?.dimensionKey || assessmentPayload.corePainPoint?.dimensionName) {
    return {
      key: assessmentPayload.corePainPoint.dimensionKey || '',
      name: assessmentPayload.corePainPoint.dimensionName || '暂无'
    }
  }

  if (assessmentPayload.lowestDimension?.dimensionKey || assessmentPayload.lowestDimension?.dimensionName) {
    return {
      key: assessmentPayload.lowestDimension.dimensionKey || '',
      name: assessmentPayload.lowestDimension.dimensionName || '暂无'
    }
  }

  const dimensions = getDimensionItems(assessmentPayload)
    .map((dimension) => ({
      ...getDimensionMeta(dimension),
      score: normalizeScore(dimension.averageScore)
    }))
    .filter((dimension) => Number.isFinite(dimension.score))
    .sort((previous, next) => previous.score - next.score)

  return dimensions[0]
    ? { key: dimensions[0].key, name: dimensions[0].name }
    : { key: '', name: '' }
}

function groupAssessmentsByOpenid(assessments = []) {
  return assessments.reduce((result, assessment) => {
    const openid = assessment.openid || assessment._openid || ''
    if (!openid) {
      return result
    }

    if (!result[openid]) {
      result[openid] = []
    }

    result[openid].push(assessment)
    return result
  }, {})
}

function getLatestAssessmentsByOpenid(assessmentGroups = {}) {
  return Object.keys(assessmentGroups).reduce((result, openid) => {
    const sortedAssessments = assessmentGroups[openid].sort((previous, next) => {
      return getAssessmentTime(next) - getAssessmentTime(previous)
    })
    result[openid] = sortedAssessments[0] || null
    return result
  }, {})
}

function getFocusReasonItems(latestAssessment, previousAssessment, topFocusDimensionKey) {
  if (!latestAssessment) {
    return []
  }

  const reasons = []
  const latestScore = getAssessmentScore(latestAssessment)
  const previousScore = getAssessmentScore(previousAssessment)
  const dimensions = getDimensionItems(latestAssessment)
  const lowDimension = dimensions
    .map((dimension) => ({
      ...getDimensionMeta(dimension),
      score: normalizeScore(dimension.averageScore)
    }))
    .filter((dimension) => Number.isFinite(dimension.score))
    .sort((previous, next) => previous.score - next.score)[0]
  const focusDimension = getFocusDimension(latestAssessment)

  if (Number.isFinite(latestScore) && latestScore < MEDIUM_SCORE_THRESHOLD) {
    reasons.push({ key: 'low_score', label: '综合水平偏低' })
  }

  if (lowDimension && lowDimension.score < LOW_DIMENSION_THRESHOLD) {
    reasons.push({ key: 'low_dimension', label: `${lowDimension.name}得分偏低` })
  }

  if (Number.isFinite(latestScore) && Number.isFinite(previousScore)) {
    const delta = Number((latestScore - previousScore).toFixed(2))
    if (delta <= DECLINE_THRESHOLD) {
      reasons.push({ key: 'decline', label: '最近两次测评下降' })
    }
  }

  if (topFocusDimensionKey && focusDimension.key && focusDimension.key === topFocusDimensionKey) {
    reasons.push({ key: 'focus_concentration', label: `首要关注维度集中在${focusDimension.name}` })
  }

  return reasons.filter((reason, index, list) => {
    return list.findIndex((item) => item.key === reason.key) === index
  })
}

function getFocusReasons(latestAssessment, previousAssessment, topFocusDimensionKey) {
  return getFocusReasonItems(latestAssessment, previousAssessment, topFocusDimensionKey).map((reason) => {
    return reason.label
  })
}

function buildProfileMap(profiles = []) {
  return profiles.reduce((result, profileRecord) => {
    const openid = profileRecord.openid || profileRecord._openid || ''
    if (openid) {
      result[openid] = profileRecord
    }
    return result
  }, {})
}

function calculateDistribution(items, emptyItems = []) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  const normalized = items.map((item) => ({
    ...item,
    percent: total ? Math.round((item.count / total) * 100) : 0
  }))

  return total ? normalized : emptyItems
}

function calculateDimensionAverages(latestAssessments = []) {
  return DIMENSION_META.map((dimensionMeta) => {
    const scores = latestAssessments
      .map((assessment) => {
        const dimension = getDimensionItems(assessment).find((item) => {
          return (item.dimensionKey || item.key) === dimensionMeta.key
        })
        return normalizeScore(dimension && dimension.averageScore)
      })
      .filter((score) => Number.isFinite(score))
    const averageScore = scores.length
      ? Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(2))
      : null

    return {
      dimensionKey: dimensionMeta.key,
      dimensionName: dimensionMeta.name,
      averageScore,
      count: scores.length
    }
  })
}

function getMonthKey(timestamp) {
  const date = timestamp ? new Date(timestamp) : new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getMonthLabel(monthKey) {
  const [, month] = String(monthKey).split('-')
  return `${Number(month || 0)}月`
}

function calculateRecentTrend(assessments = []) {
  const anchor = new Date()
  anchor.setDate(1)
  anchor.setHours(0, 0, 0, 0)
  const months = Array.from({ length: TREND_MONTH_COUNT }, (_, index) => {
    const date = new Date(anchor)
    date.setMonth(anchor.getMonth() - (TREND_MONTH_COUNT - 1 - index))
    const key = getMonthKey(date.getTime())
    return {
      key,
      label: getMonthLabel(key),
      count: 0,
      scoreTotal: 0,
      scoreCount: 0
    }
  })
  const monthMap = months.reduce((result, item) => {
    result[item.key] = item
    return result
  }, {})

  assessments.forEach((assessment) => {
    const time = getAssessmentTime(assessment)
    const key = getMonthKey(time)
    const month = monthMap[key]
    if (!month) {
      return
    }

    const score = getAssessmentScore(assessment)
    month.count += 1
    if (Number.isFinite(score)) {
      month.scoreTotal += score
      month.scoreCount += 1
    }
  })

  const maxCount = months.reduce((max, month) => Math.max(max, month.count), 0)

  return months.map((month) => ({
    key: month.key,
    label: month.label,
    count: month.count,
    averageScore: month.scoreCount ? Number((month.scoreTotal / month.scoreCount).toFixed(2)) : null,
    percent: maxCount ? Math.round((month.count / maxCount) * 100) : 0
  }))
}

function calculateClassSummaries(allOpenids, profileMap, latestByOpenid, assessmentGroups) {
  const groupMap = {}

  allOpenids.forEach((openid) => {
    const latestAssessment = latestByOpenid[openid]
    const previousAssessment = assessmentGroups[openid]?.[1] || null
    const profile = getProfilePayload(profileMap[openid] || latestAssessment || {})
    const major = profile.major || '未填写专业'
    const className = profile.className || '未填写班级'
    const key = `${major}::${className}`
    const score = getAssessmentScore(latestAssessment)

    if (!groupMap[key]) {
      groupMap[key] = {
        key,
        major,
        className,
        studentCount: 0,
        assessedCount: 0,
        scoreTotal: 0,
        scoreCount: 0,
        lowCount: 0,
        focusCount: 0
      }
    }

    const group = groupMap[key]
    group.studentCount += 1

    if (latestAssessment) {
      group.assessedCount += 1
      if (Number.isFinite(score)) {
        group.scoreTotal += score
        group.scoreCount += 1
      }

      if (getFocusReasonItems(latestAssessment, previousAssessment, '').length) {
        group.focusCount += 1
      }

      if (Number.isFinite(score) && score < MEDIUM_SCORE_THRESHOLD) {
        group.lowCount += 1
      }
    }
  })

  return Object.values(groupMap)
    .map((group) => ({
      ...group,
      averageScore: group.scoreCount ? Number((group.scoreTotal / group.scoreCount).toFixed(2)) : null,
      assessedRate: group.studentCount ? Math.round((group.assessedCount / group.studentCount) * 100) : 0
    }))
    .sort((previous, next) => {
      return (
        next.focusCount - previous.focusCount ||
        (previous.averageScore ?? 999) - (next.averageScore ?? 999)
      )
    })
    .slice(0, 8)
}

function calculateReasonDistribution(studentRows = []) {
  const reasonCounts = REASON_META.reduce((result, reason) => {
    result[reason.key] = { ...reason, count: 0, percent: 0 }
    return result
  }, {})

  studentRows.forEach((student) => {
    ;(student.reasonKeys || []).forEach((key) => {
      if (reasonCounts[key]) {
        reasonCounts[key].count += 1
      }
    })
  })

  return calculateDistribution(Object.values(reasonCounts), [])
}

exports.main = async () => {
  const wxContext = cloud.getWXContext()
  const teacher = await ensureTeacher(wxContext.OPENID || '')

  if (!teacher) {
    return {
      ok: false,
      authorized: false,
      message: '当前账号暂无教师端访问权限'
    }
  }

  const [profileResult, assessmentResult, profileCountResult, assessmentCountResult] = await Promise.all([
    db.collection(PROFILES_COLLECTION).orderBy('updatedAt', 'desc').limit(100).get(),
    db.collection(ASSESSMENTS_COLLECTION).orderBy('generatedAt', 'desc').limit(1000).get(),
    db.collection(PROFILES_COLLECTION).count(),
    db.collection(ASSESSMENTS_COLLECTION).count()
  ])
  const profiles = profileResult.data || []
  const assessments = assessmentResult.data || []
  const profileMap = buildProfileMap(profiles)
  const assessmentGroups = groupAssessmentsByOpenid(assessments)
  const latestByOpenid = getLatestAssessmentsByOpenid(assessmentGroups)
  const allOpenids = Array.from(new Set([...Object.keys(profileMap), ...Object.keys(latestByOpenid)]))
  const latestAssessments = Object.values(latestByOpenid).filter(Boolean)
  const latestAssessment = [...latestAssessments].sort((previous, next) => {
    return getAssessmentTime(next) - getAssessmentTime(previous)
  })[0] || null
  const levelCounts = { high: 0, medium: 0, low: 0, no_assessment: 0 }
  const focusCounts = DIMENSION_META.reduce((result, dimension) => {
    result[dimension.key] = { dimensionKey: dimension.key, dimensionName: dimension.name, count: 0 }
    return result
  }, {})

  allOpenids.forEach((openid) => {
    const assessment = latestByOpenid[openid]
    const score = getAssessmentScore(assessment)
    const level = getScoreLevel(score)
    levelCounts[level.key] = (levelCounts[level.key] || 0) + 1

    if (assessment) {
      const focusDimension = getFocusDimension(assessment)
      if (focusDimension.key) {
        if (!focusCounts[focusDimension.key]) {
          focusCounts[focusDimension.key] = {
            dimensionKey: focusDimension.key,
            dimensionName: focusDimension.name,
            count: 0
          }
        }
        focusCounts[focusDimension.key].count += 1
      }
    }
  })

  const focusDistribution = calculateDistribution(Object.values(focusCounts), [])
  const topFocusDimension = focusDistribution
    .filter((item) => item.count > 0)
    .sort((previous, next) => next.count - previous.count)[0]
  const focusConcentrated =
    topFocusDimension && latestAssessments.length
      ? topFocusDimension.count / latestAssessments.length >= 0.5
      : false
  const focusStudentRows = allOpenids
    .map((openid) => {
      const latest = latestByOpenid[openid]
      const previous = assessmentGroups[openid]?.[1] || null
      const reasonItems = getFocusReasonItems(latest, previous, focusConcentrated ? topFocusDimension.dimensionKey : '')
      const profile = getProfilePayload(profileMap[openid] || latest || {})
      const focusDimension = getFocusDimension(latest)

      return {
        openid,
        name: profile.name || '未填写姓名',
        studentId: profile.studentId || '',
        major: profile.major || '',
        className: profile.className || '',
        latestScore: getAssessmentScore(latest),
        latestAssessmentTime: latest ? getAssessmentTime(latest) : null,
        focusDimensionName: focusDimension.name || '',
        reasonKeys: reasonItems.map((reason) => reason.key),
        reasons: reasonItems.map((reason) => reason.label)
      }
    })
    .filter((student) => student.reasons.length)
    .sort((previous, next) => {
      const previousScore = Number.isFinite(previous.latestScore) ? previous.latestScore : 999
      const nextScore = Number.isFinite(next.latestScore) ? next.latestScore : 999
      return previousScore - nextScore
    })
  const focusStudents = focusStudentRows.slice(0, 8)
  const validLatestScores = latestAssessments
    .map(getAssessmentScore)
    .filter((score) => Number.isFinite(score))
  const averageLatestScore = validLatestScores.length
    ? Number((validLatestScores.reduce((sum, score) => sum + score, 0) / validLatestScores.length).toFixed(2))
    : null
  const lowLevelStudentCount = allOpenids.filter((openid) => {
    return getScoreLevel(getAssessmentScore(latestByOpenid[openid])).key === 'low'
  }).length
  const totalStudentCount = Math.max(profileCountResult.total || 0, allOpenids.length)
  const assessedStudentCount = Object.keys(latestByOpenid).length

  return {
    ok: true,
    authorized: true,
    dashboard: {
      studentCount: totalStudentCount,
      assessmentCount: assessmentCountResult.total || assessments.length,
      assessedStudentCount,
      unassessedStudentCount: Math.max(0, totalStudentCount - assessedStudentCount),
      assessedRate: totalStudentCount ? Math.round((assessedStudentCount / totalStudentCount) * 100) : 0,
      averageLatestScore,
      lowLevelStudentCount,
      focusStudentCount: focusStudentRows.length,
      latestAssessmentTime: latestAssessment ? getAssessmentTime(latestAssessment) : null,
      scoreDistribution: calculateDistribution([
        { levelKey: 'high', levelLabel: '高水平', count: levelCounts.high },
        { levelKey: 'medium', levelLabel: '中水平', count: levelCounts.medium },
        { levelKey: 'low', levelLabel: '低水平', count: levelCounts.low },
        { levelKey: 'no_assessment', levelLabel: '未测评', count: levelCounts.no_assessment }
      ], []),
      dimensionAverages: calculateDimensionAverages(latestAssessments),
      focusDistribution,
      reasonDistribution: calculateReasonDistribution(focusStudentRows),
      recentTrend: calculateRecentTrend(assessments),
      classSummaries: calculateClassSummaries(allOpenids, profileMap, latestByOpenid, assessmentGroups),
      focusStudents
    }
  }
}

const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const TEACHERS_COLLECTION = 'teachers'
const PROFILES_COLLECTION = 'student_profiles'
const ASSESSMENTS_COLLECTION = 'assessments'
const MEDIUM_SCORE_THRESHOLD = 2.6
const LOW_DIMENSION_THRESHOLD = 2.6
const DECLINE_THRESHOLD = -0.4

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

function getProfilePayload(record = {}) {
  return record.profile && typeof record.profile === 'object' ? record.profile : record
}

function getAssessmentTime(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)
  return assessmentPayload.generatedAt || assessmentPayload.submittedAt || assessmentPayload.clientSubmittedAt || 0
}

function getAssessmentScore(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)
  return normalizeScore(assessmentPayload.summary && assessmentPayload.summary.averageScore)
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

function getFocusDimensionName(assessment = {}) {
  const assessmentPayload = normalizeAssessmentPayload(assessment)

  return (
    assessmentPayload.corePainPoint?.dimensionName ||
    assessmentPayload.lowestDimension?.dimensionName ||
    assessmentPayload.assessment?.corePainPoint?.dimensionName ||
    ''
  )
}

function getFocusReasons(latestAssessment, previousAssessment) {
  if (!latestAssessment) {
    return []
  }

  const reasons = []
  const latestScore = getAssessmentScore(latestAssessment)
  const previousScore = getAssessmentScore(previousAssessment)
  const lowDimension = getDimensionItems(latestAssessment)
    .map((dimension) => ({
      dimensionName: dimension.dimensionName || dimension.name || '未命名维度',
      score: normalizeScore(dimension.averageScore)
    }))
    .filter((dimension) => Number.isFinite(dimension.score))
    .sort((previous, next) => previous.score - next.score)[0]

  if (Number.isFinite(latestScore) && latestScore < MEDIUM_SCORE_THRESHOLD) {
    reasons.push('综合水平偏低')
  }

  if (lowDimension && lowDimension.score < LOW_DIMENSION_THRESHOLD) {
    reasons.push(`${lowDimension.dimensionName}得分偏低`)
  }

  if (Number.isFinite(latestScore) && Number.isFinite(previousScore)) {
    const delta = Number((latestScore - previousScore).toFixed(2))
    if (delta <= DECLINE_THRESHOLD) {
      reasons.push('最近两次测评下降')
    }
  }

  return Array.from(new Set(reasons))
}

function createHistoryItem(assessment = {}) {
  return {
    id: assessment._id || assessment.localAssessmentId || '',
    generatedAt: getAssessmentTime(assessment),
    averageScore: getAssessmentScore(assessment),
    focusDimensionName: getFocusDimensionName(assessment),
    completed: Boolean(assessment.completed)
  }
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext()
  const teacher = await ensureTeacher(wxContext.OPENID || '')

  if (!teacher) {
    return {
      ok: false,
      authorized: false,
      message: '当前账号暂无教师端访问权限'
    }
  }

  const studentOpenid = String(event.studentOpenid || '').trim()

  if (!studentOpenid) {
    return {
      ok: false,
      authorized: true,
      message: '缺少学生标识'
    }
  }

  const [profileResult, assessmentResult] = await Promise.all([
    db.collection(PROFILES_COLLECTION).where({ openid: studentOpenid }).limit(1).get(),
    db.collection(ASSESSMENTS_COLLECTION).where({ openid: studentOpenid }).orderBy('generatedAt', 'desc').limit(20).get()
  ])
  const profileRecord = profileResult.data && profileResult.data[0]
  const assessments = assessmentResult.data || []
  const latestAssessment = assessments[0] || null
  const previousAssessment = assessments[1] || null
  const profile = getProfilePayload(profileRecord || latestAssessment || {})

  return {
    ok: true,
    authorized: true,
    student: {
      openid: studentOpenid,
      profile,
      profileUpdatedAt: profileRecord?.updatedAt || null,
      latestAssessment,
      previousAssessment,
      focusReasons: getFocusReasons(latestAssessment, previousAssessment),
      history: assessments.map(createHistoryItem)
    }
  }
}

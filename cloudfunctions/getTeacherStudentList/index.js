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

const DIMENSION_META = [
  { key: 'behavior_control', name: '学业行为自控' },
  { key: 'achievement_value', name: '学业成就价值' },
  { key: 'ability_perception', name: '学业能力知觉' },
  { key: 'emotional_experience', name: '学业情感体验' }
]

const RECENT_RANGES = [
  { value: 'all', label: '全部时间' },
  { value: '7d', label: '近7天' },
  { value: '30d', label: '近30天' },
  { value: '90d', label: '近90天' },
  { value: 'no_assessment', label: '尚未测评' }
]

const FOCUS_STATUS_OPTIONS = [
  { value: 'all', label: '全部关注状态' },
  { value: 'has_focus_reason', label: '有建议关注' },
  { value: 'no_focus_reason', label: '暂无建议关注' }
]

const ASSESSMENT_STAGE_OPTIONS = [
  { value: 'all', label: '全部测评状态' },
  { value: 'none', label: '未测评' },
  { value: 'once', label: '仅测一次' },
  { value: 'retested', label: '已复测' }
]

const SCORE_RANGE_OPTIONS = [
  { value: 'all', label: '全部分数' },
  { value: 'lt_2_6', label: '低于2.6' },
  { value: '2_6_to_3_8', label: '2.6-3.8' },
  { value: 'gte_3_8', label: '3.8及以上' }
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

function buildProfileMap(profiles = []) {
  return profiles.reduce((result, profileRecord) => {
    const openid = profileRecord.openid || profileRecord._openid || ''
    if (openid) {
      result[openid] = profileRecord
    }
    return result
  }, {})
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
      ...getDimensionMeta(dimension),
      score: normalizeScore(dimension.averageScore)
    }))
    .filter((dimension) => Number.isFinite(dimension.score))
    .sort((previous, next) => previous.score - next.score)[0]

  if (Number.isFinite(latestScore) && latestScore < MEDIUM_SCORE_THRESHOLD) {
    reasons.push('综合水平偏低')
  }

  if (lowDimension && lowDimension.score < LOW_DIMENSION_THRESHOLD) {
    reasons.push(`${lowDimension.name}得分偏低`)
  }

  if (Number.isFinite(latestScore) && Number.isFinite(previousScore)) {
    const delta = Number((latestScore - previousScore).toFixed(2))
    if (delta <= DECLINE_THRESHOLD) {
      reasons.push('最近两次测评下降')
    }
  }

  return Array.from(new Set(reasons))
}

function createStudentListItem(openid, profileRecord, assessments = []) {
  const latestAssessment = assessments[0] || null
  const previousAssessment = assessments[1] || null
  const profile = getProfilePayload(profileRecord || latestAssessment || {})
  const latestScore = getAssessmentScore(latestAssessment)
  const level = getScoreLevel(latestScore)
  const focusDimension = getFocusDimension(latestAssessment)

  return {
    openid,
    name: profile.name || '未填写姓名',
    studentId: profile.studentId || '',
    school: profile.school || '',
    major: profile.major || '',
    className: profile.className || '',
    latestScore,
    levelKey: level.key,
    levelLabel: level.label,
    latestAssessmentTime: latestAssessment ? getAssessmentTime(latestAssessment) : null,
    focusDimensionKey: focusDimension.key,
    focusDimensionName: latestAssessment ? focusDimension.name : '',
    hasAssessment: Boolean(latestAssessment),
    assessmentCount: assessments.length,
    hasTrend: assessments.length >= 2,
    focusReasons: getFocusReasons(latestAssessment, previousAssessment)
  }
}

function sanitizeFilters(filters = {}) {
  return {
    search: String(filters.search || '').trim().toLowerCase(),
    school: String(filters.school || '').trim(),
    major: String(filters.major || '').trim(),
    className: String(filters.className || '').trim(),
    levelKey: String(filters.levelKey || '').trim(),
    focusDimensionKey: String(filters.focusDimensionKey || '').trim(),
    recentRange: String(filters.recentRange || 'all').trim() || 'all',
    focusStatus: String(filters.focusStatus || 'all').trim() || 'all',
    assessmentStage: String(filters.assessmentStage || 'all').trim() || 'all',
    scoreRange: String(filters.scoreRange || 'all').trim() || 'all'
  }
}

function isInRecentRange(timestamp, recentRange) {
  if (recentRange === 'all') {
    return true
  }

  if (recentRange === 'no_assessment') {
    return !timestamp
  }

  if (!timestamp) {
    return false
  }

  const dayCount = recentRange === '7d' ? 7 : recentRange === '30d' ? 30 : recentRange === '90d' ? 90 : 0
  if (!dayCount) {
    return true
  }

  return Date.now() - Number(timestamp) <= dayCount * 24 * 60 * 60 * 1000
}

function applyFilters(students, filters) {
  return students.filter((student) => {
    if (filters.search) {
      const searchText = `${student.name} ${student.studentId}`.toLowerCase()
      if (!searchText.includes(filters.search)) {
        return false
      }
    }

    if (filters.major && student.major !== filters.major) {
      return false
    }

    if (filters.school && student.school !== filters.school) {
      return false
    }

    if (filters.className && student.className !== filters.className) {
      return false
    }

    if (filters.levelKey && student.levelKey !== filters.levelKey) {
      return false
    }

    if (filters.focusDimensionKey) {
      if (filters.focusDimensionKey === 'no_focus') {
        if (student.focusDimensionKey) {
          return false
        }
      } else if (student.focusDimensionKey !== filters.focusDimensionKey) {
        return false
      }
    }

    if (filters.focusStatus === 'has_focus_reason' && !student.focusReasons.length) {
      return false
    }

    if (filters.focusStatus === 'no_focus_reason' && student.focusReasons.length) {
      return false
    }

    if (filters.assessmentStage === 'none' && student.assessmentCount !== 0) {
      return false
    }

    if (filters.assessmentStage === 'once' && student.assessmentCount !== 1) {
      return false
    }

    if (filters.assessmentStage === 'retested' && student.assessmentCount < 2) {
      return false
    }

    if (filters.scoreRange && filters.scoreRange !== 'all') {
      const score = normalizeScore(student.latestScore)
      if (filters.scoreRange === 'lt_2_6' && !(Number.isFinite(score) && score < MEDIUM_SCORE_THRESHOLD)) {
        return false
      }
      if (filters.scoreRange === '2_6_to_3_8' && !(Number.isFinite(score) && score >= MEDIUM_SCORE_THRESHOLD && score < HIGH_SCORE_THRESHOLD)) {
        return false
      }
      if (filters.scoreRange === 'gte_3_8' && !(Number.isFinite(score) && score >= HIGH_SCORE_THRESHOLD)) {
        return false
      }
    }

    return isInRecentRange(student.latestAssessmentTime, filters.recentRange)
  })
}

function buildFilterOptions(students = []) {
  const schools = Array.from(new Set(students.map((student) => student.school).filter(Boolean))).sort()
  const majors = Array.from(new Set(students.map((student) => student.major).filter(Boolean))).sort()
  const classNames = Array.from(new Set(students.map((student) => student.className).filter(Boolean))).sort()

  return {
    schools,
    majors,
    classNames,
    levels: [
      { value: '', label: '全部水平' },
      { value: 'high', label: '高水平' },
      { value: 'medium', label: '中水平' },
      { value: 'low', label: '低水平' },
      { value: 'no_assessment', label: '未测评' }
    ],
    focusDimensions: [
      { value: '', label: '全部维度' },
      ...DIMENSION_META.map((dimension) => ({
        value: dimension.key,
        label: dimension.name
      })),
      { value: 'no_focus', label: '暂无关注维度' }
    ],
    recentRanges: RECENT_RANGES,
    focusStatuses: FOCUS_STATUS_OPTIONS,
    assessmentStages: ASSESSMENT_STAGE_OPTIONS,
    scoreRanges: SCORE_RANGE_OPTIONS
  }
}

function escapeCsvValue(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function formatCsvTime(timestamp) {
  if (!timestamp) {
    return ''
  }

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

function buildStudentCsv(students = []) {
  const headers = [
    '姓名',
    '学号',
    '学校',
    '专业',
    '班级',
    '综合均分',
    '综合水平',
    '最近测评时间',
    '测评次数',
    '当前首要关注维度',
    '建议关注原因'
  ]
  const rows = students.map((student) => [
    student.name,
    student.studentId,
    student.school,
    student.major,
    student.className,
    Number.isFinite(student.latestScore) ? student.latestScore.toFixed(2) : '',
    student.levelLabel,
    formatCsvTime(student.latestAssessmentTime),
    student.assessmentCount,
    student.focusDimensionName,
    student.focusReasons.join('；')
  ])

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(','))
    .join('\r\n')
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

  const [profileResult, assessmentResult] = await Promise.all([
    db.collection(PROFILES_COLLECTION).orderBy('updatedAt', 'desc').limit(100).get(),
    db.collection(ASSESSMENTS_COLLECTION).orderBy('generatedAt', 'desc').limit(1000).get()
  ])
  const profiles = profileResult.data || []
  const assessments = assessmentResult.data || []
  const profileMap = buildProfileMap(profiles)
  const assessmentGroups = groupAssessmentsByOpenid(assessments)
  Object.keys(assessmentGroups).forEach((openid) => {
    assessmentGroups[openid].sort((previous, next) => getAssessmentTime(next) - getAssessmentTime(previous))
  })

  const allOpenids = Array.from(new Set([...Object.keys(profileMap), ...Object.keys(assessmentGroups)]))
  const allStudents = allOpenids
    .map((openid) => createStudentListItem(openid, profileMap[openid], assessmentGroups[openid] || []))
    .sort((previousItem, nextItem) => {
      return (nextItem.latestAssessmentTime || 0) - (previousItem.latestAssessmentTime || 0)
    })
  const filters = sanitizeFilters(event.filters || {})

  const filteredStudents = applyFilters(allStudents, filters)
  const response = {
    ok: true,
    authorized: true,
    filters,
    filterOptions: buildFilterOptions(allStudents),
    totalCount: allStudents.length,
    filteredCount: filteredStudents.length,
    students: filteredStudents
  }

  if (event.exportCsv === true) {
    const now = new Date()
    const filename = `teacher-students-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}.csv`
    return {
      ...response,
      filename,
      csvContent: filteredStudents.length ? buildStudentCsv(filteredStudents) : ''
    }
  }

  return response
}

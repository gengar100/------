const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const COLLECTION_NAME = 'assessments'

function sanitize(value) {
  if (value === undefined || typeof value === 'function') {
    return undefined
  }

  if (value === null || typeof value !== 'object') {
    return value
  }

  if (Array.isArray(value)) {
    return value.map(sanitize).filter((item) => item !== undefined)
  }

  return Object.keys(value).reduce((result, key) => {
    const nextValue = sanitize(value[key])
    if (nextValue !== undefined) {
      result[key] = nextValue
    }
    return result
  }, {})
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (!openid) {
    throw new Error('OPENID_MISSING')
  }

  const assessment = sanitize(event.assessment || {})
  const session = sanitize(event.session || {})
  const now = Date.now()
  const localAssessmentId = event.localAssessmentId || assessment.assessmentId || ''
  const addResult = await db.collection(COLLECTION_NAME).add({
    data: sanitize({
      openid,
      appid: wxContext.APPID || '',
      unionid: wxContext.UNIONID || '',
      studentScope: session.storageScope || '',
      sessionSource: session.source || '',
      localAssessmentId,
      questionnaireId: assessment.questionnaireId || '',
      generatedAt: assessment.generatedAt || now,
      submittedAt: now,
      clientSubmittedAt: event.clientSubmittedAt || null,
      completed: Boolean(assessment.completed),
      answeredCount: Number(assessment.answeredCount || 0),
      profile: assessment.profile || {},
      answers: assessment.answers || {},
      summary: assessment.summary || {},
      dimensions: assessment.dimensions || {},
      dimensionsList: assessment.dimensionsList || [],
      highestDimension: assessment.highestDimension || null,
      lowestDimension: assessment.lowestDimension || null,
      corePainPoint: assessment.corePainPoint || null,
      radarChartData: assessment.radarChartData || null,
      assessment
    })
  })

  return {
    ok: true,
    action: 'created',
    id: addResult._id
  }
}

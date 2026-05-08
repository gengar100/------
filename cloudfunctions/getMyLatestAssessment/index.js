const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const COLLECTION_NAME = 'assessments'

function getAssessmentTime(assessment = {}) {
  return assessment.generatedAt || assessment.submittedAt || assessment.clientSubmittedAt || 0
}

exports.main = async () => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (!openid) {
    return {
      ok: false,
      hasAssessment: false,
      message: 'OPENID_MISSING'
    }
  }

  const result = await db
    .collection(COLLECTION_NAME)
    .where({ openid })
    .orderBy('generatedAt', 'desc')
    .limit(1)
    .get()
  const assessment = result.data && result.data.length ? result.data[0] : null

  return {
    ok: true,
    hasAssessment: Boolean(assessment),
    assessment,
    latestAssessmentTime: assessment ? getAssessmentTime(assessment) : null
  }
}

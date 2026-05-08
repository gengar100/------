const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const COLLECTION_NAME = 'student_profiles'

exports.main = async () => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (!openid) {
    return {
      ok: false,
      hasProfile: false,
      message: 'OPENID_MISSING'
    }
  }

  const result = await db
    .collection(COLLECTION_NAME)
    .where({ openid })
    .orderBy('updatedAt', 'desc')
    .limit(1)
    .get()
  const record = result.data && result.data.length ? result.data[0] : null

  return {
    ok: true,
    hasProfile: Boolean(record),
    profile: record?.profile || null,
    updatedAt: record?.updatedAt || null
  }
}

const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const COLLECTION_NAME = 'student_profiles'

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

function normalizeProfile(profile = {}) {
  return sanitize({
    name: profile.name || '',
    studentId: profile.studentId || '',
    school: profile.school || '',
    major: profile.major || '',
    className: profile.className || '',
    isOnlyChild: profile.isOnlyChild || '',
    personalityType: profile.personalityType || '',
    monthlyAllowance: profile.monthlyAllowance || '',
    gender: profile.gender || ''
  })
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (!openid) {
    throw new Error('OPENID_MISSING')
  }

  const profile = normalizeProfile(event.profile || {})
  const session = sanitize(event.session || {})
  const now = Date.now()
  const collection = db.collection(COLLECTION_NAME)
  const baseData = sanitize({
    openid,
    appid: wxContext.APPID || '',
    unionid: wxContext.UNIONID || '',
    studentScope: session.storageScope || '',
    sessionSource: session.source || '',
    profile,
    updatedAt: now,
    clientSavedAt: event.clientSavedAt || null
  })

  const existing = await collection.where({ openid }).limit(1).get()

  if (existing.data && existing.data.length) {
    const docId = existing.data[0]._id
    await collection.doc(docId).update({
      data: baseData
    })

    return {
      ok: true,
      action: 'updated',
      id: docId
    }
  }

  const addResult = await collection.add({
    data: {
      ...baseData,
      createdAt: now
    }
  })

  return {
    ok: true,
    action: 'created',
    id: addResult._id
  }
}

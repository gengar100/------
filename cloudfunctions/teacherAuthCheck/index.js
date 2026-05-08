const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const TEACHERS_COLLECTION = 'teachers'

function isTeacherEnabled(teacher) {
  if (!teacher) {
    return false
  }

  if (teacher.enabled === false || teacher.active === false || teacher.status === 'disabled') {
    return false
  }

  return true
}

async function findTeacher(openid) {
  const result = await db.collection(TEACHERS_COLLECTION).where({ openid }).limit(1).get()
  return result.data && result.data.length ? result.data[0] : null
}

exports.main = async () => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (!openid) {
    return {
      ok: false,
      authorized: false,
      message: '当前账号暂无教师端访问权限'
    }
  }

  const teacher = await findTeacher(openid)
  const authorized = isTeacherEnabled(teacher)

  return {
    ok: true,
    authorized,
    openid,
    teacher: authorized
      ? {
          name: teacher.name || '教师',
          role: teacher.role || 'teacher'
        }
      : null,
    message: authorized ? '教师身份已验证' : '当前账号暂无教师端访问权限'
  }
}

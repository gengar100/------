export const STUDENT_ROUTES = Object.freeze({
  login: 'pages/login/index',
  profile: 'pages/profile/index',
  questionnaireIntro: 'pages/questionnaire-intro/index',
  questionnaire: 'pages/questionnaire/index',
  result: 'pages/result/index',
  study: 'pages/study/index',
  compare: 'pages/compare/index'
})

export const TEACHER_ROUTES = Object.freeze({
  auth: 'pages/teacher/auth/index',
  dashboard: 'pages/teacher/dashboard/index',
  students: 'pages/teacher/students/index',
  studentDetail: 'pages/teacher/student-detail/index'
})

export function withLeadingSlash(path) {
  return path.startsWith('/') ? path : `/${path}`
}

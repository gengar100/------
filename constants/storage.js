export const STORAGE_KEYS = Object.freeze({
  // 当前学生端 P0 主链路使用的本地存储 key：
  // 1. session：本地登录态
  // 2. profileDraft：个人信息草稿
  // 3. questionnaireDraft：问卷作答草稿
  // 4. latestAssessment：最近一次测评结果
  // 5. assessmentHistory：本地历史结果占位，后续会由云开发方案接管
  // 6. studyGoal：当前学习目标
  // 7. studyRecords：学习记录列表
  session: 'student-session',
  profileDraft: 'student-profile-draft',
  questionnaireDraft: 'questionnaire-draft',
  latestAssessment: 'latest-assessment',
  assessmentHistory: 'assessment-history',
  studyGoal: 'study-goal',
  studyRecords: 'study-records'
})

const DEFAULT_STORAGE_SCOPE = 'anonymous'

export function createStudentScopedStorageKey(key, scopeId = DEFAULT_STORAGE_SCOPE) {
  const normalizedScope = String(scopeId || DEFAULT_STORAGE_SCOPE).trim() || DEFAULT_STORAGE_SCOPE
  return `${key}::${normalizedScope}`
}

export function getStudentScopedStorageKeys(scopeId) {
  return [
    STORAGE_KEYS.profileDraft,
    STORAGE_KEYS.questionnaireDraft,
    STORAGE_KEYS.latestAssessment,
    STORAGE_KEYS.assessmentHistory,
    STORAGE_KEYS.studyGoal,
    STORAGE_KEYS.studyRecords
  ].map((key) => createStudentScopedStorageKey(key, scopeId))
}

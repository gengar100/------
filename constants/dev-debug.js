const isProduction = process.env.NODE_ENV === 'production'

export const DEV_DEBUG_CONFIG = Object.freeze({
  // 调试能力默认隐藏，不在正式登录界面直接暴露。
  enabled: !isProduction,
  trigger: 'longpress-hero-or-tap-brand-5-times',
  storageScope: 'debug-student',
  sampleProfile: Object.freeze({
    name: '调试同学',
    studentId: '20260001',
    school: '示例大学',
    major: '计算机科学与技术',
    className: '计科 1 班',
    isOnlyChild: '否',
    personalityType: '内向',
    monthlyAllowance: '1500',
    gender: '女'
  })
})

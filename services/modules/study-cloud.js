function createPendingCloudStudyError() {
  return new Error('study 模块云开发接口尚未接入，当前请继续使用本地实现层。')
}

export function getStudyGoal() {
  // 未来这里会替换为云数据库中的当前学习目标读取逻辑。
  throw createPendingCloudStudyError()
}

export function saveStudyGoal() {
  // 未来这里会替换为云函数或云数据库中的学习目标保存逻辑。
  throw createPendingCloudStudyError()
}

export function getStudyRecords() {
  // 未来这里会替换为云数据库中的学习记录列表读取逻辑。
  throw createPendingCloudStudyError()
}

export function appendStudyRecord() {
  // 未来这里会替换为云函数或云数据库中的学习记录写入逻辑。
  throw createPendingCloudStudyError()
}

export function saveStudyContent() {
  // 未来这里会替换为统一的云开发保存入口。
  throw createPendingCloudStudyError()
}

import * as localStudyService from '@/services/modules/study-local'
import * as cloudStudyService from '@/services/modules/study-cloud'

const STUDY_SERVICE_MODE = 'local'

function getStudyService() {
  // 当前学生端学习目标 / 学习记录模块统一走本地实现。
  // 后续接入云开发时，只需要把这里切换到 cloud，页面调用方式可继续沿用当前对外接口。
  if (STUDY_SERVICE_MODE === 'cloud') {
    return cloudStudyService
  }

  return localStudyService
}

export function getStudyServiceMode() {
  return STUDY_SERVICE_MODE
}

export function getStudyGoal() {
  return getStudyService().getStudyGoal()
}

export function getStudyGuidance(routeParams) {
  if (typeof getStudyService().getStudyGuidance === 'function') {
    return getStudyService().getStudyGuidance(routeParams)
  }

  return localStudyService.getStudyGuidance(routeParams)
}

export function saveStudyGoal(goalText, options) {
  return getStudyService().saveStudyGoal(goalText, options)
}

export function getStudyRecords() {
  return getStudyService().getStudyRecords()
}

export function appendStudyRecord(content, options) {
  return getStudyService().appendStudyRecord(content, options)
}

export function saveStudyContent(payload) {
  return getStudyService().saveStudyContent(payload)
}

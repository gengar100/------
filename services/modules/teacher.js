import {
  checkTeacherAuth,
  exportTeacherStudentCsv,
  getTeacherDashboard,
  getTeacherStudentDetail,
  getTeacherStudentList
} from '@/services/modules/teacher-cloud'
import { isH5Runtime } from '@/services/cloud/wechat-cloud'

const H5_TEACHER_UNAVAILABLE_MESSAGE = '教师端云数据功能暂支持小程序端，H5 第一阶段仅保证页面不报错。'

function createH5TeacherUnavailableResult(overrides = {}) {
  return {
    ok: false,
    authorized: false,
    platform: 'h5',
    unavailableReason: 'h5-cloud-unavailable',
    message: H5_TEACHER_UNAVAILABLE_MESSAGE,
    ...overrides
  }
}

export async function fetchTeacherAuth() {
  if (isH5Runtime()) {
    return createH5TeacherUnavailableResult()
  }

  return checkTeacherAuth()
}

export async function fetchTeacherDashboard() {
  if (isH5Runtime()) {
    return createH5TeacherUnavailableResult({
      dashboard: {
        studentCount: 0,
        assessmentCount: 0,
        assessedStudentCount: 0,
        unassessedStudentCount: 0,
        assessedRate: 0,
        averageLatestScore: null,
        lowLevelStudentCount: 0,
        focusStudentCount: 0,
        latestAssessmentTime: null,
        scoreDistribution: [],
        dimensionAverages: [],
        focusDistribution: [],
        reasonDistribution: [],
        recentTrend: [],
        classSummaries: [],
        focusStudents: []
      }
    })
  }

  return getTeacherDashboard()
}

export async function fetchTeacherStudentList(filters) {
  if (isH5Runtime()) {
    return createH5TeacherUnavailableResult({
      filters,
      students: [],
      totalCount: 0,
      filteredCount: 0,
      filterOptions: {}
    })
  }

  return getTeacherStudentList(filters)
}

export async function fetchTeacherStudentCsv(filters) {
  if (isH5Runtime()) {
    return createH5TeacherUnavailableResult({
      filters,
      filename: '',
      csvContent: ''
    })
  }

  return exportTeacherStudentCsv(filters)
}

export async function fetchTeacherStudentDetail(studentOpenid) {
  if (isH5Runtime()) {
    return createH5TeacherUnavailableResult({
      studentOpenid,
      student: null
    })
  }

  return getTeacherStudentDetail(studentOpenid)
}

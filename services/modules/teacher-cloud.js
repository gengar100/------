import { callWechatCloudFunction } from '@/services/cloud/wechat-cloud'

function unwrapCloudResult(response) {
  return response?.result || response || {}
}

export async function checkTeacherAuth() {
  return unwrapCloudResult(await callWechatCloudFunction('teacherAuthCheck'))
}

export async function getTeacherDashboard() {
  return unwrapCloudResult(await callWechatCloudFunction('getTeacherDashboard'))
}

export async function getTeacherStudentList(filters = {}) {
  return unwrapCloudResult(await callWechatCloudFunction('getTeacherStudentList', {
    filters
  }))
}

export async function exportTeacherStudentCsv(filters = {}) {
  return unwrapCloudResult(await callWechatCloudFunction('getTeacherStudentList', {
    filters,
    exportCsv: true
  }))
}

export async function getTeacherStudentDetail(studentOpenid) {
  return unwrapCloudResult(await callWechatCloudFunction('getTeacherStudentDetail', {
    studentOpenid
  }))
}

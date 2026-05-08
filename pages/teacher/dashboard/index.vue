<template>
  <SaharaFrame :fallback-route="STUDENT_ROUTES.profile">
    <view class="app-page teacher-page">
      <view class="app-shell">
        <view class="teacher-page-head">
          <view>
            <text class="teacher-eyebrow">教师端</text>
            <text class="teacher-title">测评数据概览</text>
          </view>
          <button class="teacher-refresh-button" :disabled="loading" @click="loadDashboard">
            刷新
          </button>
        </view>

        <view v-if="errorMessage" class="app-card teacher-error-card">
          <text class="app-card-title">{{ errorTitle }}</text>
          <text class="app-card-text">{{ errorMessage }}</text>
          <button class="app-button app-button-secondary" @click="loadDashboard">
            重新加载
          </button>
        </view>

        <template v-else>
          <view class="teacher-stat-grid">
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">学生总数</text>
              <text class="teacher-stat-value">{{ dashboard.studentCount }}</text>
            </view>
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">测评记录</text>
              <text class="teacher-stat-value">{{ dashboard.assessmentCount }}</text>
            </view>
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">已测评学生</text>
              <text class="teacher-stat-value">{{ dashboard.assessedStudentCount }}</text>
            </view>
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">最近测评</text>
              <text class="teacher-stat-time">{{ formatTime(dashboard.latestAssessmentTime) }}</text>
            </view>
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">建议关注</text>
              <text class="teacher-stat-value">{{ dashboard.focusStudentCount }}</text>
            </view>
            <view class="teacher-stat-card">
              <text class="teacher-stat-label">低水平学生</text>
              <text class="teacher-stat-value">{{ dashboard.lowLevelStudentCount }}</text>
            </view>
          </view>

          <view class="app-card teacher-section-card teacher-coverage-card">
            <view class="teacher-section-head">
              <view>
                <text class="app-card-title">测评覆盖率</text>
                <text class="teacher-card-subtitle">用于判断当前云端样本是否足够支撑班级分析。</text>
              </view>
              <text class="teacher-coverage-value">{{ dashboard.assessedRate || 0 }}%</text>
            </view>
            <view class="teacher-coverage-track">
              <view class="teacher-coverage-fill" :style="{ width: `${dashboard.assessedRate || 0}%` }"></view>
            </view>
            <view class="teacher-coverage-grid">
              <view class="teacher-mini-stat">
                <text class="teacher-mini-value">{{ dashboard.assessedStudentCount }}</text>
                <text class="teacher-mini-label">已测评</text>
              </view>
              <view class="teacher-mini-stat">
                <text class="teacher-mini-value">{{ dashboard.unassessedStudentCount }}</text>
                <text class="teacher-mini-label">未测评</text>
              </view>
              <view class="teacher-mini-stat">
                <text class="teacher-mini-value">{{ formatScore(dashboard.averageLatestScore) }}</text>
                <text class="teacher-mini-label">最近均分</text>
              </view>
            </view>
          </view>

          <view class="app-card teacher-section-card">
            <view class="teacher-section-head">
              <text class="app-card-title">综合水平分布</text>
              <button class="teacher-link-button" @click="goStudentList">查看列表</button>
            </view>
            <view class="teacher-bar-list">
              <view v-for="item in dashboard.scoreDistribution" :key="item.levelKey" class="teacher-bar-row">
                <view class="teacher-bar-meta">
                  <text class="teacher-bar-label">{{ item.levelLabel }}</text>
                  <text class="teacher-bar-count">{{ item.count }}人 · {{ item.percent }}%</text>
                </view>
                <view class="teacher-bar-track">
                  <view class="teacher-bar-fill" :style="{ width: `${item.percent || 0}%` }"></view>
                </view>
              </view>
            </view>
          </view>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">四维平均分</text>
            <view class="teacher-dimension-average-list">
              <view
                v-for="dimension in dashboard.dimensionAverages"
                :key="dimension.dimensionKey"
                class="teacher-dimension-average-item"
              >
                <view class="teacher-bar-meta">
                  <text class="teacher-bar-label">{{ dimension.dimensionName }}</text>
                  <text class="teacher-bar-count">{{ formatScore(dimension.averageScore) }}</text>
                </view>
                <view class="teacher-bar-track">
                  <view class="teacher-bar-fill" :style="{ width: getScorePercent(dimension.averageScore) }"></view>
                </view>
              </view>
            </view>
          </view>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">首要关注维度分布</text>
            <view v-if="dashboard.focusDistribution.length" class="teacher-focus-grid">
              <view
                v-for="item in dashboard.focusDistribution"
                :key="item.dimensionKey"
                class="teacher-focus-item"
              >
                <text class="teacher-focus-name">{{ item.dimensionName }}</text>
                <text class="teacher-focus-count">{{ item.count }}人</text>
                <text class="teacher-focus-percent">{{ item.percent }}%</text>
              </view>
            </view>
            <text v-else class="app-card-text">暂无可统计的首要关注维度。</text>
          </view>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">建议关注原因分布</text>
            <view v-if="dashboard.reasonDistribution.length" class="teacher-reason-list">
              <view
                v-for="item in dashboard.reasonDistribution"
                :key="item.key"
                class="teacher-reason-row"
              >
                <view class="teacher-bar-meta">
                  <text class="teacher-bar-label">{{ item.label }}</text>
                  <text class="teacher-bar-count">{{ item.count }}人 · {{ item.percent }}%</text>
                </view>
                <view class="teacher-bar-track">
                  <view class="teacher-bar-fill teacher-bar-fill-muted" :style="{ width: `${item.percent || 0}%` }"></view>
                </view>
              </view>
            </view>
            <text v-else class="app-card-text">当前暂无建议关注原因统计。</text>
          </view>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">近六月测评趋势</text>
            <view v-if="dashboard.recentTrend.length" class="teacher-trend-chart">
              <view
                v-for="item in dashboard.recentTrend"
                :key="item.key"
                class="teacher-trend-column"
              >
                <view class="teacher-trend-bar-wrap">
                  <view class="teacher-trend-bar" :style="{ height: `${item.count ? Math.max(8, item.percent || 0) : 0}%` }"></view>
                </view>
                <text class="teacher-trend-count">{{ item.count }}</text>
                <text class="teacher-trend-label">{{ item.label }}</text>
              </view>
            </view>
            <text v-else class="app-card-text">暂无趋势数据。</text>
          </view>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">班级概览</text>
            <view v-if="dashboard.classSummaries.length" class="teacher-class-list">
              <view
                v-for="item in dashboard.classSummaries"
                :key="item.key"
                class="teacher-class-item"
              >
                <view class="teacher-class-head">
                  <view>
                    <text class="teacher-class-name">{{ item.className }}</text>
                    <text class="teacher-class-meta">{{ item.major }}</text>
                  </view>
                  <text class="teacher-score-pill">{{ formatScore(item.averageScore) }}</text>
                </view>
                <view class="teacher-class-metrics">
                  <text class="teacher-class-metric">覆盖率 {{ item.assessedRate }}%</text>
                  <text class="teacher-class-metric">建议关注 {{ item.focusCount }}人</text>
                  <text class="teacher-class-metric">低水平 {{ item.lowCount }}人</text>
                </view>
              </view>
            </view>
            <text v-else class="app-card-text">暂无班级维度数据。</text>
          </view>

          <view class="app-card teacher-section-card">
            <view class="teacher-section-head">
              <text class="app-card-title">建议关注学生</text>
              <button class="teacher-link-button" @click="goStudentList">筛选查看</button>
            </view>
            <view v-if="dashboard.focusStudents.length" class="teacher-focus-student-list">
              <view
                v-for="student in dashboard.focusStudents"
                :key="student.openid"
                class="teacher-focus-student"
                @click="openStudentDetail(student)"
              >
                <view>
                  <text class="teacher-focus-student-name">{{ student.name }}</text>
                  <text class="teacher-focus-student-meta">
                    {{ student.major || '未填写专业' }} · {{ student.className || '未填写班级' }}
                  </text>
                </view>
                <view class="teacher-focus-student-side">
                  <text class="teacher-score-pill">{{ formatScore(student.latestScore) }}</text>
                  <text class="teacher-focus-reason">{{ student.reasons[0] }}</text>
                </view>
              </view>
            </view>
            <text v-else class="app-card-text">当前暂无需要重点提示的学生。</text>
          </view>

          <text v-if="loading" class="app-tip teacher-inline-tip">正在同步云端数据...</text>
        </template>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES, TEACHER_ROUTES, withLeadingSlash } from '@/constants/routes'
import { fetchTeacherDashboard } from '@/services/modules/teacher'

const loading = ref(false)
const errorTitle = ref('数据加载失败')
const errorMessage = ref('')
const dashboard = reactive({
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
})

async function loadDashboard() {
  loading.value = true
  errorMessage.value = ''

  try {
    const result = await fetchTeacherDashboard()

    if (!result.authorized) {
      errorTitle.value = result.unavailableReason === 'h5-cloud-unavailable'
        ? '教师端暂支持小程序端'
        : '当前账号暂无教师端访问权限'
      errorMessage.value = result.message || '当前账号暂无教师端访问权限。'
      return
    }

    Object.assign(dashboard, {
      studentCount: result.dashboard?.studentCount || 0,
      assessmentCount: result.dashboard?.assessmentCount || 0,
      assessedStudentCount: result.dashboard?.assessedStudentCount || 0,
      unassessedStudentCount: result.dashboard?.unassessedStudentCount || 0,
      assessedRate: result.dashboard?.assessedRate || 0,
      averageLatestScore: result.dashboard?.averageLatestScore ?? null,
      lowLevelStudentCount: result.dashboard?.lowLevelStudentCount || 0,
      focusStudentCount: result.dashboard?.focusStudentCount || 0,
      latestAssessmentTime: result.dashboard?.latestAssessmentTime || null,
      scoreDistribution: Array.isArray(result.dashboard?.scoreDistribution)
        ? result.dashboard.scoreDistribution
        : [],
      dimensionAverages: Array.isArray(result.dashboard?.dimensionAverages)
        ? result.dashboard.dimensionAverages
        : [],
      focusDistribution: Array.isArray(result.dashboard?.focusDistribution)
        ? result.dashboard.focusDistribution.filter((item) => item.count > 0)
        : [],
      reasonDistribution: Array.isArray(result.dashboard?.reasonDistribution)
        ? result.dashboard.reasonDistribution.filter((item) => item.count > 0)
        : [],
      recentTrend: Array.isArray(result.dashboard?.recentTrend)
        ? result.dashboard.recentTrend
        : [],
      classSummaries: Array.isArray(result.dashboard?.classSummaries)
        ? result.dashboard.classSummaries
        : [],
      focusStudents: Array.isArray(result.dashboard?.focusStudents)
        ? result.dashboard.focusStudents
        : []
    })
  } catch (error) {
    console.warn('[teacher] 教师首页加载失败', error)
    errorTitle.value = '数据加载失败'
    errorMessage.value = '教师首页数据加载失败，请检查云函数部署和网络状态。'
  } finally {
    loading.value = false
  }
}

function goStudentList() {
  uni.navigateTo({
    url: withLeadingSlash(TEACHER_ROUTES.students)
  })
}

function openStudentDetail(student) {
  if (!student.openid) {
    return
  }

  uni.navigateTo({
    url: `${withLeadingSlash(TEACHER_ROUTES.studentDetail)}?openid=${encodeURIComponent(student.openid)}`
  })
}

function formatScore(value) {
  return value === null || value === undefined ? '--' : Number(value).toFixed(2)
}

function getScorePercent(value) {
  const score = Number(value)
  if (!Number.isFinite(score)) {
    return '0%'
  }

  return `${Math.min(100, Math.max(0, (score / 5) * 100))}%`
}

function formatTime(timestamp) {
  if (!timestamp) {
    return '暂无'
  }

  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

onShow(() => {
  loadDashboard()
})
</script>

<style scoped>
.teacher-page-head,
.teacher-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.teacher-eyebrow {
  display: block;
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 3rpx;
}

.teacher-title {
  display: block;
  margin-top: 10rpx;
  color: #201b17;
  font-size: 52rpx;
  font-weight: 800;
  line-height: 1.15;
}

.teacher-refresh-button,
.teacher-link-button {
  min-width: 112rpx;
  min-height: 64rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  color: #765942;
  font-size: 24rpx;
  font-weight: 700;
}

.teacher-link-button {
  min-height: 56rpx;
  font-size: 22rpx;
}

.teacher-stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.teacher-stat-card {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 30rpx 26rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.88);
  border: 2rpx solid rgba(216, 194, 181, 0.34);
}

.teacher-stat-label,
.teacher-bar-label {
  color: #765942;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.teacher-stat-value {
  color: #c2652a;
  font-size: 64rpx;
  font-weight: 800;
  line-height: 1;
}

.teacher-stat-time {
  color: #2a211c;
  font-size: 30rpx;
  font-weight: 750;
  line-height: 1.25;
}

.teacher-section-card,
.teacher-error-card {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.teacher-card-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #66564c;
  font-size: 22rpx;
  line-height: 1.45;
}

.teacher-coverage-card {
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(252, 236, 217, 0.72) 100%);
  border-color: rgba(194, 101, 42, 0.16);
}

.teacher-coverage-value {
  color: #c2652a;
  font-size: 58rpx;
  font-weight: 850;
  line-height: 1;
}

.teacher-coverage-track {
  overflow: hidden;
  height: 20rpx;
  border-radius: 999rpx;
  background: rgba(216, 194, 181, 0.34);
}

.teacher-coverage-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #c2652a 0%, #d8894c 100%);
}

.teacher-coverage-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14rpx;
}

.teacher-mini-stat {
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.7);
  border: 2rpx solid rgba(216, 194, 181, 0.28);
}

.teacher-mini-value {
  display: block;
  color: #2a211c;
  font-size: 30rpx;
  font-weight: 800;
}

.teacher-mini-label {
  display: block;
  margin-top: 6rpx;
  color: #765942;
  font-size: 20rpx;
  font-weight: 700;
}

.teacher-bar-list,
.teacher-dimension-average-list,
.teacher-focus-student-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.teacher-bar-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.teacher-bar-count {
  color: #66564c;
  font-size: 22rpx;
}

.teacher-bar-track {
  overflow: hidden;
  height: 18rpx;
  margin-top: 12rpx;
  border-radius: 999rpx;
  background: rgba(216, 194, 181, 0.28);
}

.teacher-bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #c2652a;
}

.teacher-bar-fill-muted {
  background: #7d8460;
}

.teacher-focus-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.teacher-reason-list,
.teacher-class-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.teacher-trend-chart {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12rpx;
  align-items: end;
  min-height: 250rpx;
  padding: 18rpx 8rpx 0;
}

.teacher-trend-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.teacher-trend-bar-wrap {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 150rpx;
  border-radius: 999rpx;
  background: rgba(249, 241, 232, 0.82);
  overflow: hidden;
}

.teacher-trend-bar {
  width: 34rpx;
  min-height: 8rpx;
  border-radius: 999rpx 999rpx 0 0;
  background: linear-gradient(180deg, #c2652a 0%, #7d8460 100%);
}

.teacher-trend-count {
  color: #2a211c;
  font-size: 22rpx;
  font-weight: 800;
}

.teacher-trend-label {
  color: #85736a;
  font-size: 19rpx;
}

.teacher-class-item {
  padding: 24rpx;
  border-radius: 28rpx;
  background: rgba(249, 241, 232, 0.78);
  border: 2rpx solid rgba(216, 194, 181, 0.28);
}

.teacher-class-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.teacher-class-name {
  display: block;
  color: #201b17;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.35;
}

.teacher-class-meta {
  display: block;
  margin-top: 6rpx;
  color: #66564c;
  font-size: 22rpx;
}

.teacher-class-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 16rpx;
}

.teacher-class-metric {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.8);
  color: #66564c;
  font-size: 20rpx;
  font-weight: 700;
}

.teacher-focus-item,
.teacher-focus-student {
  padding: 22rpx;
  border-radius: 26rpx;
  background: rgba(249, 241, 232, 0.78);
  border: 2rpx solid rgba(216, 194, 181, 0.28);
}

.teacher-focus-name {
  display: block;
  color: #2a211c;
  font-size: 24rpx;
  font-weight: 750;
  line-height: 1.35;
}

.teacher-focus-count,
.teacher-focus-percent {
  display: block;
  margin-top: 8rpx;
  color: #c2652a;
  font-size: 24rpx;
  font-weight: 800;
}

.teacher-focus-percent {
  color: #66564c;
  font-size: 20rpx;
}

.teacher-focus-student {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.teacher-focus-student-name {
  display: block;
  color: #201b17;
  font-size: 28rpx;
  font-weight: 800;
}

.teacher-focus-student-meta,
.teacher-focus-reason {
  display: block;
  margin-top: 6rpx;
  color: #66564c;
  font-size: 22rpx;
  line-height: 1.4;
}

.teacher-focus-student-side {
  flex: 0 0 180rpx;
  text-align: right;
}

.teacher-score-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 92rpx;
  min-height: 48rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #c2652a;
  font-size: 24rpx;
  font-weight: 800;
}

.teacher-inline-tip {
  text-align: center;
}
</style>

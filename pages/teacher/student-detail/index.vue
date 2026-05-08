<template>
  <SaharaFrame :fallback-route="TEACHER_ROUTES.students">
    <view class="app-page teacher-page">
      <view class="app-shell">
        <view class="teacher-page-head">
          <view>
            <text class="teacher-eyebrow">学生详情</text>
            <text class="teacher-title">{{ profile.name || '未填写姓名' }}</text>
            <text class="teacher-subtitle">{{ profile.major || '未填写专业' }} · {{ profile.className || '未填写班级' }}</text>
          </view>
          <button class="teacher-refresh-button" :disabled="loading" @click="loadDetail">
            刷新
          </button>
        </view>

        <view v-if="errorMessage" class="app-card teacher-error-card">
          <text class="app-card-title">{{ errorTitle }}</text>
          <text class="app-card-text">{{ errorMessage }}</text>
          <button class="app-button app-button-secondary" @click="loadDetail">
            重新加载
          </button>
        </view>

        <template v-else>
          <view class="app-card teacher-section-card">
            <text class="app-card-title">学生基本信息</text>
            <view class="teacher-profile-grid">
              <view class="teacher-info-item">
                <text class="teacher-info-label">姓名</text>
                <text class="teacher-info-value">{{ profile.name || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">学号</text>
                <text class="teacher-info-value">{{ profile.studentId || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">学校</text>
                <text class="teacher-info-value">{{ profile.school || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">专业</text>
                <text class="teacher-info-value">{{ profile.major || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">班级</text>
                <text class="teacher-info-value">{{ profile.className || '未填写' }}</text>
              </view>
            </view>
          </view>

          <view v-if="!latestAssessment" class="app-card teacher-section-card">
            <text class="app-card-title">暂无测评记录</text>
            <text class="app-card-text">该学生当前还没有提交过云端测评记录。</text>
          </view>

          <template v-else>
            <view class="app-card teacher-section-card">
              <text class="app-card-title">最近一次综合结果</text>
              <view class="teacher-result-row">
                <view>
                  <text class="teacher-result-score">{{ formatScore(latestAssessment.summary?.averageScore) }}</text>
                  <text class="teacher-result-label">综合均分 · {{ summaryLevelLabel }}</text>
                </view>
                <view class="teacher-result-meta">
                  <text class="app-meta-label">测评时间</text>
                  <text class="app-meta-value">{{ formatTime(latestAssessment.generatedAt || latestAssessment.submittedAt) }}</text>
                </view>
              </view>
              <text class="app-card-text">{{ latestAssessment.summary?.description || '暂无整体结果说明。' }}</text>
            </view>

            <view class="app-card teacher-section-card">
              <text class="app-card-title">四维得分可视化</text>
              <view class="teacher-dimension-list">
                <view
                  v-for="dimension in dimensionItems"
                  :key="dimension.dimensionKey"
                  class="teacher-dimension-item"
                >
                  <view class="teacher-dimension-head">
                    <text class="teacher-dimension-name">{{ dimension.display.dimensionName }}</text>
                    <text class="teacher-dimension-score">{{ formatScore(dimension.averageScore) }}</text>
                  </view>
                  <view class="teacher-bar-track">
                    <view class="teacher-bar-fill" :style="{ width: getScorePercent(dimension.averageScore) }"></view>
                  </view>
                  <text class="teacher-dimension-level">{{ dimension.display.levelLabel || '未评估' }}</text>
                </view>
              </view>
            </view>

            <view class="app-card teacher-section-card">
              <text class="app-card-title">首要关注维度</text>
              <text class="teacher-focus-title">{{ guide.dimensionName || '暂无明确短板' }}</text>
              <text class="app-card-text">{{ guide.profile || '当前测评数据暂不足以生成明确维度解读。' }}</text>
              <text class="app-card-text">{{ guide.action || '当前测评数据暂不足以生成明确干预建议。' }}</text>
              <view v-if="focusReasons.length" class="teacher-reason-list">
                <text v-for="reason in focusReasons" :key="reason" class="teacher-reason-pill">
                  建议关注：{{ reason }}
                </text>
              </view>
              <view class="teacher-target-box">
                <text class="app-meta-label">推荐微目标</text>
                <text class="app-card-text">{{ guide.studyTargetTemplate || '暂无推荐微目标。' }}</text>
              </view>
            </view>

            <view class="app-card teacher-section-card">
              <text class="app-card-title">最近变化趋势</text>
              <view v-if="previousAssessment" class="teacher-trend-summary">
                <view>
                  <text class="teacher-trend-title">{{ summaryTrend.statusLabel }}</text>
                  <text class="teacher-trend-copy">{{ summaryTrend.feedbackText }}</text>
                </view>
                <text class="teacher-trend-delta">{{ formatDelta(summaryTrend.delta) }}</text>
              </view>
              <text v-else class="app-card-text">当前只有一次测评记录，暂不能形成前后变化趋势。</text>

              <view v-if="previousAssessment" class="teacher-trend-list">
                <view v-for="item in dimensionTrendItems" :key="item.dimensionKey" class="teacher-trend-item">
                  <view>
                    <text class="teacher-trend-name">{{ item.dimensionName }}</text>
                    <text class="teacher-trend-note">{{ item.feedbackText }}</text>
                  </view>
                  <text class="teacher-trend-delta">{{ formatDelta(item.delta) }}</text>
                </view>
              </view>
            </view>
          </template>

          <view class="app-card teacher-section-card">
            <text class="app-card-title">历史测评记录</text>
            <view v-if="history.length" class="teacher-history-list">
              <view v-for="item in history" :key="item.id" class="teacher-history-item">
                <view>
                  <text class="teacher-history-date">{{ formatTime(item.generatedAt) }}</text>
                  <text class="teacher-history-focus">关注：{{ item.focusDimensionName || '暂无' }}</text>
                </view>
                <text class="teacher-history-score">{{ formatScore(item.averageScore) }}</text>
              </view>
            </view>
            <text v-else class="app-card-text">暂无历史测评记录。</text>
          </view>

          <text v-if="loading" class="app-tip teacher-inline-tip">正在加载学生详情...</text>
        </template>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { TEACHER_ROUTES } from '@/constants/routes'
import { fetchTeacherStudentDetail } from '@/services/modules/teacher'
import {
  获取历史对比综合反馈,
  获取历史对比维度反馈,
  解析测评结果学习引导,
  解析综合结果展示,
  解析维度结果展示
} from '@/utils/结果展示规则'

const studentOpenid = ref('')
const loading = ref(false)
const errorTitle = ref('学生详情加载失败')
const errorMessage = ref('')
const profile = reactive({})
const latestAssessment = ref(null)
const previousAssessment = ref(null)
const history = ref([])
const focusReasons = ref([])

const summaryLevelLabel = computed(() => {
  return 解析综合结果展示(latestAssessment.value?.summary || {}).levelLabel || '未评估'
})

const dimensionItems = computed(() => {
  const dimensions = getDimensionItems(latestAssessment.value)

  return dimensions.map((dimension) => ({
    ...dimension,
    display: 解析维度结果展示(dimension)
  }))
})

const guide = computed(() => {
  return latestAssessment.value ? 解析测评结果学习引导(latestAssessment.value) : {}
})

function getDimensionItems(assessment = {}) {
  if (Array.isArray(assessment?.dimensionsList) && assessment.dimensionsList.length) {
    return assessment.dimensionsList
  }

  if (assessment?.dimensions && typeof assessment.dimensions === 'object') {
    return Object.values(assessment.dimensions)
  }

  return []
}

const summaryTrend = computed(() => {
  const currentScore = normalizeScore(latestAssessment.value?.summary?.averageScore)
  const previousScore = normalizeScore(previousAssessment.value?.summary?.averageScore)
  const delta = Number.isFinite(currentScore) && Number.isFinite(previousScore)
    ? Number((currentScore - previousScore).toFixed(2))
    : null
  const feedback = 获取历史对比综合反馈(delta)

  return {
    delta,
    statusLabel: feedback.label,
    feedbackText: feedback.message
  }
})

const dimensionTrendItems = computed(() => {
  const currentDimensions = getDimensionItems(latestAssessment.value)
  const previousDimensions = getDimensionItems(previousAssessment.value)

  return currentDimensions.map((currentDimension) => {
    const previousDimension = previousDimensions.find((dimension) => {
      return dimension.dimensionKey === currentDimension.dimensionKey
    })
    const currentValue = normalizeScore(currentDimension.averageScore)
    const previousValue = normalizeScore(previousDimension?.averageScore)
    const delta = Number.isFinite(currentValue) && Number.isFinite(previousValue)
      ? Number((currentValue - previousValue).toFixed(2))
      : null
    const feedback = 获取历史对比维度反馈(delta)

    return {
      dimensionKey: currentDimension.dimensionKey,
      dimensionName: currentDimension.dimensionName || previousDimension?.dimensionName || '未命名维度',
      delta,
      statusLabel: feedback.label,
      feedbackText: feedback.message
    }
  })
})

async function loadDetail() {
  if (!studentOpenid.value) {
    errorTitle.value = '学生详情加载失败'
    errorMessage.value = '缺少学生标识，无法加载详情。'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const result = await fetchTeacherStudentDetail(studentOpenid.value)

    if (!result.authorized) {
      errorTitle.value = result.unavailableReason === 'h5-cloud-unavailable'
        ? '教师端暂支持小程序端'
        : '当前账号暂无教师端访问权限'
      errorMessage.value = result.message || '当前账号暂无教师端访问权限。'
      return
    }

    if (!result.ok) {
      errorTitle.value = '学生详情加载失败'
      errorMessage.value = result.message || '学生详情加载失败。'
      return
    }

    Object.keys(profile).forEach((key) => {
      delete profile[key]
    })
    Object.assign(profile, result.student?.profile || {})
    latestAssessment.value = result.student?.latestAssessment || null
    previousAssessment.value = result.student?.previousAssessment || null
    history.value = Array.isArray(result.student?.history) ? result.student.history : []
    focusReasons.value = Array.isArray(result.student?.focusReasons) ? result.student.focusReasons : []
  } catch (error) {
    console.warn('[teacher] 学生详情加载失败', error)
    errorTitle.value = '学生详情加载失败'
    errorMessage.value = '学生详情加载失败，请检查云函数部署和网络状态。'
  } finally {
    loading.value = false
  }
}

function normalizeScore(value) {
  const score = Number(value)
  return Number.isFinite(score) ? score : null
}

function formatScore(value) {
  return value === null || value === undefined ? '--' : Number(value).toFixed(2)
}

function formatDelta(value) {
  if (!Number.isFinite(value)) {
    return '--'
  }

  return value > 0 ? `+${value.toFixed(2)}` : value.toFixed(2)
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
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

onLoad((options = {}) => {
  studentOpenid.value = decodeURIComponent(options.openid || '')
})

onShow(() => {
  loadDetail()
})
</script>

<style scoped>
.teacher-page-head {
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
  font-size: 48rpx;
  font-weight: 800;
  line-height: 1.16;
}

.teacher-subtitle {
  display: block;
  margin-top: 10rpx;
  color: #66564c;
  font-size: 24rpx;
  line-height: 1.5;
}

.teacher-refresh-button {
  min-width: 112rpx;
  min-height: 64rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  color: #765942;
  font-size: 24rpx;
  font-weight: 700;
}

.teacher-error-card,
.teacher-section-card {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.teacher-profile-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
}

.teacher-info-item {
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(249, 241, 232, 0.78);
}

.teacher-info-label {
  display: block;
  color: #765942;
  font-size: 20rpx;
  font-weight: 800;
}

.teacher-info-value {
  display: block;
  margin-top: 8rpx;
  color: #2a211c;
  font-size: 24rpx;
  line-height: 1.4;
}

.teacher-result-row,
.teacher-dimension-head,
.teacher-trend-summary,
.teacher-trend-item,
.teacher-history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.teacher-result-score {
  display: block;
  color: #c2652a;
  font-size: 72rpx;
  font-weight: 800;
  line-height: 1;
}

.teacher-result-label {
  display: block;
  margin-top: 8rpx;
  color: #85736a;
  font-size: 22rpx;
}

.teacher-result-meta {
  text-align: right;
}

.teacher-dimension-list,
.teacher-trend-list,
.teacher-history-list,
.teacher-reason-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.teacher-dimension-item,
.teacher-trend-item,
.teacher-history-item,
.teacher-target-box {
  padding: 20rpx;
  border-radius: 24rpx;
  background: rgba(249, 241, 232, 0.78);
  border: 2rpx solid rgba(216, 194, 181, 0.28);
}

.teacher-dimension-name,
.teacher-history-date,
.teacher-trend-title,
.teacher-trend-name,
.teacher-focus-title {
  color: #2a211c;
  font-size: 26rpx;
  font-weight: 750;
}

.teacher-focus-title {
  font-size: 32rpx;
}

.teacher-dimension-score,
.teacher-history-score,
.teacher-trend-delta {
  color: #c2652a;
  font-size: 28rpx;
  font-weight: 800;
}

.teacher-dimension-level,
.teacher-history-focus,
.teacher-trend-copy,
.teacher-trend-note {
  display: block;
  margin-top: 8rpx;
  color: #66564c;
  font-size: 22rpx;
  line-height: 1.45;
}

.teacher-bar-track {
  overflow: hidden;
  height: 18rpx;
  margin-top: 14rpx;
  border-radius: 999rpx;
  background: rgba(216, 194, 181, 0.28);
}

.teacher-bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #c2652a;
}

.teacher-reason-pill {
  display: block;
  padding: 14rpx 18rpx;
  border-radius: 18rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 700;
}

.teacher-inline-tip {
  text-align: center;
}
</style>

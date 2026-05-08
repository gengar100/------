<template>
  <SaharaFrame
    :fallback-route="STUDENT_ROUTES.result"
    show-bottom-nav
    active-tab="profile"
  >
    <view class="app-page profile-page" :class="{ 'profile-page-dark': visualDarkMode }">
      <view class="app-shell">
        <view class="profile-identity-row">
          <view class="profile-avatar">
            <text class="profile-avatar-text">{{ avatarInitial }}</text>
          </view>
          <view class="profile-identity-copy">
            <text class="profile-name">{{ profileDisplayName }}</text>
            <text class="profile-subtitle">{{ profileSubtitle }}</text>
            <button class="profile-link-button" @click="openProfileDetails">
              <text class="profile-link">个人资料</text>
              <text class="profile-link-arrow">›</text>
            </button>
          </view>
        </view>

        <view class="profile-stats-card">
          <view class="profile-stat-item">
            <text class="profile-stat-label">活跃天数</text>
            <text class="profile-stat-value">{{ activeDaysCount }}</text>
          </view>
          <view class="profile-stat-item">
            <text class="profile-stat-label">测评次数</text>
            <text class="profile-stat-value">{{ assessmentCount }}</text>
          </view>
          <view class="profile-stat-item">
            <text class="profile-stat-label">成长状态</text>
            <text class="profile-stat-value">{{ elitePercentText }}</text>
          </view>
        </view>

        <view class="profile-settings-group">
          <view class="profile-setting-row">
            <view class="profile-setting-main">
              <view class="profile-setting-icon">
                <text class="profile-setting-icon-text">◌</text>
              </view>
              <text class="profile-setting-label">灵感提醒</text>
            </view>
            <text class="profile-setting-trailing">›</text>
          </view>

          <view class="profile-setting-row profile-setting-row-divider">
            <view class="profile-setting-main">
              <view class="profile-setting-icon">
                <text class="profile-setting-icon-text">◐</text>
              </view>
              <text class="profile-setting-label">暗色模式</text>
            </view>
            <button
              class="profile-switch"
              :class="{ 'profile-switch-active': visualDarkMode }"
              @click="toggleVisualTheme"
            >
              <view class="profile-switch-thumb" :class="{ 'profile-switch-thumb-active': visualDarkMode }"></view>
            </button>
          </view>

          <view class="profile-setting-row profile-setting-row-divider">
            <view class="profile-setting-main">
              <view class="profile-setting-icon">
                <text class="profile-setting-icon-text">◍</text>
              </view>
              <text class="profile-setting-label">隐秘与宁静</text>
            </view>
            <text class="profile-setting-trailing">›</text>
          </view>
        </view>

        <button v-if="hasSession" class="profile-exit-button" @click="handleExit">退出登录</button>

        <view v-if="!hasSession" class="profile-login-card">
          <view class="profile-login-copy">
            <text class="profile-login-title">尚未建立登录态</text>
            <text class="profile-login-note">{{ loginNoteText }}</text>
          </view>
          <button class="app-button app-button-primary" :loading="loginLoading" @click="handleWechatLogin">
            {{ loginButtonText }}
          </button>
        </view>

        <view v-if="showDevDebug" class="profile-debug-panel">
          <view class="profile-debug-header">
            <text class="profile-debug-title">开发调试</text>
            <button
              class="profile-switch"
              :class="{ 'profile-switch-active': debugModeOn }"
              @click="handleToggleDebugMode"
            >
              <view class="profile-switch-thumb" :class="{ 'profile-switch-thumb-active': debugModeOn }"></view>
            </button>
          </view>
          <text class="profile-debug-hint">开启后跳过所有必填校验，方便快速测试各页面。</text>
          <button class="app-button app-button-secondary profile-debug-seed-btn" @click="handleSeedAllData">
            一键填充全部调试数据
          </button>
        </view>

        <view class="profile-teacher-entry">
          <view class="profile-teacher-copy">
            <text class="profile-teacher-title">教师端入口</text>
            <text class="profile-teacher-note">仅已授权教师账号可查看云端测评数据。</text>
          </view>
          <button class="app-button app-button-secondary profile-teacher-button" @click="goTeacherEntry">
            进入教师端
          </button>
        </view>

        <view v-if="profileDetailsOpen" id="profile-details" class="app-card profile-details-card">
          <view class="app-meta-row">
            <text class="app-card-title" style="margin-bottom: 0;">个人资料</text>
            <button class="profile-details-close" @click="toggleProfileDetails">
              <text class="profile-details-close-text">收起</text>
            </button>
          </view>
          <view class="app-progress profile-progress">
            <view class="app-progress-bar" :style="{ width: `${completionPercent}%` }"></view>
          </view>
          <text class="app-tip">{{ profileCompletionText }}</text>
          <view class="app-divider"></view>

          <view v-for="field in profileFields" :key="field.key" class="app-field">
            <text class="app-label">
              {{ field.label }}
              <text v-if="field.required" class="app-required">*</text>
            </text>

            <input
              v-if="field.type === 'text'"
              v-model.trim="form[field.key]"
              class="app-input"
              :placeholder="field.placeholder || `请输入${field.label}`"
            />

            <view v-else-if="field.type === 'radio'" class="app-option-list">
              <view
                v-for="option in field.options"
                :key="option.value"
                class="app-option-card"
                :class="{ 'app-option-card-selected': form[field.key] === option.value }"
                @click="updateRadioField(field.key, option.value)"
              >
                <view class="app-check-dot" :class="{ 'app-check-dot-active': form[field.key] === option.value }"></view>
                <text class="app-option-text">{{ option.label }}</text>
              </view>
            </view>
          </view>

          <view class="app-actions profile-details-actions">
            <button class="app-button app-button-secondary" @click="saveOnly">
              仅保存当前草稿
            </button>
            <button class="app-button app-button-primary" @click="saveAndContinue">
              保存并进入问卷说明
            </button>
          </view>
        </view>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { PROFILE_FIELDS } from '@/data/个人信息字段'
import { STUDENT_ROUTES, TEACHER_ROUTES, withLeadingSlash } from '@/constants/routes'
import { getAssessmentHistory, getLatestAssessment } from '@/services/modules/questionnaire'
import {
  createEmptyProfile,
  getMissingRequiredFields,
  getProfileDraftWithCloud,
  saveProfileDraftWithCloud
} from '@/services/modules/profile'
import { getStudyRecords } from '@/services/modules/study'
import { getSaharaThemeMode, toggleSaharaThemeMode } from '@/services/modules/sahara-theme'
import { getStudentLoginMode, getStudentSession, loginStudent, saveStudentSession } from '@/services/modules/auth'
import {
  isDevDebugEnabled,
  isDebugModeActive,
  toggleDebugMode,
  seedAllDebugData
} from '@/services/modules/dev-debug'

const form = reactive(createEmptyProfile())
const visualDarkMode = ref(false)
const profileDetailsOpen = ref(false)
const loginLoading = ref(false)
const hasSession = ref(false)
const showDevDebug = isDevDebugEnabled()
const debugModeOn = ref(false)
const profileFields = PROFILE_FIELDS
const requiredFields = PROFILE_FIELDS.filter((field) => field.required)
const requiredCount = requiredFields.length
const loginMode = getStudentLoginMode()
const loginButtonText = loginMode.buttonText

const completedRequiredCount = computed(() => {
  return requiredFields.filter((field) => String(form[field.key] || '').trim().length > 0).length
})

const completionPercent = computed(() => {
  if (!requiredCount) {
    return 0
  }

  return Math.round((completedRequiredCount.value / requiredCount) * 100)
})

const profileCompletionText = computed(() => {
  if (completionPercent.value === 100) {
    return '基础资料已完整，可直接进入问卷说明并继续主链路。'
  }

  return `仍有 ${requiredCount - completedRequiredCount.value} 个必填字段待补充，完成后可继续进入测评。`
})

const profileDisplayName = computed(() => {
  if (!hasSession.value) {
    return '未登录用户'
  }

  return String(form.name || '').trim() || '未署名旅者'
})

const profileSubtitle = computed(() => {
  if (!hasSession.value) {
    return '登录后可同步个人资料与测评记录'
  }

  const parts = [form.school, form.major, form.className].filter((item) => String(item || '').trim())
  return parts.join(' · ') || '个人资料尚未完善'
})

const avatarInitial = computed(() => {
  if (!hasSession.value) {
    return '未'
  }

  const name = String(form.name || '').trim()
  return name ? name.slice(0, 1) : '学'
})

const loginNoteText = computed(() => {
  return loginMode.platform === 'h5'
    ? 'H5 第一阶段会把资料、测评结果和学习记录保存在本地浏览器。'
    : '登录后可绑定微信身份，保留学习数据。'
})

const assessmentCount = ref(0)
const studyRecordCount = ref(0)
const activeDaysCount = ref(0)
const elitePercentText = ref('5%')

async function syncForm() {
  const session = getStudentSession()
  const storageScope = session?.storageScope || ''

  if (!storageScope) {
    Object.assign(form, createEmptyProfile())
    return
  }

  const profile = await getProfileDraftWithCloud()

  if (getStudentSession()?.storageScope !== storageScope) {
    return
  }

  Object.assign(form, createEmptyProfile(), profile)
}

function syncThemePreference() {
  visualDarkMode.value = getSaharaThemeMode() === 'dark'
}

function syncProfileStats() {
  const session = getStudentSession()

  if (!session?.storageScope) {
    assessmentCount.value = 0
    studyRecordCount.value = 0
    activeDaysCount.value = 0
    elitePercentText.value = '5%'
    return
  }

  const history = getAssessmentHistory()
  const studyRecords = getStudyRecords()
  const allTimestamps = [
    ...history.map((item) => item.generatedAt),
    ...studyRecords.map((item) => item.createdAt)
  ].filter(Boolean)

  assessmentCount.value = history.length
  studyRecordCount.value = studyRecords.length

  const latest = getLatestAssessment()
  const averageScore = Number(latest?.summary?.averageScore || 0)
  if (Number.isFinite(averageScore) && averageScore > 0) {
    const surpassedPercent = Math.round((averageScore / 5) * 100)
    elitePercentText.value = `${Math.max(5, 100 - surpassedPercent)}%`
  } else {
    elitePercentText.value = history.length ? `${Math.max(5, 100 - history.length * 10)}%` : '5%'
  }

  const dayKeys = new Set(
    allTimestamps.map((timestamp) => {
      const date = new Date(timestamp)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    })
  )

  activeDaysCount.value = dayKeys.size
}

function toggleVisualTheme() {
  visualDarkMode.value = toggleSaharaThemeMode() === 'dark'
}

function openProfileDetails() {
  profileDetailsOpen.value = true

  setTimeout(() => {
    uni.pageScrollTo({
      scrollTop: 9999,
      duration: 180
    })
  }, 0)
}

function toggleProfileDetails() {
  profileDetailsOpen.value = !profileDetailsOpen.value

  if (profileDetailsOpen.value) {
    setTimeout(() => {
      uni.pageScrollTo({
        scrollTop: 9999,
        duration: 180
      })
    }, 0)
  }
}

function saveOnly() {
  saveProfileDraftWithCloud(form)
  uni.showToast({
    title: '个人信息草稿已保存',
    icon: 'none'
  })
}

function saveAndContinue() {
  if (!isDebugModeActive()) {
    const missingFields = getMissingRequiredFields(form)

    if (missingFields.length) {
      uni.showToast({
        title: `请先填写${missingFields[0].label}`,
        icon: 'none'
      })
      return
    }
  }

  saveProfileDraftWithCloud(form)
  uni.redirectTo({
    url: withLeadingSlash(STUDENT_ROUTES.questionnaireIntro)
  })
}

function updateRadioField(fieldKey, value) {
  form[fieldKey] = value
}

function handleExit() {
  saveStudentSession(null)
  hasSession.value = false
  Object.assign(form, createEmptyProfile())
  syncProfileStats()
  profileDetailsOpen.value = false
  uni.showToast({
    title: '已退出登录',
    icon: 'none'
  })
}

async function handleWechatLogin() {
  if (loginLoading.value) {
    return
  }

  loginLoading.value = true
  try {
    await loginStudent()
    syncSessionState()
    await syncForm()
    syncProfileStats()
    uni.showToast({
      title: '登录成功',
      icon: 'none'
    })
  } catch (error) {
    console.error(error)
    uni.showToast({
      title: '登录失败，请稍后再试',
      icon: 'none'
    })
  } finally {
    loginLoading.value = false
  }
}

function syncSessionState() {
  const session = getStudentSession()
  hasSession.value = Boolean(session?.storageScope)
}

function handleToggleDebugMode() {
  debugModeOn.value = toggleDebugMode()
  uni.showToast({
    title: debugModeOn.value ? '调试模式已开启' : '调试模式已关闭',
    icon: 'none'
  })
}

function handleSeedAllData() {
  seedAllDebugData()
  syncForm()
  syncProfileStats()
  syncSessionState()
  uni.showToast({
    title: '全部调试数据已填充',
    icon: 'none'
  })
}

function goTeacherEntry() {
  uni.navigateTo({
    url: withLeadingSlash(TEACHER_ROUTES.auth)
  })
}

onShow(() => {
  syncSessionState()
  syncForm()
  syncProfileStats()
  syncThemePreference()
  profileDetailsOpen.value = false
  debugModeOn.value = isDebugModeActive()
})
</script>

<style scoped>
.profile-page {
  transition: background-color 0.25s ease, color 0.25s ease;
}

.profile-page-dark .profile-name,
.profile-page-dark .profile-link,
.profile-page-dark .profile-stat-value,
.profile-page-dark .profile-completion-value,
.profile-page-dark .profile-details-toggle-title,
.profile-page-dark .app-card-title,
.profile-page-dark .app-meta-value,
.profile-page-dark .profile-setting-label,
.profile-page-dark .profile-details-card .app-label {
  color: #f6eee6;
}

.profile-page-dark .profile-subtitle,
.profile-page-dark .profile-details-toggle-meta,
.profile-page-dark .profile-setting-trailing,
.profile-page-dark .app-card-text,
.profile-page-dark .app-tip {
  color: #d7c5b8;
}

.profile-page-dark .profile-stats-card,
.profile-page-dark .profile-settings-group,
.profile-page-dark .profile-details-card,
.profile-page-dark .app-option-card,
.profile-page-dark .profile-exit-button {
  background: rgba(33, 28, 24, 0.86);
  border-color: rgba(216, 194, 181, 0.18);
}

.profile-page-dark .profile-details-close,
.profile-page-dark .app-input,
.profile-page-dark .app-textarea {
  background: rgba(255, 255, 255, 0.08);
  color: #f6eee6;
}

.profile-page-dark .profile-details-close-text {
  color: #f6eee6;
}

.profile-identity-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.profile-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 192rpx;
  height: 192rpx;
  border-radius: 48rpx;
  background: rgba(231, 223, 214, 0.92);
  box-shadow: 0 0 0 8rpx #ffffff, 0 16rpx 30rpx rgba(74, 58, 47, 0.16);
}

.profile-avatar-text {
  color: #5f4533;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 54rpx;
  font-style: italic;
  line-height: 1;
}

.profile-identity-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.profile-name {
  color: #201b17;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 60rpx;
  line-height: 1.08;
  font-style: italic;
}

.profile-subtitle {
  color: #52443b;
  font-size: 23rpx;
  line-height: 1.55;
}

.profile-link {
  color: #c2652a;
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  text-transform: uppercase;
}

.profile-link-button {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 4rpx;
  align-self: flex-start;
}

.profile-link-arrow {
  color: #c2652a;
  font-size: 28rpx;
  line-height: 1;
}

.profile-stats-card {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-radius: 48rpx;
  overflow: hidden;
  padding: 24rpx 0;
  background: #765942;
  box-shadow: 0 18rpx 36rpx rgba(73, 55, 42, 0.20);
}

.profile-stat-item {
  padding: 24rpx 18rpx;
  text-align: center;
  border-right: 2rpx solid rgba(255, 255, 255, 0.10);
}

.profile-stat-item:last-child {
  border-right: 0;
}

.profile-stat-label {
  display: block;
  color: rgba(252, 236, 217, 0.60);
  font-size: 20rpx;
  font-weight: 900;
  letter-spacing: 3rpx;
  text-transform: uppercase;
}

.profile-stat-value {
  display: block;
  margin-top: 14rpx;
  color: #ffffff;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 60rpx;
  line-height: 1;
  font-style: italic;
}

.profile-settings-group {
  overflow: hidden;
  border-radius: 48rpx;
  background: rgba(249, 241, 232, 0.76);
  border: 2rpx solid rgba(216, 194, 181, 0.20);
}

.profile-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  padding: 24rpx 24rpx;
}

.profile-setting-row-divider {
  border-top: 2rpx solid rgba(216, 194, 181, 0.18);
}

.profile-setting-main {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.profile-setting-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  border-radius: 24rpx;
  background: rgba(231, 223, 214, 0.92);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
}

.profile-setting-icon-text {
  color: #6b5647;
  font-size: 28rpx;
  line-height: 1;
}

.profile-setting-label {
  color: #2a211c;
  font-size: 26rpx;
  font-weight: 600;
}

.profile-setting-trailing {
  color: rgba(133, 115, 106, 0.42);
  font-size: 34rpx;
  line-height: 1;
}

.profile-switch {
  position: relative;
  width: 96rpx;
  height: 56rpx;
  padding: 8rpx;
  border-radius: 999rpx;
  background: rgba(201, 189, 181, 0.72);
}

.profile-switch-active {
  background: #c2652a;
}

.profile-switch-thumb {
  width: 40rpx;
  height: 40rpx;
  border-radius: 999rpx;
  background: #ffffff;
  transition: transform 0.5s ease;
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.08);
}

.profile-switch-thumb-active {
  transform: translateX(40rpx);
}

.profile-exit-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  border-radius: 32rpx;
  background: rgba(186, 26, 26, 0.05);
  border: 2rpx solid rgba(186, 26, 26, 0.1);
  color: #ba1a1a;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1.2;
}

.profile-details-rail {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.profile-details-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 20rpx 22rpx;
  border-radius: 24rpx;
  background: rgba(249, 241, 232, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.28);
}

.profile-details-toggle-title {
  color: #3d3028;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.profile-details-toggle-meta {
  color: #85736a;
  font-size: 22rpx;
}

.profile-details-card {
  padding-top: 30rpx;
}

.profile-details-close {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: rgba(243, 235, 226, 0.76);
  color: #765942;
  font-size: 22rpx;
  font-weight: 650;
}

.profile-details-close-text {
  line-height: 1;
}

.profile-completion-value {
  color: #c2652a;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 48rpx;
  line-height: 1;
  font-style: italic;
}

.profile-progress {
  margin-top: 18rpx;
}

.profile-details-actions {
  margin-top: 24rpx;
}

.profile-login-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 40rpx 32rpx;
  border-radius: 48rpx;
  background: rgba(249, 241, 232, 0.76);
  border: 2rpx solid rgba(216, 194, 181, 0.20);
}

.profile-login-copy {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.profile-login-title {
  color: #2a211c;
  font-size: 28rpx;
  font-weight: 700;
}

.profile-login-note {
  color: #85736a;
  font-size: 24rpx;
  line-height: 1.6;
}

.profile-page-dark .profile-login-card {
  background: rgba(33, 28, 24, 0.86);
  border-color: rgba(216, 194, 181, 0.18);
}

.profile-page-dark .profile-login-title {
  color: #f6eee6;
}

.profile-page-dark .profile-login-note {
  color: #d7c5b8;
}

.profile-teacher-entry {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 28rpx 28rpx;
  border-radius: 40rpx;
  background: rgba(255, 255, 255, 0.68);
  border: 2rpx solid rgba(216, 194, 181, 0.26);
}

.profile-teacher-copy {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.profile-teacher-title {
  color: #2a211c;
  font-size: 27rpx;
  font-weight: 750;
}

.profile-teacher-note {
  color: #85736a;
  font-size: 23rpx;
  line-height: 1.55;
}

.profile-teacher-button {
  min-height: 80rpx;
}

.profile-page-dark .profile-teacher-entry {
  background: rgba(33, 28, 24, 0.86);
  border-color: rgba(216, 194, 181, 0.18);
}

.profile-page-dark .profile-teacher-title {
  color: #f6eee6;
}

.profile-page-dark .profile-teacher-note {
  color: #d7c5b8;
}

.profile-debug-panel {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 28rpx 28rpx;
  border-radius: 48rpx;
  background: rgba(255, 243, 224, 0.72);
  border: 2rpx dashed rgba(194, 101, 42, 0.32);
}

.profile-debug-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.profile-debug-title {
  color: #c2652a;
  font-size: 26rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
}

.profile-debug-hint {
  color: #85736a;
  font-size: 22rpx;
  line-height: 1.5;
}

.profile-debug-seed-btn {
  margin-top: 8rpx;
}

.profile-page-dark .profile-debug-panel {
  background: rgba(50, 36, 24, 0.72);
  border-color: rgba(194, 101, 42, 0.36);
}

.profile-page-dark .profile-debug-hint {
  color: #d7c5b8;
}
</style>

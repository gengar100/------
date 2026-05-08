<template>
  <SaharaFrame context="登录入口" left-mode="none" right-mode="none">
    <view class="app-page login-page">
      <view class="app-shell login-shell">
        <view v-if="debugEnabled" class="login-debug-hotspot" @tap="openDebugPanel"></view>

        <view class="app-poster login-hero-card" @longpress="handleDebugTrigger">
          <view class="login-brand-row">
            <view class="login-mark" @tap.stop="handleSecretTap">
              <text class="login-mark-text">学业自我概念</text>
            </view>
            <text class="login-brand-note">学习状态支持</text>
          </view>

          <text class="app-title login-title">先看见自己，再开始调整学习节奏</text>
          <text class="app-description login-description">
            登录后即可继续完善个人信息，完成测评，并查看你的四维结果、成长轨迹与学习行动建议。
          </text>

          <view class="app-poster-meta">
            <text class="app-meta-pill">{{ loginProviderText }}</text>
            <text class="app-meta-pill">四维结果</text>
            <text class="app-meta-pill">行动建议</text>
          </view>
        </view>

        <view v-if="hasSession" class="app-card login-resume-card">
          <text class="app-card-title">继续当前进度</text>
          <text class="app-card-text">已检测到本机上的继续记录，登录后可直接沿用现有资料与历史内容。</text>
          <text class="app-tip">当前工作区：{{ debugScopeText }}</text>
        </view>

        <view class="app-card app-card-soft">
          <text class="app-card-title">进入路径</text>
          <view class="app-bullet-list">
            <text class="app-bullet-item">1. 建立当前登录态并锁定个人工作区。</text>
            <text class="app-bullet-item">2. 完成基础信息填写，再进入问卷说明与正式作答。</text>
            <text class="app-bullet-item">3. 作答完成后查看结果，并继续设置学习目标与记录。</text>
          </view>
        </view>

        <view class="app-card">
          <text class="app-card-title">当前会话状态</text>
          <text class="app-card-text">
            {{ hasSession ? '本地已存在可继续的学生工作区。' : '尚未建立本地登录会话。' }}
          </text>
          <text class="app-tip">{{ loginModeStatusText }}</text>
        </view>

        <view class="app-actions login-action-block">
          <button class="app-button app-button-primary" :loading="submitting" @click="handleLogin">
            {{ loginButtonText }}
          </button>
          <text class="login-footnote">登录后会先进入个人信息填写，再开始正式测评。</text>
        </view>
      </view>

      <view v-if="showDebugPanel" class="login-debug-mask" @click="closeDebugPanel">
        <view class="login-debug-sheet" @click.stop>
          <view class="login-debug-head">
            <text class="app-card-title">开发调试模式</text>
            <text class="app-tip">仅用于本地检查页面与流程，默认隐藏，不影响正式演示路径。</text>
            <text class="app-tip">{{ debugTriggerText }}</text>
          </view>

          <view class="login-debug-summary">
            <text class="app-meta-label">当前调试工作区</text>
            <text class="app-meta-value">{{ debugScopeText }}</text>
            <text class="app-tip">历史测评记录：{{ debugHistoryCount }} 条</text>
          </view>

          <view class="login-debug-actions">
            <button
              v-for="item in debugItems"
              :key="item.key"
              class="app-button"
              :class="item.key === 'session' ? 'app-button-secondary' : 'app-button-ghost'"
              :loading="debugLoadingKey === item.key"
              @click="handleDebugShortcut(item.key)"
            >
              {{ item.label }}
            </button>
          </view>

          <button class="app-button app-button-ghost" @click="closeDebugPanel">
            关闭调试模式
          </button>
        </view>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES, withLeadingSlash } from '@/constants/routes'
import { getStudentLoginMode, getStudentSession, loginStudent } from '@/services/modules/auth'
import {
  getDevDebugTriggerDescription,
  getDebugShortcutItems,
  getDebugStorageSummary,
  isDevDebugEnabled,
  prepareDebugShortcut
} from '@/services/modules/dev-debug'

const submitting = ref(false)
const showDebugPanel = ref(false)
const debugLoadingKey = ref('')
const session = ref(null)
const debugSummary = ref({
  session: null,
  historyCount: 0
})
const hasConsumedRouteDebug = ref(false)
const secretTapCount = ref(0)
let secretTapTimer = null

const debugItems = getDebugShortcutItems()
const debugEnabled = isDevDebugEnabled()
const debugTriggerText = getDevDebugTriggerDescription()
const loginMode = getStudentLoginMode()
const loginButtonText = loginMode.buttonText
const loginModeStatusText = loginMode.statusText
const loginProviderText = loginMode.platform === 'h5' ? 'H5 本地登录' : '微信登录'

const hasSession = computed(() => Boolean(session.value?.storageScope))
const debugScopeText = computed(() => debugSummary.value.session?.storageScope || '未创建')
const debugHistoryCount = computed(() => debugSummary.value.historyCount || 0)

function syncSession() {
  session.value = getStudentSession()
  debugSummary.value = getDebugStorageSummary()
}

function hasRouteDebugFlag() {
  if (typeof getCurrentPages !== 'function') {
    return false
  }

  const pageStack = getCurrentPages()
  const currentPage = pageStack[pageStack.length - 1]
  const debugQuery = String(currentPage?.options?.debug || '').trim()
  return debugQuery === '1' || debugQuery === 'true'
}

function resetSecretTapState() {
  if (secretTapTimer) {
    clearTimeout(secretTapTimer)
    secretTapTimer = null
  }

  secretTapCount.value = 0
}

function openDebugPanel() {
  if (!debugEnabled) {
    return
  }

  showDebugPanel.value = true
  debugSummary.value = getDebugStorageSummary()

  uni.showToast({
    title: '已打开调试模式',
    icon: 'none'
  })
}

async function handleLogin() {
  if (submitting.value) {
    return
  }

  submitting.value = true
  try {
    await loginStudent()
    syncSession()
    uni.reLaunch({
      url: withLeadingSlash(STUDENT_ROUTES.profile)
    })
  } catch (error) {
    console.error(error)
    uni.showToast({
      title: '登录失败，请稍后再试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

function handleDebugTrigger() {
  resetSecretTapState()
  openDebugPanel()
}

function handleSecretTap() {
  if (!debugEnabled) {
    return
  }

  secretTapCount.value += 1

  if (secretTapTimer) {
    clearTimeout(secretTapTimer)
  }

  if (secretTapCount.value >= 5) {
    resetSecretTapState()
    openDebugPanel()
    return
  }

  secretTapTimer = setTimeout(() => {
    resetSecretTapState()
  }, 10000)
}

function closeDebugPanel() {
  showDebugPanel.value = false
  resetSecretTapState()
}

async function handleDebugShortcut(targetKey) {
  if (!debugEnabled || debugLoadingKey.value) {
    return
  }

  debugLoadingKey.value = targetKey

  try {
    const result = prepareDebugShortcut(targetKey)
    syncSession()

    if (result.toastText) {
      uni.showToast({
        title: result.toastText,
        icon: 'none'
      })
    }

    if (result.mode === 'route' && result.url) {
      closeDebugPanel()
      uni.reLaunch({
        url: result.url
      })
    }
  } catch (error) {
    console.error(error)
    uni.showToast({
      title: '调试模式准备失败',
      icon: 'none'
    })
  } finally {
    debugLoadingKey.value = ''
  }
}

onShow(() => {
  syncSession()

  if (!hasConsumedRouteDebug.value && debugEnabled && hasRouteDebugFlag()) {
    hasConsumedRouteDebug.value = true
    openDebugPanel()
  }
})

onUnmounted(() => {
  resetSecretTapState()
  hasConsumedRouteDebug.value = false
})
</script>

<style scoped>
.login-page {
  position: relative;
}

.login-shell {
  position: relative;
}

.login-debug-hotspot {
  position: absolute;
  top: 6rpx;
  right: 0;
  width: 92rpx;
  height: 92rpx;
  opacity: 0.01;
  z-index: 6;
}

.login-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.login-mark {
  display: inline-flex;
  align-items: center;
  min-height: 44rpx;
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.76);
  border: 2rpx solid rgba(216, 194, 181, 0.48);
}

.login-mark-text {
  color: #5e5148;
  font-size: 22rpx;
  line-height: 1;
}

.login-brand-note {
  color: #8a7669;
  font-size: 20rpx;
  letter-spacing: 2rpx;
  text-transform: uppercase;
}

.login-title {
  margin-top: 28rpx;
  max-width: 8.4em;
}

.login-description {
  max-width: 28em;
}

.login-resume-card {
  background: rgba(255, 252, 248, 0.84);
}

.login-action-block {
  padding-bottom: 8rpx;
}

.login-footnote {
  display: block;
  text-align: center;
  color: #7c6b62;
  font-size: 23rpx;
  line-height: 1.55;
}

.login-debug-mask {
  position: fixed;
  inset: 0;
  z-index: 99;
  display: flex;
  align-items: flex-end;
  background: rgba(32, 27, 23, 0.24);
}

.login-debug-sheet {
  width: 100%;
  padding: 30rpx 24rpx calc(34rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 34rpx;
  border-top-right-radius: 34rpx;
  background: rgba(255, 252, 248, 0.98);
  box-shadow: 0 -20rpx 48rpx rgba(48, 37, 29, 0.14);
}

.login-debug-head {
  margin-bottom: 20rpx;
}

.login-debug-summary {
  margin-bottom: 22rpx;
  padding: 22rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(243, 235, 226, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.5);
}

.login-debug-actions {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 18rpx;
}
</style>

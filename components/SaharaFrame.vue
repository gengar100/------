<template>
  <view
    class="sahara-frame"
    :class="frameClass"
  >
    <view
      v-if="showTopbar"
      class="sahara-topbar"
      :style="topbarStyle"
    >
      <view class="sahara-topbar-left">
        <button
          class="sahara-icon-button"
          @tap="handleBack"
        >
          <text class="sahara-icon-glyph">{{ backGlyph }}</text>
        </button>
      </view>
    </view>

    <view class="sahara-frame-body">
      <slot />
    </view>

    <SaharaBottomNav v-if="showBottomNav" :active="activeTab" />
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SaharaBottomNav from '@/components/SaharaBottomNav.vue'
import { withLeadingSlash } from '@/constants/routes'
import {
  getSaharaThemeMode,
  subscribeSaharaTheme
} from '@/services/modules/sahara-theme'

const props = defineProps({
  context: {
    type: String,
    default: ''
  },
  fallbackRoute: {
    type: String,
    default: ''
  },
  showBottomNav: {
    type: Boolean,
    default: false
  },
  showTopbar: {
    type: Boolean,
    default: true
  },
  activeTab: {
    type: String,
    default: ''
  }
})

const themeMode = ref(getSaharaThemeMode())
const statusBarHeight = ref(0)
let stopThemeSubscription = null

const isDarkTheme = computed(() => themeMode.value === 'dark')
const themeClass = computed(() => (isDarkTheme.value ? 'sahara-theme-dark' : 'sahara-theme-light'))
const frameClass = computed(() => [
  themeClass.value,
  props.showTopbar ? '' : 'sahara-frame-no-topbar'
])
const backGlyph = '<'
const topbarStyle = computed(() => ({
  paddingTop: `${statusBarHeight.value + 10}px`
}))

function handleBack() {
  const pageStack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
  if (pageStack.length > 1) {
    uni.navigateBack({ delta: 1 })
    return
  }

  if (props.fallbackRoute) {
    uni.reLaunch({
      url: withLeadingSlash(props.fallbackRoute)
    })
  }
}

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = Number(systemInfo?.statusBarHeight) || 0
  } catch (error) {
    statusBarHeight.value = 0
  }

  stopThemeSubscription = subscribeSaharaTheme((mode) => {
    themeMode.value = mode
  })
})

onBeforeUnmount(() => {
  if (typeof stopThemeSubscription === 'function') {
    stopThemeSubscription()
    stopThemeSubscription = null
  }
})
</script>

<style scoped>
.sahara-frame {
  --sahara-page-bg: linear-gradient(180deg, #fbf7f1 0%, #f8efe5 46%, #f2e4d6 100%);
  --sahara-shell-surface: rgba(250, 245, 238, 0.82);
  --sahara-shell-border: var(--sahara-outline);
  --sahara-shell-shadow: 0 4rpx 24rpx rgba(58, 48, 42, 0.04);
  --sahara-shell-nav-bg: var(--sahara-nav-bg);
  position: relative;
  min-height: 100vh;
  color: var(--sahara-ink);
  background: var(--sahara-page-bg);
  transition:
    background-color 0.25s ease,
    color 0.25s ease;
}

.sahara-frame-body {
  position: relative;
  z-index: 1;
  padding-top: calc(132rpx + env(safe-area-inset-top));
}

.sahara-frame-no-topbar .sahara-frame-body {
  padding-top: 0;
}

.sahara-topbar {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  padding: 0 28rpx 14rpx;
  background: transparent;
  border-bottom: 0;
  box-shadow: none;
}

.sahara-topbar-left,
.sahara-topbar-right {
  display: flex;
  align-items: center;
}

.sahara-topbar-left {
  gap: 12rpx;
}

.sahara-icon-button,
.sahara-icon-placeholder {
  width: 92rpx;
  height: 92rpx;
}

.sahara-icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: rgba(255, 252, 247, 0.96);
  border: 2rpx solid rgba(194, 101, 42, 0.12);
  box-shadow: 0 12rpx 30rpx rgba(58, 48, 42, 0.12);
}

.sahara-icon-glyph {
  color: var(--sahara-primary);
  font-size: 40rpx;
  font-weight: 800;
  line-height: 1;
  transform: translateX(-2rpx);
}

.sahara-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 0;
  padding: 12rpx 16rpx calc(14rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 30rpx;
  border-top-right-radius: 30rpx;
  background: var(--sahara-shell-nav-bg);
  border-top: 2rpx solid var(--sahara-shell-border);
  box-shadow: 0 -8rpx 30rpx rgba(58, 48, 42, 0.08);
}

.sahara-theme-dark {
  --sahara-page-bg: linear-gradient(180deg, #171412 0%, #1c1815 48%, #221d19 100%);
  --sahara-shell-surface: rgba(18, 15, 13, 0.84);
  --sahara-shell-border: rgba(125, 106, 92, 0.34);
  --sahara-shell-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.22);
  --sahara-shell-nav-bg: rgba(18, 15, 13, 0.96);
}

.sahara-theme-dark .sahara-icon-button {
  background: rgba(35, 29, 25, 0.96);
  border-color: rgba(247, 223, 200, 0.14);
  box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.28);
}

.sahara-theme-dark .sahara-icon-glyph {
  color: #f7dfc8;
}

.sahara-theme-dark :deep(.app-page) {
  color: #f5efe8;
}

.sahara-theme-dark :deep(.app-card),
.sahara-theme-dark :deep(.app-card-soft),
.sahara-theme-dark :deep(.result-action-card),
.sahara-theme-dark :deep(.result-stage-card),
.sahara-theme-dark :deep(.study-stage-switch),
.sahara-theme-dark :deep(.study-stage-card),
.sahara-theme-dark :deep(.compare-focus-square),
.sahara-theme-dark :deep(.compare-single-card),
.sahara-theme-dark :deep(.compare-score-card),
.sahara-theme-dark :deep(.profile-stats-card),
.sahara-theme-dark :deep(.profile-settings-group),
.sahara-theme-dark :deep(.app-input),
.sahara-theme-dark :deep(.app-textarea),
.sahara-theme-dark :deep(.app-option-card),
.sahara-theme-dark :deep(.study-record-item),
.sahara-theme-dark :deep(.compare-history-item),
.sahara-theme-dark :deep(.compare-dimension-item) {
  background-color: rgba(23, 20, 18, 0.92) !important;
  border-color: rgba(125, 106, 92, 0.3) !important;
  color: #f5efe8 !important;
}

.sahara-theme-dark :deep(.app-card-title),
.sahara-theme-dark :deep(.app-card-text),
.sahara-theme-dark :deep(.app-meta-label),
.sahara-theme-dark :deep(.app-meta-value),
.sahara-theme-dark :deep(.app-tip),
.sahara-theme-dark :deep(.study-section-label),
.sahara-theme-dark :deep(.study-focus-name),
.sahara-theme-dark :deep(.study-doing-title),
.sahara-theme-dark :deep(.study-doing-goal),
.sahara-theme-dark :deep(.study-complete-title),
.sahara-theme-dark :deep(.study-status-option-text),
.sahara-theme-dark :deep(.compare-title),
.sahara-theme-dark :deep(.compare-focus-prefix),
.sahara-theme-dark :deep(.compare-focus-suffix),
.sahara-theme-dark :deep(.compare-focus-detail),
.sahara-theme-dark :deep(.compare-single-copy),
.sahara-theme-dark :deep(.compare-history-title),
.sahara-theme-dark :deep(.compare-history-date),
.sahara-theme-dark :deep(.compare-dimension-name),
.sahara-theme-dark :deep(.profile-name),
.sahara-theme-dark :deep(.profile-subtitle),
.sahara-theme-dark :deep(.profile-setting-label) {
  color: #f5efe8 !important;
}

.sahara-theme-dark :deep(.app-button-secondary),
.sahara-theme-dark :deep(.app-button-ghost) {
  background: rgba(255, 255, 255, 0.06) !important;
  border-color: rgba(125, 106, 92, 0.26) !important;
  color: #f5efe8 !important;
}

.sahara-theme-dark :deep(.app-empty-box),
.sahara-theme-dark :deep(.app-placeholder-box),
.sahara-theme-dark :deep(.result-highlight-box),
.sahara-theme-dark :deep(.result-recommend-card),
.sahara-theme-dark :deep(.study-doing-goal-box) {
  background-color: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(125, 106, 92, 0.24) !important;
}

.sahara-theme-dark :deep(.profile-switch) {
  background: rgba(194, 101, 42, 0.52) !important;
}

.sahara-theme-dark :deep(.profile-exit-button) {
  background: rgba(186, 26, 26, 0.12) !important;
  border-color: rgba(186, 26, 26, 0.18) !important;
}

.sahara-theme-dark :deep(.compare-score-card) {
  background: linear-gradient(180deg, #4a392c 0%, #35281f 100%) !important;
}

.sahara-theme-dark .sahara-bottom-nav {
  background: rgba(18, 15, 13, 0.96);
  border-top-color: rgba(125, 106, 92, 0.34);
  box-shadow: 0 -8rpx 30rpx rgba(0, 0, 0, 0.22);
}

.sahara-theme-dark .sahara-nav-item {
  color: #ba9f8b;
}

.sahara-theme-dark .sahara-nav-item-active {
  color: #ffffff;
}
</style>

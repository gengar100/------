<template>
  <SaharaFrame
    context="Growth"
    :fallback-route="STUDENT_ROUTES.result"
    show-bottom-nav
    active-tab="study"
  >
    <view class="app-page">
      <view class="app-shell">
        <view class="study-stage-switch">
          <button
            class="study-stage-option"
            :class="{ 'study-stage-option-active': studyStage === 'ready' }"
            @click="studyStage = 'ready'"
          >
            准备
          </button>
          <button
            class="study-stage-option"
            :class="{ 'study-stage-option-active': studyStage === 'doing' }"
            @click="studyStage = 'doing'"
          >
            进行
          </button>
          <button
            class="study-stage-option"
            :class="{ 'study-stage-option-active': studyStage === 'done' }"
            @click="studyStage = 'done'"
          >
            完成
          </button>
        </view>

        <view class="app-card study-stage-card">
          <view v-if="studyStage === 'ready'" class="study-ready-state">
            <view class="study-focus-block">
              <text class="study-section-label">今日目标</text>
              <text class="study-focus-name">{{ readyIntentTitle }}</text>
              <text class="app-card-text">{{ readyIntentBody }}</text>
            </view>

            <view class="study-field-block">
              <text class="study-section-label study-section-label-secondary">目标记录</text>
              <textarea
                v-model.trim="goalText"
                class="app-textarea study-ready-textarea"
                placeholder="于此静候灵感的降临..."
              ></textarea>
            </view>

            <view class="app-actions study-ready-actions">
              <button class="app-button app-button-primary" @click="handleLaunchStudy">
                确认今日航向
              </button>
            </view>
          </view>

          <view v-else-if="studyStage === 'doing'" class="study-doing-state">
            <view class="study-doing-orb">
              <text class="study-doing-orb-text">✦</text>
            </view>

            <view class="study-doing-copy">
              <text class="study-doing-title">沉浸于智慧之中...</text>
              <text class="app-card-text study-doing-note">{{ doingDescriptionText }}</text>
            </view>

            <view
              class="study-slider-track"
              @touchstart="handleSliderStart"
              @touchmove.stop.prevent="handleSliderMove"
              @touchend="handleSliderRelease"
              @touchcancel="resetStudySlider"
            >
              <view class="study-slider-fill" :style="sliderFillStyle"></view>
              <text class="study-slider-hint">{{ sliderHintText }}</text>
              <view
                class="study-slider-knob"
                :class="{ 'study-slider-knob-dragging': sliderDragging }"
                :style="sliderKnobStyle"
              >
                <text class="study-slider-knob-text">›</text>
              </view>
            </view>
          </view>

          <view v-else class="study-done-state">
            <view class="study-complete-banner">
              <view class="study-complete-icon">
                <text class="study-complete-icon-text">✓</text>
              </view>
              <view class="study-complete-copy">
                <text class="study-complete-title">灵感已撷取</text>
                <text class="app-tip">此段旅程已化作你生命中的永恒回响。</text>
              </view>
            </view>

            <view class="study-field-block">
              <text class="study-section-label study-section-label-secondary">完成情况</text>
              <textarea
                v-model.trim="recordText"
                class="app-textarea study-done-textarea"
                placeholder="此刻的心境，若用一词形容..."
              ></textarea>
              <view class="study-status-options study-status-options-inline">
                <view
                  v-for="option in STATUS_OPTIONS"
                  :key="option.value"
                  class="study-status-option"
                  :class="{ 'study-status-option-active': recordStatus === option.value }"
                  @click="recordStatus = option.value"
                >
                  <text class="study-status-option-text">{{ option.label }}</text>
                </view>
              </view>
            </view>

            <view class="app-actions study-done-actions">
              <button class="app-button study-archive-button" @click="handleArchiveStudy">
                归档并沉淀
              </button>
            </view>
          </view>
        </view>

        <view class="sahara-detail-section">
          <button class="sahara-detail-toggle" @click="historyExpanded = !historyExpanded">
            <view class="sahara-detail-toggle-copy">
              <text class="sahara-detail-label">学习回顾</text>
              <text class="sahara-detail-title">历史记录</text>
            </view>
            <text class="sahara-detail-trailing">{{ historyExpanded ? '−' : '+' }}</text>
          </button>

          <view v-if="historyExpanded" class="sahara-detail-panel">
            <view class="app-card app-card-soft study-history-card">
              <text class="app-card-title">行动记录</text>
              <text v-if="saveSummaryText" class="app-tip">{{ saveSummaryText }}</text>

              <view v-if="records.length" class="study-record-list">
                <view
                  v-for="record in records"
                  :key="record.id"
                  class="study-record-item"
                >
                  <view class="study-record-head">
                    <view class="study-record-title-wrap">
                      <view class="study-record-dot" :class="{ 'study-record-dot-active': Boolean(record.completionStatus) }"></view>
                      <text class="study-record-time">{{ formatTime(record.createdAt) }}</text>
                    </view>
                    <text v-if="getRecordStatusLabel(record)" class="study-record-status">
                      {{ getRecordStatusLabel(record) }}
                    </text>
                  </view>
                  <text class="app-card-text">{{ getRecordContent(record) }}</text>
                </view>
              </view>

              <view v-else class="app-empty-box">
                <text class="app-card-text">当前还没有学习记录，完成一次归档后会按时间倒序显示在这里。</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES } from '@/constants/routes'
import {
  getStudyGoal,
  getStudyGuidance,
  getStudyRecords,
  saveStudyContent
} from '@/services/modules/study'

const STATUS_OPTIONS = Object.freeze([
  { value: 'completed', label: '已完成' },
  { value: 'partial', label: '部分完成' },
  { value: 'pending', label: '暂未完成' }
])

const goalText = ref('')
const recordText = ref('')
const recordStatus = ref('')
const records = ref([])
const goalState = ref(createEmptyGoalState())
const studyGuidance = ref(createEmptyGuidance())
const routeSuggestedGoalText = ref('')
const routeSuggestedGoalDimensionName = ref('')
const entrySource = ref('')
const saveSummaryText = ref('')
const studyStage = ref('ready')
const historyExpanded = ref(false)
const sliderOffsetPx = ref(0)
const sliderDragStartX = ref(0)
const sliderDragging = ref(false)
const sliderMaxOffset = ref(220)
const sliderCompleteThreshold = ref(180)
const focusDimensionKey = computed(() => studyGuidance.value.dimensionKey || '')
const focusDimensionName = computed(() => studyGuidance.value.dimensionName || '今日主攻方向待锁定')
const suggestedGoalText = computed(() => studyGuidance.value.suggestedGoalText || '')
const focusDimensionHint = computed(() => {
  return studyGuidance.value.focusHint || '先把今天最小可完成的一步写下来，再进入行动状态。'
})
const currentGoalDisplay = computed(() => goalText.value.trim() || suggestedGoalText.value || '今日还未写下具体目标')
const currentGoalDisplayText = computed(() => normalizeStudyText(currentGoalDisplay.value))
const readyIntentTitle = computed(() => {
  if (focusDimensionName.value && focusDimensionName.value !== '今日主攻方向待锁定') {
    return `深化${focusDimensionName.value}中的内在秩序感`
  }

  return '沉入今日学习的内在秩序'
})
const readyIntentBody = computed(() => {
  if (currentGoalDisplayText.value && currentGoalDisplayText.value !== '今日还未写下具体目标') {
    return currentGoalDisplayText.value
  }

  return focusDimensionHint.value
})
const doingDescriptionText = computed(() => {
  if (currentGoalDisplayText.value && currentGoalDisplayText.value !== '今日还未写下具体目标') {
    return `当思维的脉络变得清晰，轻轻拂过滑块以铭刻成果。当前目标：${currentGoalDisplayText.value}`
  }

  return '当思维的脉络变得清晰，轻轻拂过滑块以铭刻成果。'
})
const sliderHintText = computed(() => {
  return sliderOffsetPx.value >= sliderCompleteThreshold.value * 0.65 ? '继续右滑完成' : '向右滑动完成'
})
const sliderKnobStyle = computed(() => {
  return {
    transform: `translateX(${sliderOffsetPx.value}px)`
  }
})
const sliderFillStyle = computed(() => {
  const percent = sliderMaxOffset.value
    ? Math.min(100, Math.max(0, (sliderOffsetPx.value / sliderMaxOffset.value) * 100))
    : 0

  return {
    width: `${percent}%`
  }
})

function createEmptyGoalState() {
  return {
    text: '',
    updatedAt: null,
    source: '',
    dimensionKey: '',
    dimensionName: '',
    suggestedGoalText: ''
  }
}

function createEmptyGuidance() {
  return {
    sourceType: 'none',
    focusSourceLabel: '',
    focusHint: '',
    entryHint: '',
    suggestedGoalSourceLabel: '',
    goalInputHint: '',
    dimensionKey: '',
    dimensionName: '',
    suggestedGoalText: '',
    profile: '',
    action: '',
    needStudyGuide: false,
    isAllRoundHigh: false
  }
}

function normalizeStudyText(value) {
  return String(value || '')
    .replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/u, '')
    .replace(/^(微目标|今日目标|当前目标|建议行动|推荐目标)[:：]\s*/u, '')
    .trim()
}

function syncStudyContent() {
  goalState.value = {
    ...createEmptyGoalState(),
    ...getStudyGoal()
  }
  studyGuidance.value = {
    ...createEmptyGuidance(),
    ...getStudyGuidance({
      source: entrySource.value,
      prefillGoal: routeSuggestedGoalText.value,
      dimensionName: routeSuggestedGoalDimensionName.value
    })
  }
  goalText.value = goalState.value.text || ''
  records.value = getStudyRecords()
}

function resolveGoalSource() {
  if (studyGuidance.value.sourceType && studyGuidance.value.sourceType !== 'none') {
    return studyGuidance.value.sourceType
  }

  if (goalState.value.source) {
    return goalState.value.source
  }

  return goalText.value.trim() ? 'manual' : ''
}

function ensureGoalPrepared() {
  if (!goalText.value.trim() && suggestedGoalText.value) {
    goalText.value = suggestedGoalText.value
  }

  if (!goalText.value.trim()) {
    uni.showToast({
      title: '请先写下今日目标',
      icon: 'none'
    })
    return false
  }

  return true
}

function persistGoalOnly(showToast = true) {
  if (!ensureGoalPrepared()) {
    return false
  }

  const result = saveStudyContent({
    goalText: goalText.value,
    goalMeta: {
      source: resolveGoalSource(),
      dimensionKey: focusDimensionKey.value,
      dimensionName: focusDimensionName.value === '今日主攻方向待锁定' ? '' : focusDimensionName.value,
      suggestedGoalText: suggestedGoalText.value
    }
  })

  goalState.value = {
    ...createEmptyGoalState(),
    ...(result.goal || {})
  }
  records.value = result.records || getStudyRecords()
  saveSummaryText.value = result.goalChanged ? '今日目标已更新。' : '当前沿用已保存目标。'

  if (showToast) {
    uni.showToast({
      title: '目标已暂存',
      icon: 'none'
    })
  }

  return true
}

function handleLaunchStudy() {
  if (!persistGoalOnly(false)) {
    return
  }

  resetStudySlider()
  studyStage.value = 'doing'
  saveSummaryText.value = '已确认今日航向，开始本轮行动。'
}

function markStudyDone() {
  if (!ensureGoalPrepared()) {
    return
  }

  resetStudySlider()
  studyStage.value = 'done'
  saveSummaryText.value = '今日行动已进入归档阶段，请补充完成情况与复盘。'
}

function syncSliderThreshold() {
  try {
    const systemInfo = uni.getSystemInfoSync()
    const windowWidth = Number(systemInfo?.windowWidth || 375)
    sliderMaxOffset.value = Math.max(180, windowWidth - 120)
    sliderCompleteThreshold.value = Math.max(150, sliderMaxOffset.value * 0.78)
  } catch (error) {
    sliderMaxOffset.value = 220
    sliderCompleteThreshold.value = 180
  }
}

function resetStudySlider() {
  sliderOffsetPx.value = 0
  sliderDragStartX.value = 0
  sliderDragging.value = false
}

function getTouchPageX(event) {
  const touch = event?.touches?.[0] || event?.changedTouches?.[0]
  return Number(touch?.pageX || touch?.clientX || 0)
}

function handleSliderStart(event) {
  sliderDragging.value = true
  sliderDragStartX.value = getTouchPageX(event) - sliderOffsetPx.value
}

function handleSliderMove(event) {
  if (!sliderDragging.value) {
    return
  }

  const nextOffset = getTouchPageX(event) - sliderDragStartX.value
  sliderOffsetPx.value = Math.min(sliderMaxOffset.value, Math.max(0, nextOffset))
}

function handleSliderRelease() {
  sliderDragging.value = false

  if (sliderOffsetPx.value >= sliderCompleteThreshold.value) {
    markStudyDone()
    return
  }

  resetStudySlider()
}

function handleArchiveStudy() {
  if (!goalText.value.trim() && !recordText.value.trim() && !recordStatus.value) {
    uni.showToast({
      title: '请先填写目标或记录',
      icon: 'none'
    })
    return
  }

  const result = saveStudyContent({
    goalText: goalText.value,
    recordText: recordText.value,
    recordStatus: recordStatus.value,
    goalMeta: {
      source: resolveGoalSource(),
      dimensionKey: focusDimensionKey.value,
      dimensionName: focusDimensionName.value === '今日主攻方向待锁定' ? '' : focusDimensionName.value,
      suggestedGoalText: suggestedGoalText.value
    }
  })

  goalState.value = {
    ...createEmptyGoalState(),
    ...(result.goal || {})
  }
  goalText.value = goalState.value.text || goalText.value
  recordText.value = ''
  recordStatus.value = ''
  records.value = result.records || []
  saveSummaryText.value = createSaveSummary(result)
  studyStage.value = 'ready'

  uni.showToast({
    title: '已归档',
    icon: 'none'
  })
}

function createSaveSummary(result) {
  const parts = []

  if (result.goalChanged) {
    parts.push('学习目标已更新')
  }

  if (result.recordCreated && result.record?.completionStatus) {
    parts.push(`完成情况已记录为“${getRecordStatusLabel(result.record)}”`)
  }

  if (result.recordCreated && result.record?.content) {
    parts.push('学习复盘已新增')
  }

  return parts.length ? `${parts.join('，')}。` : '当前未新增学习内容。'
}

function getRecordStatusLabel(record) {
  const option = STATUS_OPTIONS.find((item) => item.value === record?.completionStatus)
  return option?.label || ''
}

function getRecordContent(record) {
  return record?.content || '本次仅记录了完成情况，暂未填写复盘内容。'
}

function formatTime(timestamp) {
  if (!timestamp) {
    return ''
  }

  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function decodeRouteParam(value) {
  try {
    return decodeURIComponent(value || '')
  } catch (error) {
    return String(value || '')
  }
}

onLoad((options = {}) => {
  entrySource.value = options.source || ''
  routeSuggestedGoalText.value = decodeRouteParam(options.prefillGoal)
  routeSuggestedGoalDimensionName.value = decodeRouteParam(options.dimensionName)
})

onShow(() => {
  syncSliderThreshold()
  syncStudyContent()
  historyExpanded.value = false
  resetStudySlider()

  if (!goalState.value.text && suggestedGoalText.value) {
    goalText.value = suggestedGoalText.value
  }
})
</script>

<style scoped>
.study-stage-switch {
  display: flex;
  padding: 12rpx;
  border-radius: 32rpx;
  background: rgba(237, 229, 220, 0.88);
  border: none;
}

.study-stage-option {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 78rpx;
  border-radius: 24rpx;
  color: #7c6b62;
  font-size: 26rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  line-height: 1.2;
}

.study-stage-option-active {
  background: rgba(255, 255, 255, 0.88);
  color: #c2652a;
  box-shadow: 0 12rpx 24rpx rgba(92, 67, 49, 0.10);
}

.study-stage-card {
  padding: 64rpx 32rpx;
  border-radius: 48rpx;
}

.study-ready-state,
.study-doing-state,
.study-done-state {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.study-focus-block {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.study-section-label {
  color: #c2652a;
  font-size: 20rpx;
  font-weight: 900;
  letter-spacing: 3rpx;
}

.study-section-label-secondary {
  color: #765942;
}

.study-focus-name,
.study-doing-title {
  color: #221d19;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 42rpx;
  line-height: 1.18;
  font-style: italic;
}

.study-field-block {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.study-ready-textarea {
  min-height: 208rpx;
  background: rgba(249, 241, 232, 0.94);
  border-radius: 32rpx;
}

.study-doing-state {
  align-items: center;
  text-align: center;
  padding: 18rpx 0 10rpx;
}

.study-doing-orb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160rpx;
  height: 160rpx;
  border-radius: 999rpx;
  background: rgba(252, 236, 217, 0.9);
}

.study-doing-orb-text {
  color: #c2652a;
  font-size: 58rpx;
  line-height: 1;
}

.study-doing-copy {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  max-width: 520rpx;
}

.study-doing-note {
  padding: 0 20rpx;
}

.study-slider-track {
  position: relative;
  width: 100%;
  height: 128rpx;
  border-radius: 999rpx;
  background: rgba(249, 241, 232, 0.9);
  border: 2rpx solid rgba(216, 194, 181, 0.10);
  overflow: hidden;
  touch-action: none;
}

.study-slider-fill {
  position: absolute;
  left: 16rpx;
  top: 16rpx;
  bottom: 16rpx;
  width: 0;
  max-width: calc(100% - 32rpx);
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.08);
  transition: width 0.14s ease;
}

.study-slider-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  color: rgba(194, 101, 42, 0.38);
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  transform: translate(-50%, -50%);
}

.study-slider-knob {
  position: absolute;
  left: 16rpx;
  top: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #c2652a 0%, #ab5624 100%);
  box-shadow: 0 16rpx 34rpx rgba(194, 101, 42, 0.22);
  z-index: 2;
  transition: box-shadow 0.16s ease;
}

.study-slider-knob-dragging,
.study-slider-knob:active {
  box-shadow: 0 20rpx 42rpx rgba(194, 101, 42, 0.28);
}

.study-slider-knob-text {
  color: #ffffff;
  font-size: 34rpx;
  line-height: 1;
}

.study-complete-banner {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 28rpx 24rpx;
  border-radius: 32rpx;
  background: rgba(252, 248, 242, 0.8);
  border: 2rpx solid rgba(194, 101, 42, 0.10);
}

.study-complete-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  background: #c2652a;
  box-shadow: 0 12rpx 24rpx rgba(194, 101, 42, 0.18);
}

.study-complete-icon-text {
  color: #ffffff;
  font-size: 30rpx;
  line-height: 1;
}

.study-complete-copy {
  flex: 1;
}

.study-complete-title {
  display: block;
  color: #9b4f20;
  font-size: 30rpx;
  font-weight: 700;
}

.study-done-textarea {
  min-height: 108rpx;
}

.study-status-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.study-status-options-inline {
  margin-top: 2rpx;
}

.study-status-option {
  min-width: 154rpx;
  padding: 14rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.84);
  border: 2rpx solid rgba(216, 194, 181, 0.48);
  text-align: center;
}

.study-status-option-active {
  background: rgba(252, 236, 217, 0.72);
  border-color: rgba(194, 101, 42, 0.22);
}

.study-status-option-text {
  color: #43362f;
  font-size: 24rpx;
  font-weight: 600;
}

.study-record-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  margin-top: 18rpx;
}

.study-record-item {
  padding: 20rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.76);
  border: 2rpx solid rgba(216, 194, 181, 0.38);
}

.study-record-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 10rpx;
}

.study-record-title-wrap {
  display: flex;
  align-items: center;
  gap: 14rpx;
  min-width: 0;
}

.study-record-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.22);
}

.study-record-dot-active {
  background: #c2652a;
}

.study-record-time {
  color: #7c6b62;
  font-size: 22rpx;
}

.study-record-status {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.92);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 650;
}

.study-archive-button {
  background: #1c1917;
  color: #ffffff;
  box-shadow: 0 20rpx 44rpx rgba(28, 25, 23, 0.18);
}

.study-history-card {
  background: rgba(249, 241, 232, 0.72);
  border-color: rgba(216, 194, 181, 0.24);
  box-shadow: none;
}

:deep(.sahara-theme-dark) .study-archive-button {
  background: #f5f5f4;
  color: #1c1917;
}

:deep(.sahara-theme-dark) .study-section-label-secondary {
  color: #a09080;
}

:deep(.sahara-theme-dark) .study-focus-name,
:deep(.sahara-theme-dark) .study-doing-title {
  color: #f5eee7;
}

:deep(.sahara-theme-dark) .study-stage-switch,
:deep(.sahara-theme-dark) .study-slider-track,
:deep(.sahara-theme-dark) .study-ready-textarea,
:deep(.sahara-theme-dark) .study-done-textarea,
:deep(.sahara-theme-dark) .study-history-card,
:deep(.sahara-theme-dark) .study-record-item,
:deep(.sahara-theme-dark) .study-complete-banner {
  background: rgba(42, 34, 30, 0.92);
  border-color: rgba(125, 108, 96, 0.34);
}

:deep(.sahara-theme-dark) .study-stage-option,
:deep(.sahara-theme-dark) .study-section-label,
:deep(.sahara-theme-dark) .study-record-time,
:deep(.sahara-theme-dark) .study-doing-note {
  color: #c6b7aa;
}

:deep(.sahara-theme-dark) .study-stage-option-active,
:deep(.sahara-theme-dark) .study-status-option,
:deep(.sahara-theme-dark) .study-record-status {
  background: rgba(255, 255, 255, 0.06);
}
</style>

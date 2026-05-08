<template>
  <SaharaFrame
    context="Reflect"
    :show-topbar="false"
    show-bottom-nav
    active-tab="result"
  >
    <view class="app-page">
      <view class="app-shell">
        <view class="result-home-head">
          <text class="result-home-quote">每一分磨砺，皆是温润岁月的积淀。</text>
          <view class="result-home-title-wrap">
            <text class="result-home-title">学业自我探索</text>
          </view>
        </view>

        <view class="result-action-card-wrap" @click="goPrimaryAction">
          <view class="result-action-glow"></view>
          <view class="result-action-card">
            <view class="result-action-orb">
              <text class="result-action-symbol">◌</text>
            </view>
            <view class="result-action-copy">
              <text class="result-action-title">开始测评</text>
              <text class="result-action-subtitle">开启本次学业自我概念测评</text>
            </view>
          </view>
        </view>

        <view class="result-stage-card">
          <view class="result-stage-head">
            <text class="result-stage-label">当前阶段</text>
            <text class="result-stage-tag">{{ showFormalResult ? '已生成结果' : '等待测评' }}</text>
          </view>
          <text class="result-stage-title">
            {{ showFormalResult ? '测评结果已就绪' : '先完成一次测评' }}
          </text>
          <text class="result-stage-copy">
            {{ showFormalResult ? '打开下方评测详情，可查看整体结果、四维分析和下一步建议。' : '点击上方“开始测评”，完成后这里会展示本次结果状态。' }}
          </text>
        </view>

        <view class="sahara-detail-section">
          <button class="sahara-detail-toggle" @click="detailsExpanded = !detailsExpanded">
            <view class="sahara-detail-toggle-copy">
              <text class="sahara-detail-label">结果回顾</text>
              <text class="sahara-detail-title">评测详情</text>
            </view>
            <text class="sahara-detail-trailing">{{ detailsExpanded ? '−' : '+' }}</text>
          </button>

          <view v-if="detailsExpanded" class="sahara-detail-panel result-detail-panel">
            <view v-if="showFormalResult" class="result-layout">
              <view class="app-card result-summary-card result-detail-card">
                <text class="app-card-title">整体结果</text>
                <view class="result-summary-row">
                  <view class="result-summary-main">
                    <text class="result-summary-score">{{ summaryAverageScore }}</text>
                    <text class="result-summary-label">总均分</text>
                  </view>
                  <view class="result-summary-side">
                    <text class="app-meta-label">综合等级</text>
                    <text class="result-summary-level">{{ summaryLevelLabel }}</text>
                  </view>
                </view>
                <view class="app-divider"></view>
                <view class="result-summary-copy">
                  <text v-if="summaryTitle" class="result-summary-title">{{ summaryTitle }}</text>
                  <text class="app-card-text">{{ summaryProfile }}</text>
                  <view class="result-summary-action">
                    <text class="app-meta-label">下一步建议</text>
                    <text class="app-card-text">{{ summaryAction }}</text>
                  </view>
                  <text v-if="summaryCtaText" class="app-tip">{{ summaryCtaText }}</text>
                </view>
              </view>

              <view class="app-card app-card-soft result-detail-card">
                <text class="app-card-title">四维概览</text>
                <view v-if="hasRadarItems" class="result-radar-panel">
                  <view class="result-radar-canvas">
                    <view class="result-radar-data-area" :style="radarPolygonStyle"></view>
                    <view class="result-radar-shape result-radar-shape-outer"></view>
                    <view class="result-radar-shape result-radar-shape-middle"></view>
                    <view class="result-radar-shape result-radar-shape-inner"></view>
                    <view class="result-radar-axis result-radar-axis-vertical"></view>
                    <view class="result-radar-axis result-radar-axis-horizontal"></view>
                    <view
                      v-for="(item, index) in radarItems"
                      :key="`${item.name}-point`"
                      class="result-radar-point"
                      :style="getRadarPointStyle(item, index)"
                    ></view>
                  </view>

                  <view
                    v-for="(item, index) in radarItems"
                    :key="item.name"
                    class="result-radar-item"
                    :class="`result-radar-item-${index}`"
                  >
                    <text class="result-radar-name">{{ item.name }}</text>
                    <text class="result-radar-value">{{ formatScore(item.value) }}</text>
                  </view>
                </view>
                <view v-else class="app-empty-box">
                  <text class="app-card-text">当前四维数据暂未完整生成，你仍可先查看下方的基础结果说明。</text>
                </view>
              </view>

              <view class="app-card result-detail-card">
                <text class="app-card-title">四维结果分析</text>
                <view v-if="resolvedDimensionItems.length" class="result-dimension-list">
                  <view
                    v-for="dimension in resolvedDimensionItems"
                    :key="dimension.dimensionKey || dimension.dimensionName"
                    class="result-dimension-item"
                  >
                    <view class="app-meta-row">
                      <text class="app-card-title" style="margin-bottom: 0;">{{ getDimensionName(dimension) }}</text>
                      <text class="result-dimension-score">{{ formatScore(dimension.averageScore) }}</text>
                    </view>
                    <view class="result-dimension-meta">
                      <text class="app-meta-label">当前状态</text>
                      <text class="app-meta-value">{{ getDimensionLevelLabel(dimension) }}</text>
                    </view>
                    <view class="result-dimension-meta">
                      <text class="app-meta-label">结果解读</text>
                      <text class="app-card-text">{{ getDimensionProfile(dimension) }}</text>
                    </view>
                    <view class="result-dimension-meta">
                      <text class="app-meta-label">建议</text>
                      <text class="app-card-text">{{ getDimensionAction(dimension) }}</text>
                    </view>
                  </view>
                </view>
                <view v-else class="app-empty-box">
                  <text class="app-card-text">当前维度结果暂不可用，稍后重新进入页面即可继续查看。</text>
                </view>
              </view>

              <view class="app-card result-detail-card">
                <text class="app-card-title">当前重点</text>
                <view v-if="showBalancedTip" class="result-highlight-box">
                  <text class="app-card-text">当前四个维度表现比较接近，说明整体状态较为平稳，可以继续保持当前节奏。</text>
                </view>
                <view v-else class="result-highlight-list">
                  <view class="result-highlight-box">
                    <text class="app-meta-label">相对优势</text>
                    <text class="app-meta-value">{{ highestDimensionName }}</text>
                  </view>
                  <view class="result-highlight-box">
                    <text class="app-meta-label">优先关注</text>
                    <text class="app-meta-value">{{ lowestDimensionName }}</text>
                  </view>
                </view>
                <view v-if="showCorePainPointGuide" class="result-highlight-box result-highlight-box-accent">
                  <text class="app-meta-label">下一步建议</text>
                  <text class="app-meta-value">{{ corePainPointName }}</text>
                  <text class="app-card-text">{{ corePainPointProfile }}</text>
                  <text class="app-card-text">{{ corePainPointAction }}</text>
                  <view v-if="hasRecommendedStudyTarget" class="result-recommend-card">
                    <text class="app-meta-label">建议行动</text>
                    <text class="app-card-text">{{ corePainPointStudyTarget }}</text>
                    <button class="app-button app-button-primary result-recommend-button" @click.stop="goStudyPage('goal')">
                      带着这个目标去行动
                    </button>
                  </view>
                </view>
              </view>
            </view>

            <view v-else class="app-card result-detail-card">
              <text class="app-card-title">当前结果暂不可用</text>
              <text class="app-card-text">{{ emptyStateMessage }}</text>
              <view class="app-actions">
                <button class="app-button app-button-primary" @click="restartAssessment">
                  去完成测评
                </button>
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
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES, withLeadingSlash } from '@/constants/routes'
import {
  createPlaceholderAssessmentResult,
  getLatestAssessment,
  getLatestAssessmentWithCloud,
  resetQuestionnaireDraft
} from '@/services/modules/questionnaire'
import {
  获取异常兜底文案,
  提取核心痛点维度,
  解析综合结果展示,
  解析维度结果展示
} from '@/utils/结果展示规则'

const hasResultData = ref(false)
const result = ref(createPlaceholderAssessmentResult())
const detailsExpanded = ref(false)

const showFormalResult = computed(() => {
  return hasResultData.value && result.value && result.value.completed === true
})

const dimensionItems = computed(() => {
  if (Array.isArray(result.value?.dimensionsList) && result.value.dimensionsList.length) {
    return result.value.dimensionsList
  }

  if (result.value?.dimensions && typeof result.value.dimensions === 'object') {
    return Object.values(result.value.dimensions)
  }

  return []
})

const resolvedDimensionItems = computed(() => {
  return dimensionItems.value.map((dimension) => ({
    ...dimension,
    display: 解析维度结果展示(dimension)
  }))
})

const radarItems = computed(() => {
  const items = result.value?.radarChartData?.items
  return Array.isArray(items) ? items.slice(0, 4) : []
})

const hasRadarItems = computed(() => radarItems.value.length === 4)
const RADAR_CANVAS_CENTER = 140
const RADAR_CANVAS_RADIUS = 106
const RADAR_POINT_RADIUS = 10

const radarPolygonStyle = computed(() => {
  if (!hasRadarItems.value) {
    return {}
  }

  const ratios = radarItems.value.map(getRadarRatio)
  const radius = 38
  const top = 50 - ratios[0] * radius
  const right = 50 + ratios[1] * radius
  const bottom = 50 + ratios[2] * radius
  const left = 50 - ratios[3] * radius

  return {
    clipPath: `polygon(50% ${top}%, ${right}% 50%, 50% ${bottom}%, ${left}% 50%)`
  }
})

const summaryDisplay = computed(() => {
  return 解析综合结果展示(result.value?.summary || {})
})

const summaryAverageScore = computed(() => formatScore(result.value?.summary?.averageScore))
const summaryLevelLabel = computed(() => getLevelLabel(summaryDisplay.value.levelLabel))
const summaryTitle = computed(() => getText(summaryDisplay.value.title))
const summaryProfile = computed(() => getSuggestion(summaryDisplay.value.profile))
const summaryAction = computed(() => getSuggestion(summaryDisplay.value.action))
const summaryCtaText = computed(() => getText(summaryDisplay.value.ctaText))
const highestDimensionName = computed(() => result.value?.highestDimension?.dimensionName || '暂无')
const lowestDimensionName = computed(() => result.value?.lowestDimension?.dimensionName || '暂无')

const showBalancedTip = computed(() => {
  const highestKey = result.value?.highestDimension?.dimensionKey
  const lowestKey = result.value?.lowestDimension?.dimensionKey
  return Boolean(highestKey && lowestKey && highestKey === lowestKey)
})

const emptyStateMessage = computed(() => {
  return hasResultData.value
    ? '测评尚未完成，请先完成全部题目再查看结果'
    : '尚未生成测评结果'
})

const corePainPoint = computed(() => {
  if (result.value?.corePainPoint && result.value.corePainPoint.dimensionKey) {
    return result.value.corePainPoint
  }

  return 提取核心痛点维度(dimensionItems.value)
})

const showCorePainPointGuide = computed(() => {
  return Boolean(corePainPoint.value?.showGuide && corePainPoint.value?.needStudyGuide)
})

const corePainPointName = computed(() => corePainPoint.value?.dimensionName || '暂无')
const corePainPointProfile = computed(() => {
  return getText(corePainPoint.value?.profile, 获取异常兜底文案('invalidDimensionScore'))
})
const corePainPointAction = computed(() => getText(corePainPoint.value?.action, '查看下方四维结果分析'))
const corePainPointStudyTarget = computed(() => getText(corePainPoint.value?.studyTargetTemplate))
const hasRecommendedStudyTarget = computed(() => Boolean(corePainPointStudyTarget.value))

function applyResult(latest) {
  hasResultData.value = Boolean(latest)
  result.value = latest || createPlaceholderAssessmentResult()
}

function syncResult() {
  applyResult(getLatestAssessment())

  getLatestAssessmentWithCloud()
    .then((latest) => {
      applyResult(latest)
    })
    .catch((error) => {
      console.warn('[result] 结果页云端读取失败，已保留本地结果。', error)
    })
}

function restartAssessment() {
  resetQuestionnaireDraft()
  uni.reLaunch({
    url: withLeadingSlash(STUDENT_ROUTES.questionnaireIntro)
  })
}

function createStudyPageUrl(mode = 'default') {
  const baseUrl = withLeadingSlash(STUDENT_ROUTES.study)
  const params = []

  if (mode === 'goal' && hasRecommendedStudyTarget.value) {
    params.push('source=result')
    params.push(`dimensionName=${encodeURIComponent(corePainPointName.value)}`)
    params.push(`prefillGoal=${encodeURIComponent(corePainPointStudyTarget.value)}`)
  }

  return params.length ? `${baseUrl}?${params.join('&')}` : baseUrl
}

function goStudyPage(mode = 'default') {
  uni.navigateTo({
    url: createStudyPageUrl(mode)
  })
}

function goPrimaryAction() {
  restartAssessment()
}

function formatScore(value) {
  return value === null || value === undefined || value === '' ? '--' : value
}

function getRadarRatio(item = {}) {
  const value = Number(item.value)
  const max = Number(item.max || 5)

  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) {
    return 0
  }

  return Math.max(0, Math.min(1, value / max))
}

function getRadarAxisLength(item) {
  return Math.round(RADAR_CANVAS_RADIUS * getRadarRatio(item))
}

function getRadarPointStyle(item, index) {
  const length = getRadarAxisLength(item)
  const center = RADAR_CANVAS_CENTER
  const offset = RADAR_POINT_RADIUS

  if (index === 0) {
    return {
      left: `${center - offset}rpx`,
      top: `${center - length - offset}rpx`
    }
  }

  if (index === 1) {
    return {
      left: `${center + length - offset}rpx`,
      top: `${center - offset}rpx`
    }
  }

  if (index === 2) {
    return {
      left: `${center - offset}rpx`,
      top: `${center + length - offset}rpx`
    }
  }

  return {
    left: `${center - length - offset}rpx`,
    top: `${center - offset}rpx`
  }
}

function getText(value, fallback = '') {
  return value || fallback
}

function getLevelLabel(value) {
  return value || 获取异常兜底文案('unknownLevel')
}

function getSuggestion(value) {
  return value || 获取异常兜底文案('unknownSuggestion')
}

function resolveDimensionDisplay(dimension) {
  return dimension?.display || 解析维度结果展示(dimension)
}

function getDimensionLevelLabel(dimension) {
  return getLevelLabel(resolveDimensionDisplay(dimension).levelLabel)
}

function getDimensionProfile(dimension) {
  return getText(resolveDimensionDisplay(dimension).profile, 获取异常兜底文案('invalidDimensionScore'))
}

function getDimensionAction(dimension) {
  const display = resolveDimensionDisplay(dimension)
  return getText(display.action || display.suggestion, 获取异常兜底文案('invalidDimensionScore'))
}

function getDimensionName(dimension) {
  return dimension?.dimensionName || dimension?.name || 获取异常兜底文案('unknownDimensionName')
}

onShow(() => {
  syncResult()
  detailsExpanded.value = false
})
</script>

<style scoped>
.result-home-head {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.result-home-quote {
  color: #765942;
  font-size: 28rpx;
  font-style: italic;
  font-weight: 500;
  line-height: 1.6;
}

.result-home-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.result-home-title {
  color: #201b17;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 72rpx;
  line-height: 1.05;
}

.result-action-card-wrap {
  position: relative;
}

.result-action-glow {
  position: absolute;
  inset: -16rpx;
  border-radius: 56rpx;
  background: rgba(194, 101, 42, 0.10);
  opacity: 0;
}

.result-action-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 48rpx;
  padding: 80rpx 40rpx;
  border-radius: 48rpx;
  background: rgba(255, 255, 255, 0.96);
  border: 2rpx solid rgba(216, 194, 181, 0.30);
  box-shadow: 0 20rpx 50rpx rgba(194, 101, 42, 0.08);
}

.result-action-orb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 192rpx;
  height: 192rpx;
  border-radius: 999rpx;
  background: rgba(252, 236, 217, 0.94);
}

.result-action-score,
.result-action-symbol {
  color: #c2652a;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 96rpx;
  line-height: 1;
  font-style: italic;
}

.result-action-copy {
  text-align: center;
}

.result-action-title {
  display: block;
  color: #c2652a;
  font-size: 44rpx;
  line-height: 1.2;
  font-weight: 750;
}

.result-action-subtitle {
  display: block;
  margin-top: 16rpx;
  color: #52443b;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 1.6;
}

.result-stage-card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 34rpx 32rpx;
  border-radius: 48rpx;
  background: rgba(255, 250, 244, 0.9);
  border: 2rpx solid rgba(216, 194, 181, 0.34);
  box-shadow: 0 16rpx 38rpx rgba(58, 48, 42, 0.04);
}

.result-stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.result-stage-label {
  color: #765942;
  font-size: 24rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}

.result-stage-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 700;
}

.result-stage-title {
  color: #201b17;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1.4;
}

.result-stage-copy {
  color: #6a5b51;
  font-size: 25rpx;
  line-height: 1.65;
}

.result-detail-panel {
  padding-top: 4rpx;
}

.result-layout {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.result-detail-card {
  background: rgba(255, 255, 255, 0.84);
  border-color: rgba(216, 194, 181, 0.26);
  box-shadow: none;
}

.result-summary-card {
  padding-top: 34rpx;
}

/* Override app-shell gap for result page first screen sections */
:deep(.app-shell) {
  gap: 40rpx;
}

.result-summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.result-summary-main {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.result-summary-score {
  color: #c2652a;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 86rpx;
  line-height: 1;
  font-style: italic;
}

.result-summary-label {
  color: #87766c;
  font-size: 24rpx;
}

.result-summary-side {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  align-items: flex-end;
}

.result-summary-level {
  color: #3d3028;
  font-size: 32rpx;
  font-weight: 650;
}

.result-summary-copy {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.result-summary-title {
  color: #221d19;
  font-size: 30rpx;
  font-weight: 650;
  line-height: 1.45;
}

.result-summary-action {
  margin-top: 6rpx;
  padding-top: 16rpx;
  border-top: 2rpx solid rgba(133, 115, 106, 0.14);
}

.result-radar-panel {
  position: relative;
  height: 448rpx;
  border-radius: 26rpx;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 50%, rgba(194, 101, 42, 0.09) 0%, rgba(194, 101, 42, 0) 42%),
    linear-gradient(180deg, rgba(255, 253, 249, 0.98) 0%, rgba(253, 246, 238, 0.98) 100%);
  border: 2rpx solid rgba(194, 101, 42, 0.10);
  box-shadow: inset 0 0 0 2rpx rgba(255, 255, 255, 0.68);
}

.result-radar-canvas {
  position: absolute;
  left: 50%;
  top: 86rpx;
  width: 280rpx;
  height: 280rpx;
  transform: translateX(-50%);
}

.result-radar-data-area {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0) 44%),
    rgba(194, 101, 42, 0.22);
  transition: clip-path 0.24s ease;
}

.result-radar-shape {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 2;
  width: 150rpx;
  height: 150rpx;
  border: 2rpx solid rgba(194, 101, 42, 0.24);
  transform: translate(-50%, -50%) rotate(45deg);
}

.result-radar-shape-middle {
  width: 100rpx;
  height: 100rpx;
  border-color: rgba(194, 101, 42, 0.18);
}

.result-radar-shape-inner {
  width: 50rpx;
  height: 50rpx;
  border-color: rgba(194, 101, 42, 0.12);
}

.result-radar-axis {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 2;
  background-color: rgba(194, 101, 42, 0.14);
  transform: translate(-50%, -50%);
}

.result-radar-axis-vertical {
  width: 2rpx;
  height: 212rpx;
}

.result-radar-axis-horizontal {
  width: 212rpx;
  height: 2rpx;
}

.result-radar-point {
  position: absolute;
  z-index: 4;
  width: 18rpx;
  height: 18rpx;
  border-radius: 999rpx;
  background: #c2652a;
  border: 5rpx solid rgba(255, 251, 246, 0.96);
  box-shadow: 0 8rpx 20rpx rgba(194, 101, 42, 0.20);
}

.result-radar-item {
  position: absolute;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  min-width: 128rpx;
}

.result-radar-item-0 {
  left: 50%;
  top: 22rpx;
  transform: translateX(-50%);
}

.result-radar-item-1 {
  right: 16rpx;
  top: 50%;
  transform: translateY(-50%);
}

.result-radar-item-2 {
  left: 50%;
  bottom: 22rpx;
  transform: translateX(-50%);
}

.result-radar-item-3 {
  left: 16rpx;
  top: 50%;
  transform: translateY(-50%);
}

.result-radar-name {
  max-width: 156rpx;
  text-align: center;
  color: #51443b;
  font-size: 22rpx;
  font-weight: 650;
  line-height: 1.35;
}

.result-radar-value {
  min-width: 64rpx;
  min-height: 38rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.90);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 750;
  line-height: 38rpx;
  text-align: center;
  box-shadow: 0 8rpx 18rpx rgba(194, 101, 42, 0.08);
}

.result-dimension-list,
.result-highlight-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.result-dimension-item,
.result-highlight-box {
  padding: 28rpx 24rpx;
  border-radius: 32rpx;
  background: rgba(249, 241, 232, 0.74);
  border: 2rpx solid rgba(216, 194, 181, 0.38);
}

.result-dimension-score {
  color: #c2652a;
  font-size: 30rpx;
  font-weight: 700;
}

.result-dimension-meta {
  margin-top: 10rpx;
}

.result-highlight-box-accent {
  margin-top: 16rpx;
  background: linear-gradient(180deg, rgba(252, 236, 217, 0.82) 0%, rgba(255, 250, 244, 0.96) 100%);
  border-color: rgba(194, 101, 42, 0.14);
}

.result-recommend-card {
  margin-top: 20rpx;
  padding: 20rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.82);
  border: 2rpx solid rgba(216, 194, 181, 0.4);
}

.result-recommend-button {
  margin-top: 18rpx;
}

:deep(.sahara-theme-dark) .result-home-quote,
:deep(.sahara-theme-dark) .result-summary-label,
:deep(.sahara-theme-dark) .result-stage-label,
:deep(.sahara-theme-dark) .result-stage-copy,
:deep(.sahara-theme-dark) .result-action-subtitle,
:deep(.sahara-theme-dark) .result-radar-name {
  color: #c6b7aa;
}

:deep(.sahara-theme-dark) .result-home-title,
:deep(.sahara-theme-dark) .result-summary-title,
:deep(.sahara-theme-dark) .result-summary-level,
:deep(.sahara-theme-dark) .result-stage-title {
  color: #f5eee7;
}

:deep(.sahara-theme-dark) .result-action-card,
:deep(.sahara-theme-dark) .result-detail-card {
  background: rgba(33, 27, 23, 0.92);
  border-color: rgba(125, 108, 96, 0.34);
}

:deep(.sahara-theme-dark) .result-action-orb,
:deep(.sahara-theme-dark) .result-radar-panel,
:deep(.sahara-theme-dark) .result-highlight-box,
:deep(.sahara-theme-dark) .result-dimension-item,
:deep(.sahara-theme-dark) .result-recommend-card {
  background: rgba(54, 44, 39, 0.86);
  border-color: rgba(125, 108, 96, 0.3);
}

:deep(.sahara-theme-dark) .result-stage-card,
:deep(.sahara-theme-dark) .result-radar-value {
  background: rgba(42, 34, 30, 0.92);
  border-color: rgba(125, 108, 96, 0.34);
  color: #f5eee7;
}
</style>

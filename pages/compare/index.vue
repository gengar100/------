<template>
  <SaharaFrame
    :fallback-route="STUDENT_ROUTES.result"
    show-bottom-nav
    active-tab="compare"
  >
    <view class="app-page compare-page" :class="{ 'compare-page-dark': visualDarkMode }">
      <view class="app-shell">
        <view class="compare-head">
          <text class="compare-title">成长轨迹</text>
        </view>

        <template v-if="hasEnoughHistory">
          <view class="compare-focus-square">
            <view class="compare-focus-backdrop" aria-hidden="true">
              <view class="compare-focus-path compare-focus-path-main"></view>
              <view class="compare-focus-path compare-focus-path-side"></view>
              <view class="compare-focus-node compare-focus-node-start"></view>
              <view class="compare-focus-node compare-focus-node-mid"></view>
              <view class="compare-focus-node compare-focus-node-end"></view>
            </view>
            <view class="compare-focus-orb">
              <text class="compare-focus-orb-text">↗</text>
            </view>
            <view class="compare-focus-copy">
              <text class="compare-focus-prefix">相比过往，你在</text>
              <text class="compare-focus-emphasis">{{ heroDimensionName }}</text>
              <text class="compare-focus-suffix">{{ focusStatusText }}</text>
            </view>
            <text class="compare-focus-detail">{{ heroMessage }}</text>
          </view>

          <view class="compare-history-panel">
            <view class="compare-history-panel-head" hover-class="compare-history-panel-head-press" @click="toggleHistoryPanel">
              <view class="compare-history-panel-title-group">
                <text class="compare-section-label">历史测评记录</text>
                <text class="compare-section-meta">按时间倒序</text>
              </view>
              <view class="compare-history-panel-action">
                <text class="compare-history-panel-count">共 {{ historyPanelItems.length }} 次</text>
                <text class="compare-history-panel-toggle">{{ historyPanelOpen ? '收起' : '展开' }}</text>
              </view>
            </view>
            <view v-if="historyPanelOpen" class="compare-history-list">
              <view
                v-for="item in historyPanelItems"
                :key="item.key"
                class="compare-history-item"
                :class="{ 'compare-history-item-open': expandedHistoryKey === item.key }"
              >
                <view class="compare-history-summary" hover-class="compare-history-item-press" @click="toggleHistoryItem(item.key)">
                  <view class="compare-history-head">
                    <view class="compare-history-dot" :class="{ 'compare-history-dot-active': item.isLatest }"></view>
                    <view class="compare-history-title-group">
                      <text class="compare-history-title">{{ item.title }}</text>
                      <text class="compare-history-subtitle">{{ item.dateText }}</text>
                    </view>
                  </view>
                  <view class="compare-history-side">
                    <text class="compare-history-score">{{ item.averageScoreText }}</text>
                    <text class="compare-history-toggle">{{ expandedHistoryKey === item.key ? '收起' : '展开' }}</text>
                  </view>
                </view>
                <view v-if="expandedHistoryKey === item.key" class="compare-history-detail">
                  <view class="compare-history-metrics">
                    <view class="compare-history-metric">
                      <text class="app-meta-label">当次均分</text>
                      <text class="app-meta-value">{{ item.averageScoreText }}</text>
                    </view>
                    <view class="compare-history-metric">
                      <text class="app-meta-label">综合等级</text>
                      <text class="app-meta-value">{{ item.levelLabel }}</text>
                    </view>
                    <view class="compare-history-metric">
                      <text class="app-meta-label">相对优势</text>
                      <text class="app-meta-value">{{ item.advantageDimensionName }}</text>
                    </view>
                    <view class="compare-history-metric">
                      <text class="app-meta-label">优先关注</text>
                      <text class="app-meta-value">{{ item.focusDimensionName }}</text>
                    </view>
                  </view>
                  <view v-if="!item.isLatest" class="compare-history-latest-compare">
                    <text class="compare-history-compare-title">与最近一次相比</text>
                    <text class="compare-history-compare-copy">
                      最近一次综合均分相比本次 {{ formatDelta(item.summaryDelta) }}
                    </text>
                  </view>
                  <view v-if="item.dimensionItems.length" class="compare-history-dimension-list">
                    <view
                      v-for="dimension in item.dimensionItems"
                      :key="dimension.dimensionKey"
                      class="compare-history-dimension"
                    >
                      <view class="compare-history-dimension-head">
                        <text class="compare-history-dimension-name">{{ dimension.dimensionName }}</text>
                        <text
                          v-if="!item.isLatest"
                          class="compare-delta"
                          :class="getDeltaClass(dimension.statusKey)"
                        >
                          {{ formatDelta(dimension.delta) }}
                        </text>
                      </view>
                      <view class="compare-history-dimension-values">
                        <text class="compare-history-dimension-value">本次 {{ formatScore(dimension.recordValue) }}</text>
                        <text v-if="!item.isLatest" class="compare-history-dimension-value">最近 {{ formatScore(dimension.latestValue) }}</text>
                      </view>
                    </view>
                  </view>
                  <view v-else class="compare-history-empty">
                    <text class="app-card-text">这次记录缺少四维明细，只展示综合结果。</text>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view
            class="compare-score-card"
            :class="{ 'compare-score-card-open': compareDetailsOpen }"
          >
            <view
              class="compare-score-summary compare-score-card-interactive"
              hover-class="compare-score-card-press"
              @tap="toggleCompareDetails"
            >
              <view class="compare-score-head">
                <view class="compare-score-title-group">
                  <text class="compare-score-kicker">最近一次综合定位</text>
                  <text class="compare-score-headline">超越了 {{ currentScorePercentText }} 的同路行者</text>
                </view>
                <view class="compare-score-action">
                  <text class="compare-score-level">{{ cohortLevelLabel }}</text>
                  <text class="compare-score-toggle">{{ compareDetailsOpen ? '收起详情' : '展开详情' }}</text>
                </view>
              </view>
              <view class="compare-score-track-wrap">
                <view class="compare-score-track">
                  <view class="compare-score-bar" :style="{ width: `${currentScorePercent}%` }"></view>
                </view>
                <text class="compare-score-percent">{{ currentScorePercentText }}</text>
              </view>
              <view class="compare-score-hint-row">
                <text class="compare-score-hint">点击查看最近一次与全部历史记录的对比</text>
                <text class="compare-score-chevron">{{ compareDetailsOpen ? '∧' : '∨' }}</text>
              </view>
            </view>

            <view v-if="compareDetailsOpen" class="compare-details-card">
              <view class="compare-details-head">
                <text class="compare-details-title">与历史记录对比</text>
                <text class="compare-details-subtitle">以最近一次测评为基准，共 {{ comparisonDetailItems.length }} 条历史记录</text>
              </view>
              <view v-if="comparisonDetailItems.length" class="compare-comparison-list">
                <view
                  v-for="record in comparisonDetailItems"
                  :key="record.key"
                  class="compare-comparison-item"
                  :class="{ 'compare-comparison-item-open': expandedCompareKey === record.key }"
                >
                  <view
                    class="compare-comparison-summary"
                    hover-class="compare-comparison-summary-press"
                    @tap="toggleComparisonItem(record.key)"
                  >
                    <view class="compare-comparison-main">
                      <text class="compare-comparison-title">对比 {{ record.dateText }}</text>
                      <text class="compare-comparison-meta">{{ record.title }} · 历史均分 {{ record.averageScoreText }}</text>
                    </view>
                    <view class="compare-comparison-action">
                      <text class="compare-comparison-delta" :class="getDeltaClass(record.summaryStatusKey)">
                        综合 {{ formatDelta(record.summaryDelta) }}
                      </text>
                      <text class="compare-comparison-toggle">{{ expandedCompareKey === record.key ? '收起' : '展开' }}</text>
                    </view>
                  </view>

                  <view v-if="expandedCompareKey === record.key" class="compare-comparison-detail">
                    <view class="compare-dimension-metrics">
                      <view class="compare-dimension-metric compare-dimension-metric-primary">
                        <text class="compare-metric-label">最近一次</text>
                        <text class="compare-metric-value compare-metric-value-primary">{{ latestAverageScoreText }}</text>
                      </view>
                      <view class="compare-dimension-metric">
                        <text class="compare-metric-label">该次记录</text>
                        <text class="compare-metric-value">{{ record.averageScoreText }}</text>
                      </view>
                      <view class="compare-dimension-metric">
                        <text class="compare-metric-label">综合变化</text>
                        <text class="compare-delta compare-metric-value" :class="getDeltaClass(record.summaryStatusKey)">
                          {{ formatDelta(record.summaryDelta) }}
                        </text>
                      </view>
                    </view>

                    <view v-if="record.dimensionItems.length" class="compare-comparison-dimension-list">
                      <view
                        v-for="dimension in record.dimensionItems"
                        :key="dimension.dimensionKey"
                        class="compare-comparison-dimension"
                      >
                        <view class="compare-comparison-dimension-head">
                          <text class="compare-comparison-dimension-name">{{ dimension.dimensionName }}</text>
                          <text class="compare-delta" :class="getDeltaClass(dimension.statusKey)">
                            {{ formatDelta(dimension.delta) }}
                          </text>
                        </view>
                        <view class="compare-comparison-dimension-values">
                          <text class="compare-comparison-dimension-value">最近 {{ formatScore(dimension.latestValue) }}</text>
                          <text class="compare-comparison-dimension-value">该次 {{ formatScore(dimension.recordValue) }}</text>
                        </view>
                      </view>
                    </view>
                    <view v-else class="compare-history-empty">
                      <text class="app-card-text">这次记录缺少四维明细，只展示综合结果。</text>
                    </view>
                  </view>
                </view>
              </view>
              <view v-else class="app-empty-box">
                <text class="app-card-text">暂无可对比的历史记录。</text>
              </view>
            </view>
          </view>
        </template>

        <template v-else>
          <view class="compare-single-card">
            <view class="compare-single-orb">
              <text class="compare-single-orb-text">◌</text>
            </view>
            <text class="compare-single-title">历史对比暂未生成</text>
            <text class="compare-single-copy">
              当前历史测评次数不足，先继续沿主链路完成一次复测，这里会自动积累成长轨迹。
            </text>
            <text class="compare-single-meta">{{ latestAssessmentTimeText }}</text>
          </view>
        </template>

      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES } from '@/constants/routes'
import {
  getCompareHistoryRecords,
  getCompareHistoryRecordsWithCloud,
  getDimensionComparisonItems,
  getLatestComparisonPair,
  getMostNotableChange,
  getSummaryComparison
} from '@/services/modules/compare'
import { getSaharaThemeMode } from '@/services/modules/sahara-theme'

const historyRecords = ref([])
const compareDetailsOpen = ref(false)
const visualDarkMode = ref(false)
const historyPanelOpen = ref(true)
const expandedHistoryKey = ref('')
const expandedCompareKey = ref('')

const dimensionOrder = Object.freeze([
  'behavior_control',
  'achievement_value',
  'ability_perception',
  'emotional_experience'
])

const currentAssessment = computed(() => {
  return getLatestComparisonPair(historyRecords.value).current
})

const previousAssessment = computed(() => {
  return getLatestComparisonPair(historyRecords.value).previous
})

const hasEnoughHistory = computed(() => historyRecords.value.length >= 2)

const summaryComparison = computed(() => {
  if (!hasEnoughHistory.value) {
    return null
  }

  return getSummaryComparison(currentAssessment.value, previousAssessment.value)
})

const dimensionComparisons = computed(() => {
  if (!hasEnoughHistory.value) {
    return []
  }

  return getDimensionComparisonItems(currentAssessment.value, previousAssessment.value)
})

const notableChange = computed(() => {
  if (!hasEnoughHistory.value) {
    return null
  }

  return getMostNotableChange(currentAssessment.value, previousAssessment.value)
})

const heroDimensionName = computed(() => {
  return notableChange.value?.dimensionName || '整体状态'
})

const heroMessage = computed(() => {
  return notableChange.value?.message || getFeedbackText(summaryComparison.value?.feedbackText)
})

const focusStatusText = computed(() => {
  if (notableChange.value?.statusKey === 'down') {
    return '上出现了需要重新校准的波动'
  }

  if (notableChange.value?.statusKey === 'stable') {
    return '上保持着稳定延续'
  }

  return '上有非凡进阶'
})

const currentScorePercent = computed(() => {
  const score = Number(currentAssessment.value?.summary?.averageScore || 0)
  if (!Number.isFinite(score) || score <= 0) {
    return 0
  }

  return Math.max(0, Math.min(100, Math.round((score / 5) * 100)))
})

const currentScorePercentText = computed(() => {
  return currentScorePercent.value ? `${currentScorePercent.value}%` : '0%'
})

const latestAssessmentTimeText = computed(() => {
  return formatTime(getRecordTime(currentAssessment.value))
})

const cohortLevelLabel = computed(() => {
  return currentAssessment.value?.summary?.levelLabel || '暂无等级'
})

const latestAverageScoreText = computed(() => {
  return formatScore(currentAssessment.value?.summary?.averageScore)
})

const historyPanelItems = computed(() => {
  return historyRecords.value.map((record, index) => {
    const isLatest = index === 0
    const summaryCompare = !isLatest && currentAssessment.value
      ? getSummaryComparison(currentAssessment.value, record)
      : null
    const dimensionCompareItems = !isLatest && currentAssessment.value
      ? getDimensionComparisonItems(currentAssessment.value, record)
      : []

    return {
      key: getRecordKey(record, index),
      title: getHistoryRecordTitle(record, index),
      dateText: formatTime(getRecordTime(record)),
      isLatest,
      averageScoreText: formatScore(record?.summary?.averageScore),
      levelLabel: record?.summary?.levelLabel || '暂无等级',
      advantageDimensionName: record?.highestDimension?.dimensionName || '暂无',
      focusDimensionName:
        record?.corePainPoint?.dimensionName ||
        record?.lowestDimension?.dimensionName ||
        '暂无',
      summaryDelta: summaryCompare?.delta ?? null,
      summaryStatusKey: summaryCompare?.statusKey || '',
      dimensionItems: getHistoryDimensionItems(record, dimensionCompareItems, isLatest)
    }
  })
})

const comparisonDetailItems = computed(() => {
  return historyPanelItems.value.filter((item) => !item.isLatest)
})

function applyCompareRecords(records, options = {}) {
  const { resetUi = true } = options
  historyRecords.value = Array.isArray(records) ? records : []

  if (!hasEnoughHistory.value || resetUi) {
    compareDetailsOpen.value = false
    expandedHistoryKey.value = ''
    expandedCompareKey.value = ''
    return
  }

  if (expandedCompareKey.value && !comparisonDetailItems.value.some((item) => item.key === expandedCompareKey.value)) {
    expandedCompareKey.value = comparisonDetailItems.value[0]?.key || ''
  }
}

function syncCompareData() {
  applyCompareRecords(getCompareHistoryRecords())

  getCompareHistoryRecordsWithCloud()
    .then((records) => {
      applyCompareRecords(records, { resetUi: false })
    })
    .catch((error) => {
      console.warn('[compare] 历史对比云端读取失败，已保留本地历史。', error)
    })
}

function syncThemePreference() {
  visualDarkMode.value = getSaharaThemeMode() === 'dark'
}

function toggleCompareDetails() {
  if (!hasEnoughHistory.value) {
    return
  }

  compareDetailsOpen.value = !compareDetailsOpen.value

  if (compareDetailsOpen.value && !expandedCompareKey.value && comparisonDetailItems.value.length) {
    expandedCompareKey.value = comparisonDetailItems.value[0].key
  }
}

function toggleHistoryPanel() {
  historyPanelOpen.value = !historyPanelOpen.value
  if (!historyPanelOpen.value) {
    expandedHistoryKey.value = ''
  }
}

function toggleHistoryItem(key) {
  expandedHistoryKey.value = expandedHistoryKey.value === key ? '' : key
}

function toggleComparisonItem(key) {
  expandedCompareKey.value = expandedCompareKey.value === key ? '' : key
}

function getRecordTime(record) {
  return record?.generatedAt || record?.submittedAt || record?.clientSubmittedAt || ''
}

function getRecordKey(record, index) {
  return (
    record?.assessmentId ||
    record?._id ||
    record?.id ||
    `${getRecordTime(record) || 'record'}-${index}`
  )
}

function getDimensionSortValue(dimensionKey) {
  const index = dimensionOrder.indexOf(dimensionKey)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}

function getAssessmentDimensionList(assessment) {
  if (Array.isArray(assessment?.dimensionsList) && assessment.dimensionsList.length) {
    return [...assessment.dimensionsList]
  }

  if (assessment?.dimensions && typeof assessment.dimensions === 'object') {
    return Object.values(assessment.dimensions)
  }

  return []
}

function getHistoryDimensionItems(record, dimensionCompareItems, isLatest) {
  if (!isLatest) {
    return dimensionCompareItems.map((item) => {
      return {
        dimensionKey: item.dimensionKey,
        dimensionName: item.dimensionName,
        recordValue: item.previousValue,
        latestValue: item.currentValue,
        delta: item.delta,
        statusKey: item.statusKey
      }
    })
  }

  return getAssessmentDimensionList(record)
    .map((dimension) => {
      return {
        dimensionKey: dimension.dimensionKey || dimension.key || dimension.dimensionName,
        dimensionName: dimension.dimensionName || dimension.name || '未命名维度',
        recordValue: dimension.averageScore,
        latestValue: null,
        delta: null,
        statusKey: ''
      }
    })
    .sort((previousDimension, nextDimension) => {
      return getDimensionSortValue(previousDimension.dimensionKey) - getDimensionSortValue(nextDimension.dimensionKey)
    })
}

function getHistoryRecordTitle(record, index) {
  if (index === 0) {
    return '最近一次测评'
  }

  if (record?.summary?.levelLabel) {
    return `${record.summary.levelLabel}记录`
  }

  return `第 ${historyRecords.value.length - index} 次测评`
}

function formatTime(timestamp) {
  if (!timestamp) {
    return '时间待补充'
  }

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) {
    return '时间待补充'
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function formatScore(value) {
  return value === null || value === undefined || value === '' ? '--' : value
}

function formatDelta(value) {
  if (value === null || value === undefined) {
    return '--'
  }

  return value > 0 ? `+${value}` : `${value}`
}

function getStatusLabel(value) {
  return value || '待补充'
}

function getFeedbackText(value) {
  return value || '当前历史反馈仍在补齐中。'
}

function getDeltaClass(statusKey) {
  if (!statusKey || statusKey === 'stable' || statusKey === 'unknown') {
    return ''
  }

  return statusKey === 'up' ? 'compare-delta-up' : 'compare-delta-down'
}

function getStatusTagClass(statusKey) {
  if (!statusKey || statusKey === 'unknown') {
    return ''
  }

  if (statusKey === 'up') {
    return 'compare-status-tag-up'
  }

  if (statusKey === 'down') {
    return 'compare-status-tag-down'
  }

  return 'compare-status-tag-stable'
}

onShow(() => {
  syncCompareData()
  syncThemePreference()
})
</script>

<style scoped>
.compare-page {
  transition: background-color 0.25s ease, color 0.25s ease;
}

.compare-page-dark .compare-title,
.compare-page-dark .compare-focus-prefix,
.compare-page-dark .compare-focus-suffix,
.compare-page-dark .compare-single-copy,
.compare-page-dark .compare-history-title,
.compare-page-dark .compare-history-dimension-name,
.compare-page-dark .compare-history-compare-title,
.compare-page-dark .compare-dimension-name,
.compare-page-dark .compare-comparison-title,
.compare-page-dark .compare-comparison-dimension-name,
.compare-page-dark .compare-details-title,
.compare-page-dark .compare-metric-value,
.compare-page-dark .compare-score-kicker,
.compare-page-dark .compare-score-headline,
.compare-page-dark .compare-score-level,
.compare-page-dark .compare-score-percent,
.compare-page-dark .app-meta-label,
.compare-page-dark .app-meta-value,
.compare-page-dark .app-card-text,
.compare-page-dark .app-empty-box {
  color: #f6eee6;
}

.compare-page-dark .compare-history-subtitle,
.compare-page-dark .compare-history-toggle,
.compare-page-dark .compare-history-panel-count,
.compare-page-dark .compare-history-panel-toggle,
.compare-page-dark .compare-history-dimension-value,
.compare-page-dark .compare-history-compare-copy,
.compare-page-dark .compare-details-subtitle,
.compare-page-dark .compare-comparison-meta,
.compare-page-dark .compare-comparison-toggle,
.compare-page-dark .compare-comparison-dimension-value,
.compare-page-dark .compare-metric-label,
.compare-page-dark .compare-score-hint {
  color: rgba(246, 238, 230, 0.68);
}

.compare-page-dark .compare-score-card,
.compare-page-dark .compare-focus-square,
.compare-page-dark .compare-single-card,
.compare-page-dark .compare-history-panel,
.compare-page-dark .compare-history-item,
.compare-page-dark .compare-history-metric,
.compare-page-dark .compare-history-latest-compare,
.compare-page-dark .compare-history-dimension,
.compare-page-dark .compare-history-empty,
.compare-page-dark .compare-comparison-item,
.compare-page-dark .compare-comparison-dimension,
.compare-page-dark .compare-dimension-metric,
.compare-page-dark .compare-dimension-item {
  background: rgba(33, 28, 24, 0.86);
  border-color: rgba(216, 194, 181, 0.2);
}

.compare-page-dark .compare-details-card {
  background: transparent;
  border-color: rgba(216, 194, 181, 0.2);
}

.compare-page-dark .compare-details-toggle {
  background: rgba(33, 28, 24, 0.7);
  border-color: rgba(216, 194, 181, 0.2);
}

.compare-page-dark .compare-score-toggle,
.compare-page-dark .compare-score-chevron {
  background: rgba(255, 255, 255, 0.10);
  color: #f1b487;
}

.compare-page-dark .compare-score-track {
  background: rgba(246, 238, 230, 0.12);
}

.compare-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.compare-title {
  color: #201b17;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 48rpx;
  line-height: 1.08;
}

.compare-focus-square,
.compare-single-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  /* aspect-ratio with fallback for older mini-program base libs */
  min-height: 620rpx;
  aspect-ratio: 1 / 1;
  border-radius: 48rpx;
  background: rgba(255, 255, 255, 0.96);
  border: 2rpx solid rgba(216, 194, 181, 0.20);
  box-shadow: 0 12rpx 30rpx rgba(58, 48, 42, 0.05);
  text-align: center;
}

.compare-focus-square {
  padding: 80rpx 42rpx;
}

.compare-focus-backdrop {
  position: absolute;
  inset: 42rpx;
  pointer-events: none;
}

.compare-focus-path {
  position: absolute;
  height: 2rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.10);
  transform-origin: left center;
}

.compare-focus-path-main {
  left: 108rpx;
  right: 116rpx;
  top: 278rpx;
  transform: rotate(-18deg);
}

.compare-focus-path-side {
  left: 176rpx;
  right: 138rpx;
  top: 344rpx;
  background: rgba(216, 194, 181, 0.22);
  transform: rotate(13deg);
}

.compare-focus-node {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.16);
}

.compare-focus-node-start {
  left: 114rpx;
  top: 306rpx;
}

.compare-focus-node-mid {
  left: 292rpx;
  top: 246rpx;
}

.compare-focus-node-end {
  right: 118rpx;
  top: 194rpx;
  background: rgba(194, 101, 42, 0.24);
}

.compare-focus-orb {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 164rpx;
  height: 164rpx;
  margin-bottom: 28rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.05);
}

.compare-focus-orb-text {
  color: #c2652a;
  font-size: 58rpx;
  line-height: 1;
}

.compare-focus-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  align-items: center;
}

.compare-focus-prefix,
.compare-focus-suffix,
.compare-focus-detail,
.compare-single-copy {
  color: #52443b;
  font-size: 26rpx;
  line-height: 1.7;
}

.compare-focus-emphasis,
.compare-single-title {
  color: #c2652a;
  font-family: "EB Garamond", "Baskerville Old Face", "Times New Roman", serif;
  font-size: 48rpx;
  line-height: 1.05;
  font-style: italic;
}

.compare-focus-detail {
  position: relative;
  z-index: 1;
  margin-top: 18rpx;
  max-width: 520rpx;
}

.compare-section-label {
  color: #765942;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}

.compare-section-label-spaced {
  padding-left: 4rpx;
}

.compare-section-meta {
  color: #85736a;
  font-size: 18rpx;
}

.compare-history-panel {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 34rpx 28rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.88);
  border: 2rpx solid rgba(216, 194, 181, 0.12);
}

.compare-history-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  min-height: 64rpx;
  padding: 0 4rpx;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.compare-history-panel-head-press {
  opacity: 0.78;
  transform: scale(0.99);
}

.compare-history-panel-title-group {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.compare-history-panel-action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
  flex-shrink: 0;
}

.compare-history-panel-count {
  color: #85736a;
  font-size: 20rpx;
  font-weight: 650;
  line-height: 1.3;
}

.compare-history-panel-toggle {
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1.3;
}

.compare-history-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  animation: compareDetailIn 0.18s ease both;
}

.compare-history-item {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.92);
  border: 2rpx solid rgba(216, 194, 181, 0.10);
  transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
}

.compare-history-item-open {
  border-color: rgba(194, 101, 42, 0.22);
  background: rgba(255, 252, 248, 0.96);
}

.compare-history-item-press {
  transform: scale(0.99);
}

.compare-history-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 18rpx;
  min-height: 118rpx;
  padding: 28rpx 30rpx;
}

.compare-history-head {
  display: flex;
  align-items: center;
  gap: 14rpx;
  flex: 1;
  min-width: 0;
}

.compare-history-dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.3);
  flex-shrink: 0;
}

.compare-history-dot-active {
  background: #c2652a;
}

.compare-history-title-group {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.compare-history-title {
  color: #43362f;
  font-size: 25rpx;
  font-weight: 600;
  line-height: 1.35;
}

.compare-history-subtitle,
.compare-history-toggle,
.compare-history-dimension-value {
  color: #85736a;
  font-size: 22rpx;
  line-height: 1.4;
}

.compare-history-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
  flex-shrink: 0;
}

.compare-history-score {
  color: #c2652a;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.2;
}

.compare-history-detail {
  width: 100%;
  padding: 0 30rpx 30rpx;
  animation: compareDetailIn 0.18s ease both;
}

.compare-history-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12rpx;
}

.compare-history-metric {
  min-height: 104rpx;
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(249, 241, 232, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.24);
}

.compare-history-latest-compare {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 16rpx;
  padding: 20rpx;
  border-radius: 24rpx;
  background: rgba(194, 101, 42, 0.08);
}

.compare-history-compare-title {
  color: #765942;
  font-size: 22rpx;
  font-weight: 800;
}

.compare-history-compare-copy {
  color: #52443b;
  font-size: 24rpx;
  line-height: 1.55;
}

.compare-history-dimension-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  margin-top: 16rpx;
}

.compare-history-dimension {
  padding: 18rpx 20rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.78);
  border: 2rpx solid rgba(216, 194, 181, 0.18);
}

.compare-history-dimension-head,
.compare-history-dimension-values {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
}

.compare-history-dimension-values {
  margin-top: 8rpx;
}

.compare-history-dimension-name {
  color: #332922;
  font-size: 25rpx;
  font-weight: 700;
  line-height: 1.35;
}

.compare-history-empty {
  margin-top: 16rpx;
  padding: 22rpx;
  border-radius: 22rpx;
  background: rgba(249, 241, 232, 0.66);
}

@keyframes compareDetailIn {
  from {
    opacity: 0;
    transform: translateY(-8rpx);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.compare-score-card {
  padding: 32rpx 30rpx;
  border: 2rpx solid rgba(194, 101, 42, 0.16);
  border-radius: 34rpx;
  background: linear-gradient(180deg, rgba(255, 252, 248, 0.98), rgba(250, 242, 233, 0.94));
  box-shadow: 0 14rpx 32rpx rgba(73, 55, 42, 0.08);
}

.compare-score-summary {
  display: flex;
  flex-direction: column;
}

.compare-score-card-interactive {
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
}

.compare-score-card-open {
  border-color: rgba(194, 101, 42, 0.30);
  box-shadow: 0 18rpx 36rpx rgba(194, 101, 42, 0.12);
}

.compare-score-card-press {
  transform: scale(0.99);
  opacity: 0.94;
}

.compare-score-card-compact {
  margin-top: 2rpx;
}

.compare-score-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
  margin-bottom: 22rpx;
}

.compare-score-title-group {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.compare-score-kicker {
  color: #8a6d5c;
  font-size: 20rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.compare-score-headline {
  color: #2a221d;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 1.35;
}

.compare-score-action {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.compare-score-level {
  color: #8a786d;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.compare-score-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.10);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1;
}

.compare-score-track-wrap {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.compare-score-track {
  flex: 1;
  width: 100%;
  height: 18rpx;
  border-radius: 999rpx;
  background: rgba(216, 194, 181, 0.34);
  overflow: hidden;
  padding: 2rpx;
}

.compare-score-bar {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #bd6230, #db8b4f);
}

.compare-score-percent {
  min-width: 72rpx;
  color: #c2652a;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1;
  text-align: right;
}

.compare-score-hint-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  margin-top: 20rpx;
  padding-top: 18rpx;
  border-top: 2rpx solid rgba(216, 194, 181, 0.26);
}

.compare-score-hint {
  color: #6f5d52;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1.5;
}

.compare-score-chevron {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 44rpx;
  height: 44rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  color: #c2652a;
  font-size: 28rpx;
  font-weight: 900;
  line-height: 1;
}

.compare-dimension-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.compare-dimension-item {
  padding: 28rpx;
  border-radius: 28rpx;
  background: rgba(255, 252, 248, 0.70);
  border: 2rpx solid rgba(216, 194, 181, 0.34);
}

.compare-dimension-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  margin-bottom: 20rpx;
}

.compare-dimension-name {
  color: #221d19;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.35;
}

.compare-status-tag {
  flex-shrink: 0;
  min-width: 72rpx;
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.94);
  color: #5d5048;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1;
  text-align: center;
}

.compare-status-tag-up {
  color: #6f5519;
  background: rgba(228, 230, 175, 0.62);
}

.compare-status-tag-stable {
  color: #765942;
  background: rgba(243, 235, 226, 0.9);
}

.compare-status-tag-down {
  color: #9e3b3b;
  background: rgba(250, 229, 231, 0.92);
}

.compare-dimension-metrics {
  display: grid;
  grid-template-columns: 1.16fr 1fr 1fr;
  gap: 10rpx;
}

.compare-dimension-metric {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  min-height: 86rpx;
  padding: 14rpx 16rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.24);
}

.compare-dimension-metric-primary {
  background: rgba(194, 101, 42, 0.08);
  border-color: rgba(194, 101, 42, 0.20);
}

.compare-metric-label {
  display: block;
  color: #8a786d;
  font-size: 20rpx;
  font-weight: 700;
  line-height: 1.25;
}

.compare-metric-value {
  display: block;
  margin-top: 8rpx;
  color: #332922;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 1.1;
}

.compare-metric-value-primary {
  color: #c2652a;
  font-size: 34rpx;
}

.compare-delta {
  display: block;
  color: #2a211c;
  font-size: 30rpx;
  font-weight: 800;
}

.compare-delta-up {
  color: #6f5519;
}

.compare-delta-down {
  color: #9e3b3b;
}

.compare-dimension-feedback {
  display: block;
  margin-top: 18rpx;
  color: #6f5d52;
  font-size: 22rpx;
  line-height: 1.6;
}

.compare-details-card {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 2rpx solid rgba(216, 194, 181, 0.26);
  background: transparent;
  animation: compareDetailIn 0.18s ease both;
}

.compare-details-title {
  display: block;
  color: #2a221d;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.35;
}

.compare-details-head {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  margin-bottom: 18rpx;
}

.compare-details-subtitle {
  color: #8a786d;
  font-size: 22rpx;
  line-height: 1.5;
}

.compare-comparison-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.compare-comparison-item {
  overflow: hidden;
  border-radius: 28rpx;
  background: rgba(255, 252, 248, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.32);
}

.compare-comparison-item-open {
  border-color: rgba(194, 101, 42, 0.24);
  background: rgba(255, 250, 244, 0.88);
}

.compare-comparison-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  min-height: 116rpx;
  padding: 26rpx;
  transition: transform 0.16s ease, opacity 0.16s ease;
}

.compare-comparison-summary-press {
  opacity: 0.78;
  transform: scale(0.99);
}

.compare-comparison-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.compare-comparison-title {
  color: #2a221d;
  font-size: 27rpx;
  font-weight: 800;
  line-height: 1.35;
}

.compare-comparison-meta {
  color: #8a786d;
  font-size: 21rpx;
  line-height: 1.45;
}

.compare-comparison-action {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.compare-comparison-delta {
  color: #c2652a;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.2;
}

.compare-comparison-toggle {
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1.2;
}

.compare-comparison-detail {
  padding: 0 26rpx 26rpx;
  animation: compareDetailIn 0.18s ease both;
}

.compare-comparison-dimension-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  margin-top: 16rpx;
}

.compare-comparison-dimension {
  padding: 18rpx 20rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.22);
}

.compare-comparison-dimension-head,
.compare-comparison-dimension-values {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
}

.compare-comparison-dimension-values {
  margin-top: 8rpx;
}

.compare-comparison-dimension-name {
  color: #332922;
  font-size: 25rpx;
  font-weight: 800;
  line-height: 1.35;
}

.compare-comparison-dimension-value {
  color: #85736a;
  font-size: 22rpx;
  line-height: 1.45;
}

.compare-single-card {
  gap: 24rpx;
  padding: 42rpx;
}

.compare-single-orb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 146rpx;
  height: 146rpx;
  border-radius: 999rpx;
  background: rgba(243, 235, 226, 0.9);
}

.compare-single-orb-text {
  color: rgba(133, 115, 106, 0.4);
  font-size: 62rpx;
  line-height: 1;
}

.compare-single-meta {
  color: #85736a;
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  text-transform: uppercase;
}
</style>

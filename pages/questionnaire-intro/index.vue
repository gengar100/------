<template>
  <SaharaFrame
    context="测评说明"
    :fallback-route="STUDENT_ROUTES.result"
  >
    <view class="app-page">
      <view class="app-shell">
        <view class="app-poster">
          <text class="app-eyebrow">测评说明</text>
          <text class="app-title">开始本次学业自我概念测评</text>
          <text class="app-description">
            先了解填写方式与页面节奏，再进入正式作答。完成后即可查看本次结果、重点维度与后续学习建议。
          </text>
          <view class="app-poster-meta">
            <text class="app-meta-pill">{{ QUESTIONNAIRE_META.totalQuestions }} 题</text>
            <text class="app-meta-pill">每页 {{ QUESTIONNAIRE_META.pageSize }} 题</text>
            <text class="app-meta-pill">共 {{ QUESTIONNAIRE_META.totalPages }} 页</text>
          </view>
        </view>

        <view class="app-card">
          <text class="app-card-title">开始前请先了解</text>
          <view class="intro-step-list">
            <view class="intro-step-item">
              <text class="intro-step-index">01</text>
              <text class="app-card-text">{{ QUESTIONNAIRE_META.description }}</text>
            </view>
            <view class="intro-step-item">
              <text class="intro-step-index">02</text>
              <text class="app-card-text">
                本次测评共 {{ QUESTIONNAIRE_META.totalQuestions }} 题，每页 {{ QUESTIONNAIRE_META.pageSize }} 题，共 {{ QUESTIONNAIRE_META.totalPages }} 页。
              </text>
            </view>
            <view class="intro-step-item">
              <text class="intro-step-index">03</text>
              <text class="app-card-text">请根据实际情况连续作答，完成全部题目后再提交查看结果。</text>
            </view>
          </view>
          <text class="app-tip">{{ QUESTIONNAIRE_META.instruction }}</text>
        </view>

        <view class="app-card app-card-soft">
          <view class="app-meta-row">
            <text class="app-card-title" style="margin-bottom: 0;">进入条件</text>
            <text class="app-tag" :class="{ 'intro-ready-tag': canStart }">
              {{ canStart ? '可开始' : '待完善' }}
            </text>
          </view>
          <text class="app-card-text">{{ statusText }}</text>
          <text class="app-tip">信息完整后即可开始测评，中途可按页面节奏逐步完成全部题目。</text>
        </view>

        <view class="app-actions">
          <button class="app-button app-button-secondary" @click="goProfile">
            返回修改个人信息
          </button>
          <button
            class="app-button app-button-primary"
            :class="{ 'app-button-disabled': !canStart }"
            @click="goQuestionnaire"
          >
            开始测评
          </button>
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
import { QUESTIONNAIRE_META } from '@/data/questionnaire/definition'
import { getProfileDraft, isProfileComplete } from '@/services/modules/profile'
import { isDebugModeActive } from '@/services/modules/dev-debug'

const canStart = ref(false)

const statusText = computed(() => {
  return canStart.value
    ? '个人信息已完整，可以进入问卷作答页。'
    : '个人信息尚未填写完整，当前请先返回个人信息页继续补充。'
})

function syncStatus() {
  canStart.value = isProfileComplete(getProfileDraft()) || isDebugModeActive()
}

function goProfile() {
  uni.redirectTo({
    url: withLeadingSlash(STUDENT_ROUTES.profile)
  })
}

function goQuestionnaire() {
  if (!canStart.value) {
    uni.showToast({
      title: '请先完善个人信息',
      icon: 'none'
    })
    return
  }

  uni.redirectTo({
    url: withLeadingSlash(STUDENT_ROUTES.questionnaire)
  })
}

onShow(() => {
  syncStatus()
})
</script>

<style scoped>
.intro-step-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.intro-step-item {
  display: flex;
  align-items: flex-start;
  gap: 18rpx;
}

.intro-step-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1;
  flex-shrink: 0;
}

.intro-ready-tag {
  background: rgba(194, 101, 42, 0.14);
}
</style>

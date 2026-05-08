<template>
  <SaharaFrame
    context="问卷作答"
    :fallback-route="STUDENT_ROUTES.questionnaireIntro"
  >
    <view class="app-page">
      <view class="app-shell">
        <view class="app-poster">
          <text class="app-eyebrow">问卷作答</text>
          <text class="app-title">完成本次问卷作答</text>
          <text class="app-description">
            保持你的第一反应，按当前页顺序完成作答。页面会持续提示进度、缺失题目和下一步操作。
          </text>
          <view class="app-poster-meta">
            <text class="app-meta-pill">第 {{ currentPage + 1 }} / {{ meta.totalPages }} 页</text>
            <text class="app-meta-pill">每页 {{ meta.pageSize }} 题</text>
            <text class="app-meta-pill">{{ totalAnsweredCount }} / {{ totalQuestionCount }} 已完成</text>
          </view>
        </view>

        <view class="app-card app-card-soft questionnaire-progress-card">
          <view class="app-meta-row">
            <text class="app-meta-label">当前进度</text>
            <text class="app-meta-value">第 {{ currentPage + 1 }} / {{ meta.totalPages }} 页</text>
          </view>
          <view class="app-progress questionnaire-progress-bar">
            <view class="app-progress-bar" :style="{ width: `${progressPercent}%` }"></view>
          </view>
          <view class="questionnaire-status-grid">
            <view class="questionnaire-status-item">
              <text class="app-meta-label">本页已完成</text>
              <text class="app-meta-value">{{ currentAnsweredCount }} / {{ currentQuestionCount }}</text>
            </view>
            <view class="questionnaire-status-item">
              <text class="app-meta-label">全部已完成</text>
              <text class="app-meta-value">{{ totalAnsweredCount }} / {{ totalQuestionCount }}</text>
            </view>
          </view>
          <text class="app-tip questionnaire-progress-tip">{{ progressHintText }}</text>
          <text v-if="currentPageMissingText" class="questionnaire-inline-note">
            {{ currentPageMissingText }}
          </text>
          <text v-if="isLastPage" class="app-tip questionnaire-progress-tip">
            完成本页后即可提交，并查看这次测评的整体结果与四维分析。
          </text>
        </view>

        <view
          v-for="question in currentQuestions"
          :key="question.id"
          class="app-card questionnaire-question-card"
        >
          <view class="app-meta-row questionnaire-question-head">
            <text class="questionnaire-question-index">第 {{ question.order || question.number }} 题</text>
            <text class="app-tag">{{ question.dimensionName || '待接入维度' }}</text>
          </view>

          <text class="app-card-text questionnaire-question-title">{{ question.title || question.stem }}</text>

          <view class="app-divider"></view>

          <view v-if="question.options.length" class="app-option-list">
            <view
              v-for="option in question.options"
              :key="option.value"
              class="app-option-card questionnaire-option-card"
              :class="{ 'app-option-card-selected': answers[question.id] === option.value }"
              @click="updateAnswer(question.id, option.value)"
            >
              <view
                class="app-check-dot"
                :class="{ 'app-check-dot-active': answers[question.id] === option.value }"
              ></view>
              <text class="app-option-text">{{ option.label }}</text>
            </view>
          </view>

          <view v-else class="app-empty-box">
            <text class="app-card-text">
              当前仅保留题目渲染占位。正式题目与选项会继续严格按问卷数据文件渲染。
            </text>
          </view>
        </view>

        <view class="app-actions">
          <button
            class="app-button app-button-secondary"
            :disabled="currentPage === 0"
            @click="goPrevPage"
          >
            上一页
          </button>
          <button
            v-if="!isLastPage"
            class="app-button app-button-primary"
            @click="goNextPage"
          >
            继续下一页
          </button>
          <button
            v-else
            class="app-button app-button-primary"
            :loading="submitting"
            @click="submitCurrentQuestionnaire"
          >
            提交并查看结果
          </button>
        </view>

        <text v-if="submitting" class="app-tip questionnaire-submit-tip">正在生成结果，请稍候。</text>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES, withLeadingSlash } from '@/constants/routes'
import { getStudentSession } from '@/services/modules/auth'
import { getProfileDraft, isProfileComplete } from '@/services/modules/profile'
import { isDebugModeActive } from '@/services/modules/dev-debug'
import {
  createQuestionPlaceholder,
  QUESTIONNAIRE_META
} from '@/data/questionnaire/definition'
import {
  getQuestionnaireDefinition,
  getQuestionnaireDraft,
  hasOfficialQuestionnaire,
  saveQuestionnaireDraft,
  submitQuestionnaire
} from '@/services/modules/questionnaire'

const meta = QUESTIONNAIRE_META
const currentPage = ref(0)
const submitting = ref(false)
const answers = reactive({})
const definition = ref(getQuestionnaireDefinition())

const progressPercent = computed(() => {
  return ((currentPage.value + 1) / meta.totalPages) * 100
})

const isLastPage = computed(() => currentPage.value === meta.totalPages - 1)

const currentQuestionCount = computed(() => {
  return currentQuestions.value.filter((question) => !question.isPlaceholder).length
})

const currentAnsweredCount = computed(() => {
  return currentQuestions.value.filter((question) => {
    return !question.isPlaceholder && Boolean(answers[question.id])
  }).length
})

const totalQuestionCount = computed(() => {
  return definition.value.questions.filter((question) => !question.isPlaceholder).length
})

const totalAnsweredCount = computed(() => {
  return definition.value.questions.filter((question) => Boolean(answers[question.id])).length
})

const currentQuestions = computed(() => {
  const start = currentPage.value * meta.pageSize
  const end = start + meta.pageSize

  return Array.from({ length: meta.pageSize }, (_, index) => {
    return definition.value.questions[start + index] || createQuestionPlaceholder(start + index)
  }).slice(0, end - start)
})

const currentPageMissingOrders = computed(() => {
  return currentQuestions.value
    .filter((question) => !question.isPlaceholder && !answers[question.id])
    .map((question) => question.order || question.number)
})

const currentPageMissingText = computed(() => {
  if (!currentPageMissingOrders.value.length) {
    return ''
  }

  return `当前页待完成题目：第 ${currentPageMissingOrders.value.join('、第')} 题。`
})

const progressHintText = computed(() => {
  if (currentAnsweredCount.value === currentQuestionCount.value) {
    return isLastPage.value
      ? '当前页已完成，确认无误后即可提交本次问卷。'
      : '当前页已完成，可以进入下一页继续作答。'
  }

  return '先完成本页全部题目，再继续进入下一页。'
})

function syncDraft() {
  const draft = getQuestionnaireDraft()
  currentPage.value = draft.pageIndex || 0
  Object.keys(answers).forEach((key) => {
    delete answers[key]
  })
  Object.assign(answers, draft.answers || {})
}

function ensureQuestionnaireEntryReady() {
  if (isDebugModeActive()) {
    return true
  }

  const currentSession = getStudentSession()

  if (!currentSession?.storageScope) {
    uni.showToast({
      title: '请先完成登录',
      icon: 'none'
    })
    uni.reLaunch({
      url: withLeadingSlash(STUDENT_ROUTES.profile)
    })
    return false
  }

  if (!isProfileComplete(getProfileDraft())) {
    uni.showToast({
      title: '请先完善个人信息',
      icon: 'none'
    })
    uni.redirectTo({
      url: withLeadingSlash(STUDENT_ROUTES.profile)
    })
    return false
  }

  return true
}

function updateAnswer(questionId, optionValue) {
  answers[questionId] = optionValue
  persistDraft()
}

function persistDraft() {
  saveQuestionnaireDraft({
    pageIndex: currentPage.value,
    answers: { ...answers }
  })
}

function scrollQuestionnaireToTop() {
  setTimeout(() => {
    uni.pageScrollTo({
      scrollTop: 0,
      duration: 180
    })
  }, 40)
}

function goPrevPage() {
  if (currentPage.value === 0) {
    return
  }

  currentPage.value -= 1
  persistDraft()
  scrollQuestionnaireToTop()
}

function goNextPage() {
  if (hasOfficialQuestionnaire() && !isCurrentPageComplete() && !isDebugModeActive()) {
    uni.showToast({
      title: '请先完成本页全部题目',
      icon: 'none'
    })
    return
  }

  if (currentPage.value < meta.totalPages - 1) {
    currentPage.value += 1
    persistDraft()
    scrollQuestionnaireToTop()
  }
}

function isCurrentPageComplete() {
  return currentQuestions.value.every((question) => {
    if (question.isPlaceholder) {
      return true
    }
    return Boolean(answers[question.id])
  })
}

function areAllQuestionsAnswered() {
  return definition.value.questions.every((question) => {
    return Boolean(answers[question.id])
  })
}

async function submitCurrentQuestionnaire() {
  if (submitting.value) {
    return
  }

  if (hasOfficialQuestionnaire() && !areAllQuestionsAnswered() && !isDebugModeActive()) {
    uni.showToast({
      title: '请先完成全部题目',
      icon: 'none'
    })
    return
  }

  submitting.value = true
  try {
    await submitQuestionnaire({
      pageIndex: currentPage.value,
      answers: { ...answers }
    })

    uni.redirectTo({
      url: withLeadingSlash(STUDENT_ROUTES.result)
    })
  } catch (error) {
    console.error(error)
    uni.showToast({
      title: '提交问卷失败',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

onShow(() => {
  definition.value = getQuestionnaireDefinition()
  if (!ensureQuestionnaireEntryReady()) {
    return
  }
  syncDraft()
})
</script>

<style scoped>
.questionnaire-progress-card {
  padding-bottom: 24rpx;
}

.questionnaire-progress-bar {
  margin-top: 18rpx;
}

.questionnaire-status-grid {
  display: flex;
  gap: 16rpx;
  margin-top: 18rpx;
}

.questionnaire-status-item {
  flex: 1;
  padding: 20rpx 18rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.72);
  border: 2rpx solid rgba(216, 194, 181, 0.5);
}

.questionnaire-progress-tip {
  margin-top: 14rpx;
}

.questionnaire-inline-note {
  display: block;
  margin-top: 14rpx;
  padding: 16rpx 18rpx;
  border-radius: 18rpx;
  background: rgba(255, 255, 255, 0.76);
  color: #62544b;
  font-size: 23rpx;
  line-height: 1.55;
}

.questionnaire-question-card {
  padding-top: 24rpx;
}

.questionnaire-question-head {
  margin-bottom: 14rpx;
}

.questionnaire-question-index {
  color: #7a675c;
  font-size: 22rpx;
  letter-spacing: 2rpx;
  text-transform: uppercase;
}

.questionnaire-question-title {
  color: #352a24;
  font-size: 28rpx;
}

.questionnaire-option-card {
  align-items: center;
}

.questionnaire-submit-tip {
  display: block;
  text-align: center;
}
</style>

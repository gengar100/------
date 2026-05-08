import {
  QUESTIONNAIRE_META,
  QUESTIONNAIRE_QUESTIONS
} from '@/data/questionnaire/definition'
import { createQuestionnaireAnswerTemplate } from '@/data/问卷答案模板'
import { STORAGE_KEYS, createStudentScopedStorageKey } from '@/constants/storage'
import { readStorage, writeStorage } from '@/utils/storage'
import { getStudentStorageScope } from '@/services/modules/auth'
import { getProfileDraft } from '@/services/modules/profile'
import {
  getAssessmentHistoryFromCloudSafely,
  getLatestAssessmentFromCloudSafely,
  submitAssessmentToCloudSafely
} from '@/services/modules/assessment-cloud'
import { 计算问卷结果 } from '@/utils/问卷计分'

function createLocalQuestionnaireDraft() {
  return {
    ...createQuestionnaireAnswerTemplate(),
    pageIndex: 0
  }
}

function getQuestionnaireDraftStorageKey() {
  return createStudentScopedStorageKey(STORAGE_KEYS.questionnaireDraft, getStudentStorageScope())
}

function getLatestAssessmentStorageKey() {
  return createStudentScopedStorageKey(STORAGE_KEYS.latestAssessment, getStudentStorageScope())
}

function getAssessmentHistoryStorageKey() {
  return createStudentScopedStorageKey(STORAGE_KEYS.assessmentHistory, getStudentStorageScope())
}

export function getQuestionnaireDefinition() {
  return {
    meta: QUESTIONNAIRE_META,
    questions: QUESTIONNAIRE_QUESTIONS
  }
}

export function hasOfficialQuestionnaire() {
  return QUESTIONNAIRE_QUESTIONS.length === QUESTIONNAIRE_META.totalQuestions
}

export function getQuestionnaireDraft() {
  // 当前问卷草稿从本地存储读取；后续会替换为云端草稿或正式作答记录接口。
  return readStorage(getQuestionnaireDraftStorageKey(), createLocalQuestionnaireDraft())
}

export function saveQuestionnaireDraft(draft) {
  const currentDraft = getQuestionnaireDraft()
  // 当前问卷作答先保存到本地存储；后续会替换为云开发草稿保存接口。
  return writeStorage(getQuestionnaireDraftStorageKey(), {
    ...createLocalQuestionnaireDraft(),
    ...currentDraft,
    ...draft,
    profile: {
      ...currentDraft.profile,
      ...(draft.profile || {})
    },
    answers: {
      ...currentDraft.answers,
      ...(draft.answers || {})
    }
  })
}

export function resetQuestionnaireDraft() {
  return writeStorage(getQuestionnaireDraftStorageKey(), createLocalQuestionnaireDraft())
}

export function createPlaceholderAssessmentResult(submission = createLocalQuestionnaireDraft()) {
  return 计算问卷结果({
    ...createLocalQuestionnaireDraft(),
    ...submission
  })
}

export async function submitQuestionnaire(draft) {
  const submission = saveQuestionnaireDraft({
    ...draft,
    profile: {
      ...getProfileDraft()
    }
  })

  // 计分逻辑仍保持本地计算；云端只作为增强存档，不阻断本地主流程。
  const result = 计算问卷结果(submission)
  const history = getAssessmentHistory()

  // 本地结果与历史继续保留，云端提交失败时不影响结果页展示。
  writeStorage(getLatestAssessmentStorageKey(), result)
  writeStorage(getAssessmentHistoryStorageKey(), [result, ...history])
  submitAssessmentToCloudSafely(result)

  return result
}

export function getLatestAssessment() {
  // 当前结果页从本地存储读取最近一次测评结果；后续会替换为云端结果查询接口。
  return readStorage(getLatestAssessmentStorageKey(), null)
}

export function getAssessmentHistory() {
  return readStorage(getAssessmentHistoryStorageKey(), [])
}

function sortAssessmentsByTime(records = []) {
  return [...records].sort((previousRecord, nextRecord) => {
    return (
      (nextRecord.generatedAt || nextRecord.submittedAt || nextRecord.clientSubmittedAt || 0) -
      (previousRecord.generatedAt || previousRecord.submittedAt || previousRecord.clientSubmittedAt || 0)
    )
  })
}

export async function getLatestAssessmentWithCloud() {
  const cloudResult = await getLatestAssessmentFromCloudSafely()

  if (cloudResult?.hasAssessment && cloudResult.assessment) {
    return writeStorage(getLatestAssessmentStorageKey(), cloudResult.assessment)
  }

  return getLatestAssessment()
}

export async function getAssessmentHistoryWithCloud() {
  const cloudResult = await getAssessmentHistoryFromCloudSafely()
  const cloudRecords = Array.isArray(cloudResult?.assessments)
    ? sortAssessmentsByTime(cloudResult.assessments)
    : []

  if (cloudRecords.length) {
    writeStorage(getAssessmentHistoryStorageKey(), cloudRecords)
    return cloudRecords
  }

  return sortAssessmentsByTime(getAssessmentHistory())
}

export function getRetestComparisonPlaceholder() {
  return {
    enabled: false,
    message: '复测对比接口位已预留，待后续接入历史测评记录。'
  }
}

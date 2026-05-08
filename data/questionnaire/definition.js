import {
  QUESTIONNAIRE_1_META,
  QUESTIONNAIRE_1_QUESTIONS
} from '@/data/问卷一'

export const QUESTIONNAIRE_META = Object.freeze({
  questionnaireId: QUESTIONNAIRE_1_META.id,
  title: QUESTIONNAIRE_1_META.title,
  description: QUESTIONNAIRE_1_META.description,
  instruction: QUESTIONNAIRE_1_META.instruction,
  totalQuestions: QUESTIONNAIRE_1_META.totalQuestions,
  pageSize: QUESTIONNAIRE_1_META.pageSize,
  totalPages: Math.ceil(QUESTIONNAIRE_1_META.totalQuestions / QUESTIONNAIRE_1_META.pageSize)
})

// 问卷题目和选项直接复用现有数据源，避免改写原文。
export const QUESTIONNAIRE_QUESTIONS = Object.freeze(QUESTIONNAIRE_1_QUESTIONS)

export const DIMENSION_SLOTS = Object.freeze(
  QUESTIONNAIRE_1_META.dimensions.map((dimension) => ({
    key: dimension.key,
    label: dimension.name
  }))
)

export function createQuestionPlaceholder(index) {
  return {
    id: `placeholder-${index + 1}`,
    order: index + 1,
    title: '题目原文待按导师问卷逐条接入',
    options: [],
    isPlaceholder: true
  }
}

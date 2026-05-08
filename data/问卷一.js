export const QUESTIONNAIRE_1_META = {
  id: 'academic-self-concept-v1',
  title: '学业自我概念测评问卷',
  description: '请根据您的实际情况选择最符合的选项。',
  instruction:
    '请根据您的实际情况选择最符合的选项：1、完全不符合 2、大部分不符合 3、部分符合，部分不符合 4、大部分符合 5、完全符合',
  version: '1.0.0',
  totalQuestions: 20,
  pageSize: 5,
  dimensions: [
    {
      key: 'behavior_control',
      name: '学业行为自控',
      questionIds: [1, 2, 3, 4, 5]
    },
    {
      key: 'achievement_value',
      name: '学业成就价值',
      questionIds: [6, 7, 8, 9, 10]
    },
    {
      key: 'ability_perception',
      name: '学业能力知觉',
      questionIds: [11, 12, 13, 14, 15]
    },
    {
      key: 'emotional_experience',
      name: '学业情感体验',
      questionIds: [16, 17, 18, 19, 20]
    }
  ]
}

export const QUESTIONNAIRE_1_OPTIONS = [
  { label: '完全不符合', value: 1 },
  { label: '大部分不符合', value: 2 },
  { label: '部分符合，部分不符合', value: 3 },
  { label: '大部分符合', value: 4 },
  { label: '完全符合', value: 5 }
]

export const QUESTIONNAIRE_1_QUESTIONS = [
  {
    id: 1,
    order: 1,
    dimensionKey: 'behavior_control',
    dimensionName: '学业行为自控',
    title: '我在学习上很勤奋。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 2,
    order: 2,
    dimensionKey: 'behavior_control',
    dimensionName: '学业行为自控',
    title: '在学习上，我的自觉性比较高。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 3,
    order: 3,
    dimensionKey: 'behavior_control',
    dimensionName: '学业行为自控',
    title: '我在学习上很认真。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 4,
    order: 4,
    dimensionKey: 'behavior_control',
    dimensionName: '学业行为自控',
    title: '在学习上，我总是主动计划和决策。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 5,
    order: 5,
    dimensionKey: 'behavior_control',
    dimensionName: '学业行为自控',
    title: '在学习上，我会积极应对，以避免学业失败。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 6,
    order: 6,
    dimensionKey: 'achievement_value',
    dimensionName: '学业成就价值',
    title: '我认为学业成功很重要。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 7,
    order: 7,
    dimensionKey: 'achievement_value',
    dimensionName: '学业成就价值',
    title: '我渴望自己能够成为一个学识渊博的人。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 8,
    order: 8,
    dimensionKey: 'achievement_value',
    dimensionName: '学业成就价值',
    title: '我很看重自己的学业成就。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 9,
    order: 9,
    dimensionKey: 'achievement_value',
    dimensionName: '学业成就价值',
    title: '为了未来，我必须努力学习。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 10,
    order: 10,
    dimensionKey: 'achievement_value',
    dimensionName: '学业成就价值',
    title: '为了学业上有所成就，我愿意付出加倍努力。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 11,
    order: 11,
    dimensionKey: 'ability_perception',
    dimensionName: '学业能力知觉',
    title: '老师一直把我看作是最聪明（优秀）的学生之一。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 12,
    order: 12,
    dimensionKey: 'ability_perception',
    dimensionName: '学业能力知觉',
    title: '同学们都认为我的学习能力强。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 13,
    order: 13,
    dimensionKey: 'ability_perception',
    dimensionName: '学业能力知觉',
    title: '我有很强的学习能力。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 14,
    order: 14,
    dimensionKey: 'ability_perception',
    dimensionName: '学业能力知觉',
    title: '当学习一门新课时，我通常可以肯定自己的成绩会名列前茅。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 15,
    order: 15,
    dimensionKey: 'ability_perception',
    dimensionName: '学业能力知觉',
    title: '我认为我在学业上是成功。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 16,
    order: 16,
    dimensionKey: 'emotional_experience',
    dimensionName: '学业情感体验',
    title: '我为自己所取得的学业成绩感到自豪。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 17,
    order: 17,
    dimensionKey: 'emotional_experience',
    dimensionName: '学业情感体验',
    title: '在学习中，我经常感到快乐。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 18,
    order: 18,
    dimensionKey: 'emotional_experience',
    dimensionName: '学业情感体验',
    title: '学习对我来说并不是一件枯燥乏味的事情。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 19,
    order: 19,
    dimensionKey: 'emotional_experience',
    dimensionName: '学业情感体验',
    title: '我对学习充满兴趣。',
    options: QUESTIONNAIRE_1_OPTIONS
  },
  {
    id: 20,
    order: 20,
    dimensionKey: 'emotional_experience',
    dimensionName: '学业情感体验',
    title: '我喜欢学习。',
    options: QUESTIONNAIRE_1_OPTIONS
  }
]

export default {
  meta: QUESTIONNAIRE_1_META,
  questions: QUESTIONNAIRE_1_QUESTIONS
}

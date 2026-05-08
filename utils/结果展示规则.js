const 高档阈值 = 3.8
const 中档阈值 = 2.6
const 全维均衡阈值 = 0.3

const 空展示结果 = Object.freeze({
  levelKey: '',
  levelLabel: '',
  title: '',
  profile: '',
  action: '',
  ctaText: '',
  suggestion: '',
  needStudyGuide: false,
  studyTargetTemplate: null,
  isFallback: true
})

// 当前文件中的阈值与文案属于“产品展示型解释规则”，
// 用于承接 B 计算 + A 展示 的结果表达方式，不代表量表官方阈值。
// 后续和老师沟通后，如需继续调整阈值、标题、建议文案，优先只改本文件。
export const 结果展示规则说明 = Object.freeze({
  type: '产品展示型解释规则',
  note: '当前规则用于产品展示和干预引导，后续仍会根据老师确认继续调整。'
})

export const 异常兜底文案 = Object.freeze({
  invalidDimensionScore: '数据加载中小状况，请小主检查是否所有题目均已作答完毕~',
  unknownLevel: '未评估',
  unknownSuggestion: '暂无建议',
  unknownDimensionName: '未命名维度',
  unknownHistoryDelta: '待确认'
})

export const 维度规则元信息 = Object.freeze({
  behavior_control: Object.freeze({
    key: 'behavior_control',
    name: '学业行为自控',
    displayOrder: 1,
    interventionPriority: 4,
    aliases: Object.freeze(['behavior_control', '学业行为自控'])
  }),
  achievement_value: Object.freeze({
    key: 'achievement_value',
    name: '学业成就价值',
    displayOrder: 2,
    interventionPriority: 3,
    aliases: Object.freeze(['achievement_value', '学业成就价值'])
  }),
  ability_perception: Object.freeze({
    key: 'ability_perception',
    name: '学业能力知觉',
    displayOrder: 3,
    interventionPriority: 1,
    aliases: Object.freeze(['ability_perception', '学业能力知觉'])
  }),
  emotional_experience: Object.freeze({
    key: 'emotional_experience',
    name: '学业情感体验',
    displayOrder: 4,
    interventionPriority: 2,
    aliases: Object.freeze(['emotional_experience', '学业情感体验'])
  })
})

const 维度别名映射 = Object.freeze(
  Object.values(维度规则元信息).reduce((result, dimension) => {
    dimension.aliases.forEach((alias) => {
      result[alias] = dimension.key
    })
    return result
  }, {})
)

export const 综合结果分档规则 = Object.freeze([
  Object.freeze({
    levelKey: 'high',
    min: 高档阈值,
    name: '满格赋能型',
    title: '🚀 学业小助手：你简直是学业领航者！',
    profile:
      '你的测评结果非常亮眼！在学业自我概念上，你拥有很强的“内驱力”，不仅清楚为什么而学，而且对拿捏专业课充满信心。优秀的学习行为带来了好结果，好结果又强化了你的成就感，这是一个完美的正向循环。',
    action:
      '保持这个节奏！小助手建议你可以尝试“知识输出”，比如带一带周围遇到困难的同学。教别人是最高级的学习方式，这能让你的优势更加坚不可摧。',
    cta_text: '探索进阶挑战'
  }),
  Object.freeze({
    levelKey: 'medium',
    min: 中档阈值,
    max: 高档阈值,
    name: '稳步发展型',
    title: '🌱 学业小助手：你正处于蓄力生长期！',
    profile:
      '你的状态是绝大多数大学生的真实写照！整体比较平稳，但在面临高难度、高抽象性的专业课挑战时，偶尔产生动力不足或一丝自我怀疑是完全正常的“环境反馈”，这并不代表你不够好。',
    action:
      '别急着给自己贴标签！向下滑动看看你的【四维结果分析】，找找是哪一个具体维度拖了后腿。一个小小的微调就能让你实现突破！',
    cta_text: '查看短板解析'
  }),
  Object.freeze({
    levelKey: 'low',
    max: 中档阈值,
    name: '待激活型',
    title: '🔋 学业小助手：你的潜力等待探索！',
    profile:
      '抱抱你~ 最近的学业可能让你感到疲惫和迷茫。在容错率低的理工科学习中，频繁的解题失败很容易削弱我们的信心，让你产生挫败感，这其实是陷入了暂时的“负向循环”，绝不是因为你笨。',
    action:
      '咱们现在的首要任务不是马上考高分，而是“打破负向循环”。不要死磕大难题，试试把任务拆解到极小，先让自己体验到“小步子成功”的快乐。慢慢来，咱们一起找回状态！',
    cta_text: '开启破局第一步'
  })
])

export const 四维结果展示规则 = Object.freeze({
  behavior_control: Object.freeze({
    high: Object.freeze({
      levelKey: 'high',
      name: '行动派',
      profile: '你的执行力和自律性都在线！能很好地规划学习时间，遇到困难也会积极应对。',
      action: '保持这种掌控感，你可以尝试接纳更多并行的挑战任务。',
      need_study_guide: false,
      study_target_template: null
    }),
    medium_low: Object.freeze({
      levelKey: 'medium_low',
      name: '被动应对者',
      profile:
        '专业课的难度容易让我们产生畏难情绪，从而陷入“间歇性踌躇满志，持续性拖延”的循环。',
      action:
        '咱们不玩虚的！试试用小工具降低启动阻力，比如“番茄工作法”，先熬过最难受的前5分钟。',
      need_study_guide: true,
      study_target_template: '🎯 微目标：设定一个25分钟的番茄钟，期间不碰手机，只专注当前这一道作业题。'
    })
  }),
  achievement_value: Object.freeze({
    high: Object.freeze({
      levelKey: 'high',
      name: '目标清晰者',
      profile:
        '你非常清楚学习的价值所在，对未来有憧憬。这种强烈的目标感是你取得好成绩的绝佳引擎。',
      action: '继续保持长远目光，尝试把大目标拆解为当下具体的阶段性动作。',
      need_study_guide: false,
      study_target_template: null
    }),
    medium_low: Object.freeze({
      levelKey: 'medium_low',
      name: '价值迷茫期',
      profile: '“学这些理论到底有什么用？”当你感受不到知识的实用价值时，自然就失去了努力的动力。',
      action:
        '走出课本！尝试了解本专业的未来职业需求，或者动手跑通一个小Demo，建立“知识与现实”的联结。',
      need_study_guide: true,
      study_target_template:
        '🎯 微目标：花10分钟查阅招聘网站或请教老师，写下今天这节专业课在未来工作中的1个具体应用场景。'
    })
  }),
  ability_perception: Object.freeze({
    high: Object.freeze({
      levelKey: 'high',
      name: '自信控场者',
      profile: '赞！你对自己的学习能力有充足的信心。这种自信是抵御学业压力的最强护盾。',
      action: '保持对错误的宽容度，继续相信自己的能力！',
      need_study_guide: false,
      study_target_template: null
    }),
    medium_low: Object.freeze({
      levelKey: 'medium_low',
      name: '自我怀疑期',
      profile:
        '面对频繁报错的代码或算不出的公式，你可能潜意识里觉得“我不适合学这个”，陷入自我否定的怪圈。',
      action:
        '撕掉负面标签！改变归因方式——将“我不行”改为“这道题我还没找到对的方法”。不要硬刚，先积累一次小成功。',
      need_study_guide: true,
      study_target_template:
        '🎯 微目标：降低今天对自己的要求，不求做完一套卷子，只求彻底、完全地搞懂1道最基础的题，并大声夸自己一句。'
    })
  }),
  emotional_experience: Object.freeze({
    high: Object.freeze({
      levelKey: 'high',
      name: '心流体验者',
      profile: '太棒了！你能从学习中体会到乐趣和自豪感，能在专业道路上走得更开心。',
      action: '享受学习带来的纯粹心流体验吧！',
      need_study_guide: false,
      study_target_template: null
    }),
    medium_low: Object.freeze({
      levelKey: 'medium_low',
      name: '情绪过载期',
      profile:
        '学业压力似乎压得你喘不过气了，焦虑、烦躁占据了大脑，让你觉得学习成了一件极其痛苦的差事。',
      action:
        '停下来，深呼吸。现在的你不需要死磕难题，而是需要情绪急救。寻找同频的伙伴，先处理情绪，再处理学习。',
      need_study_guide: true,
      study_target_template:
        '🎯 微目标：和同桌/室友一起吐槽或讨论搞定1个难点，在完成后写下一句释放压力的爽快话。'
    })
  })
})

export const 核心痛点维度提取规则 = Object.freeze({
  maxMinGapThreshold: 全维均衡阈值,
  allRoundHighThreshold: 高档阈值,
  tiePriority: Object.freeze([
    'ability_perception',
    'emotional_experience',
    'achievement_value',
    'behavior_control'
  ])
})

export const 历史对比差值规则 = Object.freeze({
  up: Object.freeze({
    key: 'up',
    min: 0.4,
    label: '提升'
  }),
  stable: Object.freeze({
    key: 'stable',
    min: -0.39,
    max: 0.39,
    label: '稳定'
  }),
  down: Object.freeze({
    key: 'down',
    max: -0.4,
    label: '下降'
  })
})

function 规范化分数(value) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function 是有效分数(value) {
  return Number.isFinite(规范化分数(value))
}

function 规范化维度Key(source) {
  if (!source) {
    return ''
  }

  if (typeof source === 'string') {
    return 维度别名映射[source] || source
  }

  return (
    维度别名映射[source.dimensionKey] ||
    维度别名映射[source.key] ||
    维度别名映射[source.dimensionName] ||
    维度别名映射[source.name] ||
    source.dimensionKey ||
    source.key ||
    ''
  )
}

function 获取维度元信息(source) {
  const dimensionKey = 规范化维度Key(source)
  return 维度规则元信息[dimensionKey] || null
}

export function 解析维度元信息(source = {}) {
  const dimensionMeta = 获取维度元信息(source)

  if (dimensionMeta) {
    return {
      key: dimensionMeta.key,
      name: dimensionMeta.name,
      displayOrder: dimensionMeta.displayOrder,
      interventionPriority: dimensionMeta.interventionPriority
    }
  }

  const fallbackKey = 规范化维度Key(source)
  const fallbackName =
    typeof source === 'string'
      ? String(source || '').trim()
      : source.dimensionName || source.name || ''

  return {
    key: fallbackKey || '',
    name: fallbackName || '',
    displayOrder: Number.MAX_SAFE_INTEGER,
    interventionPriority: Number.MAX_SAFE_INTEGER
  }
}

function 读取已有展示值(source = {}) {
  return {
    levelLabel: source.levelLabel || '',
    title: source.title || '',
    profile: source.profile || '',
    action: source.action || '',
    ctaText: source.ctaText || '',
    suggestion: source.suggestion || '',
    needStudyGuide: Boolean(source.needStudyGuide),
    studyTargetTemplate: source.studyTargetTemplate || null
  }
}

function 获取分数档位(score) {
  const numericScore = 规范化分数(score)

  if (!Number.isFinite(numericScore)) {
    return ''
  }

  if (numericScore >= 高档阈值) {
    return 'high'
  }

  if (numericScore >= 中档阈值) {
    return 'medium'
  }

  return 'low'
}

function 获取综合结果规则(score) {
  const levelKey = 获取分数档位(score)
  return 综合结果分档规则.find((rule) => rule.levelKey === levelKey) || null
}

function 获取维度结果规则(dimension = {}) {
  const dimensionKey = 规范化维度Key(dimension)
  const levelKey = 获取分数档位(dimension.averageScore)

  if (!dimensionKey || !levelKey) {
    return {
      dimensionKey,
      scoreLevelKey: levelKey,
      presentationLevelKey: '',
      rule: null
    }
  }

  const presentationLevelKey = levelKey === 'high' ? 'high' : 'medium_low'
  const ruleSet = 四维结果展示规则[dimensionKey] || {}

  return {
    dimensionKey,
    scoreLevelKey: levelKey,
    presentationLevelKey,
    rule: ruleSet[presentationLevelKey] || null
  }
}

function 构建综合展示结果(rule, existingDisplay) {
  return {
    levelKey: rule?.levelKey || '',
    levelLabel: rule?.name || existingDisplay.levelLabel || 空展示结果.levelLabel,
    title: rule?.title || existingDisplay.title || 空展示结果.title,
    profile: rule?.profile || existingDisplay.profile || 空展示结果.profile,
    action: rule?.action || existingDisplay.action || 空展示结果.action,
    ctaText: rule?.cta_text || existingDisplay.ctaText || 空展示结果.ctaText,
    suggestion: rule?.action || existingDisplay.suggestion || 空展示结果.suggestion,
    needStudyGuide: false,
    studyTargetTemplate: null,
    isFallback: !rule
  }
}

function 构建维度展示结果(ruleInfo, existingDisplay, dimension = {}) {
  const dimensionMeta = 获取维度元信息(dimension)

  if (!是有效分数(dimension.averageScore)) {
    return {
      levelKey: '',
      scoreLevelKey: '',
      presentationLevelKey: '',
      levelLabel: existingDisplay.levelLabel || 空展示结果.levelLabel,
      title: '',
      profile: existingDisplay.profile || 获取异常兜底文案('invalidDimensionScore'),
      action: existingDisplay.action || 获取异常兜底文案('invalidDimensionScore'),
      ctaText: '',
      suggestion: existingDisplay.suggestion || 获取异常兜底文案('invalidDimensionScore'),
      needStudyGuide: false,
      studyTargetTemplate: null,
      dimensionKey: dimensionMeta?.key || 规范化维度Key(dimension),
      dimensionName:
        dimensionMeta?.name ||
        dimension.dimensionName ||
        dimension.name ||
        异常兜底文案.unknownDimensionName,
      isFallback: true
    }
  }

  return {
    levelKey: ruleInfo.rule?.levelKey || '',
    scoreLevelKey: ruleInfo.scoreLevelKey,
    presentationLevelKey: ruleInfo.presentationLevelKey,
    levelLabel: ruleInfo.rule?.name || existingDisplay.levelLabel || 空展示结果.levelLabel,
    title: '',
    profile: ruleInfo.rule?.profile || existingDisplay.profile || 空展示结果.profile,
    action: ruleInfo.rule?.action || existingDisplay.action || 空展示结果.action,
    ctaText: '',
    suggestion: ruleInfo.rule?.action || existingDisplay.suggestion || 空展示结果.suggestion,
    needStudyGuide:
      typeof ruleInfo.rule?.need_study_guide === 'boolean'
        ? ruleInfo.rule.need_study_guide
        : existingDisplay.needStudyGuide || 空展示结果.needStudyGuide,
    studyTargetTemplate:
      ruleInfo.rule?.study_target_template ??
      existingDisplay.studyTargetTemplate ??
      空展示结果.studyTargetTemplate,
    dimensionKey: dimensionMeta?.key || ruleInfo.dimensionKey,
    dimensionName:
      dimensionMeta?.name ||
      dimension.dimensionName ||
      dimension.name ||
      异常兜底文案.unknownDimensionName,
    isFallback: !ruleInfo.rule
  }
}

function 标准化维度列表(dimensionsInput) {
  const rawList = Array.isArray(dimensionsInput)
    ? dimensionsInput
    : dimensionsInput && typeof dimensionsInput === 'object'
      ? Object.values(dimensionsInput)
      : []

  return rawList
    .map((dimension) => {
      const dimensionMeta = 获取维度元信息(dimension)
      const dimensionKey = dimensionMeta?.key || 规范化维度Key(dimension)

      return {
        ...dimension,
        dimensionKey,
        dimensionName:
          dimensionMeta?.name ||
          dimension.dimensionName ||
          dimension.name ||
          异常兜底文案.unknownDimensionName,
        averageScore: 规范化分数(dimension.averageScore)
      }
    })
    .filter((dimension) => dimension.dimensionKey)
}

function 获取干预优先级(dimensionKey) {
  const fixedPriority = 核心痛点维度提取规则.tiePriority.indexOf(dimensionKey)

  if (fixedPriority !== -1) {
    return fixedPriority
  }

  return 维度规则元信息[dimensionKey]?.interventionPriority ?? Number.MAX_SAFE_INTEGER
}

export function 获取异常兜底文案(type = 'unknownSuggestion') {
  return 异常兜底文案[type] || 异常兜底文案.unknownSuggestion
}

export function 获取综合结果等级映射(summary = {}) {
  return 获取综合结果规则(summary.averageScore)?.name || ''
}

export function 获取综合结果建议映射(summary = {}) {
  return 获取综合结果规则(summary.averageScore)?.action || ''
}

export function 获取维度等级映射(dimension = {}) {
  const ruleInfo = 获取维度结果规则(dimension)
  return ruleInfo.rule?.name || ''
}

export function 获取维度建议映射(dimension = {}) {
  const ruleInfo = 获取维度结果规则(dimension)
  return ruleInfo.rule?.action || ''
}

export function 解析综合结果展示(summary = {}) {
  const existingDisplay = 读取已有展示值(summary)
  const matchedRule = 获取综合结果规则(summary.averageScore)
  return 构建综合展示结果(matchedRule, existingDisplay)
}

export function 解析维度结果展示(dimension = {}) {
  const existingDisplay = 读取已有展示值(dimension)
  const ruleInfo = 获取维度结果规则(dimension)
  return 构建维度展示结果(ruleInfo, existingDisplay, dimension)
}

export function 提取核心痛点维度(dimensionsInput) {
  const dimensionsList = 标准化维度列表(dimensionsInput)
  const validDimensions = dimensionsList.filter((dimension) => 是有效分数(dimension.averageScore))

  if (!validDimensions.length) {
    return {
      showGuide: false,
      isAllRoundHigh: false,
      reason: 'missing_dimension_score',
      dimensionKey: '',
      dimensionName: '',
      averageScore: null,
      spread: null,
      levelLabel: '',
      profile: 获取异常兜底文案('invalidDimensionScore'),
      action: '',
      needStudyGuide: false,
      studyTargetTemplate: null
    }
  }

  const scores = validDimensions.map((dimension) => dimension.averageScore)
  const lowestScore = Math.min(...scores)
  const highestScore = Math.max(...scores)
  const spread = Number((highestScore - lowestScore).toFixed(2))

  if (
    spread <= 核心痛点维度提取规则.maxMinGapThreshold &&
    lowestScore >= 核心痛点维度提取规则.allRoundHighThreshold
  ) {
    return {
      showGuide: false,
      isAllRoundHigh: true,
      reason: 'all_round_high',
      dimensionKey: '',
      dimensionName: '',
      averageScore: lowestScore,
      spread,
      levelLabel: '',
      profile: '',
      action: '',
      needStudyGuide: false,
      studyTargetTemplate: null
    }
  }

  const lowestCandidates = validDimensions
    .filter((dimension) => dimension.averageScore === lowestScore)
    .sort((prevDimension, nextDimension) => {
      return 获取干预优先级(prevDimension.dimensionKey) - 获取干预优先级(nextDimension.dimensionKey)
    })

  const selectedDimension = lowestCandidates[0]
  const selectedDisplay = 解析维度结果展示(selectedDimension)

  return {
    showGuide: true,
    isAllRoundHigh: false,
    reason:
      spread <= 核心痛点维度提取规则.maxMinGapThreshold
        ? 'balanced_but_need_focus'
        : 'lowest_dimension',
    dimensionKey: selectedDisplay.dimensionKey,
    dimensionName: selectedDisplay.dimensionName,
    averageScore: selectedDimension.averageScore,
    spread,
    levelKey: selectedDisplay.levelKey,
    levelLabel: selectedDisplay.levelLabel,
    profile: selectedDisplay.profile,
    action: selectedDisplay.action,
    needStudyGuide: Boolean(selectedDisplay.needStudyGuide),
    studyTargetTemplate: selectedDisplay.studyTargetTemplate || null
  }
}

export function 解析测评结果学习引导(result = {}) {
  const assessmentCorePainPoint =
    result?.corePainPoint && result.corePainPoint.dimensionKey
      ? result.corePainPoint
      : 提取核心痛点维度(result?.dimensionsList || result?.dimensions)

  if (!assessmentCorePainPoint?.dimensionKey && !assessmentCorePainPoint?.studyTargetTemplate) {
    return {
      sourceType: 'latest_assessment',
      dimensionKey: '',
      dimensionName: '',
      levelLabel: '',
      profile: '',
      action: '',
      needStudyGuide: false,
      studyTargetTemplate: '',
      showGuide: false,
      isAllRoundHigh: Boolean(assessmentCorePainPoint?.isAllRoundHigh),
      reason: assessmentCorePainPoint?.reason || ''
    }
  }

  const dimensionDisplay = 解析维度结果展示({
    dimensionKey: assessmentCorePainPoint.dimensionKey,
    dimensionName: assessmentCorePainPoint.dimensionName,
    averageScore: assessmentCorePainPoint.averageScore
  })
  const dimensionMeta = 解析维度元信息({
    dimensionKey: assessmentCorePainPoint.dimensionKey,
    dimensionName: assessmentCorePainPoint.dimensionName
  })

  return {
    sourceType: 'latest_assessment',
    dimensionKey: dimensionMeta.key || dimensionDisplay.dimensionKey || '',
    dimensionName:
      dimensionMeta.name ||
      dimensionDisplay.dimensionName ||
      assessmentCorePainPoint.dimensionName ||
      '',
    levelLabel: assessmentCorePainPoint.levelLabel || dimensionDisplay.levelLabel || '',
    profile: assessmentCorePainPoint.profile || dimensionDisplay.profile || '',
    action: assessmentCorePainPoint.action || dimensionDisplay.action || '',
    needStudyGuide: Boolean(
      assessmentCorePainPoint.needStudyGuide ?? dimensionDisplay.needStudyGuide
    ),
    studyTargetTemplate:
      assessmentCorePainPoint.studyTargetTemplate || dimensionDisplay.studyTargetTemplate || '',
    showGuide: Boolean(assessmentCorePainPoint.showGuide ?? dimensionDisplay.needStudyGuide),
    isAllRoundHigh: Boolean(assessmentCorePainPoint.isAllRoundHigh),
    reason: assessmentCorePainPoint.reason || ''
  }
}

export function 判定历史对比差值状态(delta) {
  const numericDelta = 规范化分数(delta)

  if (!Number.isFinite(numericDelta)) {
    return {
      statusKey: 'unknown',
      label: 获取异常兜底文案('unknownHistoryDelta'),
      delta: numericDelta
    }
  }

  if (numericDelta >= 历史对比差值规则.up.min) {
    return {
      statusKey: 历史对比差值规则.up.key,
      label: 历史对比差值规则.up.label,
      delta: numericDelta
    }
  }

  if (numericDelta <= 历史对比差值规则.down.max) {
    return {
      statusKey: 历史对比差值规则.down.key,
      label: 历史对比差值规则.down.label,
      delta: numericDelta
    }
  }

  if (
    numericDelta >= 历史对比差值规则.stable.min &&
    numericDelta <= 历史对比差值规则.stable.max
  ) {
    return {
      statusKey: 历史对比差值规则.stable.key,
      label: 历史对比差值规则.stable.label,
      delta: numericDelta
    }
  }

  return {
    statusKey: 'unknown',
    label: 获取异常兜底文案('unknownHistoryDelta'),
    delta: numericDelta
  }
}

export function 获取历史对比综合反馈(delta) {
  const status = 判定历史对比差值状态(delta)

  if (status.statusKey === 'up') {
    return {
      ...status,
      message: '这次复测相比上一次有明显提升，说明你最近的调整开始见效了，继续保持当前节奏。'
    }
  }

  if (status.statusKey === 'down') {
    return {
      ...status,
      message: '这次复测相比上一次有所回落，不必急着否定自己，更适合先回看最近的学习状态，再做小步调整。'
    }
  }

  if (status.statusKey === 'stable') {
    return {
      ...status,
      message: '这次复测整体比较稳定，说明你的状态没有明显波动，可以继续观察并微调当前学习策略。'
    }
  }

  return {
    ...status,
    message: '当前历史数据仍在补齐中，暂时无法给出更明确的复测反馈。'
  }
}

export function 获取历史对比维度反馈(delta) {
  const status = 判定历史对比差值状态(delta)

  if (status.statusKey === 'up') {
    return {
      ...status,
      message: '这个维度出现了积极变化。'
    }
  }

  if (status.statusKey === 'down') {
    return {
      ...status,
      message: '这个维度值得优先关注。'
    }
  }

  if (status.statusKey === 'stable') {
    return {
      ...status,
      message: '这个维度目前波动不大。'
    }
  }

  return {
    ...status,
    message: '当前维度差值信息仍在补齐中。'
  }
}

export function 提取历史对比关注点(items = []) {
  const validItems = Array.isArray(items)
    ? items.filter((item) => Number.isFinite(规范化分数(item?.delta)))
    : []

  if (!validItems.length) {
    return null
  }

  const normalizedItems = validItems.map((item) => {
    const dimensionMeta = 解析维度元信息(item)
    const status = 判定历史对比差值状态(item.delta)

    return {
      ...item,
      dimensionKey: dimensionMeta.key || item.dimensionKey || '',
      dimensionName: dimensionMeta.name || item.dimensionName || 获取异常兜底文案('unknownDimensionName'),
      statusKey: status.statusKey,
      statusLabel: status.label
    }
  })

  const downItems = normalizedItems
    .filter((item) => item.statusKey === 'down')
    .sort((previousItem, nextItem) => previousItem.delta - nextItem.delta)

  if (downItems.length) {
    const targetItem = downItems[0]
    return {
      type: 'down',
      title: '当前最值得关注的变化点',
      dimensionKey: targetItem.dimensionKey,
      dimensionName: targetItem.dimensionName,
      statusKey: targetItem.statusKey,
      statusLabel: targetItem.statusLabel,
      delta: targetItem.delta,
      message: `${targetItem.dimensionName} 较上次有所回落，建议优先回看最近在这个维度上的学习状态。`
    }
  }

  const upItems = normalizedItems
    .filter((item) => item.statusKey === 'up')
    .sort((previousItem, nextItem) => nextItem.delta - previousItem.delta)

  if (upItems.length) {
    const targetItem = upItems[0]
    return {
      type: 'up',
      title: '当前最值得关注的变化点',
      dimensionKey: targetItem.dimensionKey,
      dimensionName: targetItem.dimensionName,
      statusKey: targetItem.statusKey,
      statusLabel: targetItem.statusLabel,
      delta: targetItem.delta,
      message: `${targetItem.dimensionName} 出现了积极变化，可以继续保持当前这部分的推进节奏。`
    }
  }

  return {
    type: 'stable',
    title: '当前最值得关注的变化点',
    dimensionKey: '',
    dimensionName: '',
    statusKey: 'stable',
    statusLabel: '稳定',
    delta: 0,
    message: '四个维度整体波动不大，当前可以继续观察并微调。'
  }
}

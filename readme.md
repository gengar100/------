# 学业自我概念

基于 `Uni-app + 微信小程序云开发` 的微信小程序毕设项目。当前版本已经形成可演示闭环：学生端保留本地 MVP，可增强写入/读取云端测评数据；教师端基于云函数查看、筛选、统计和导出学生测评数据。

最近同步日期：`2026-05-08`

## 文档读取规则

后续判断项目状态时，优先读取本文档。本文档是当前进度、功能边界、部署方式和后续计划的唯一主入口。

当前仍可作为有效参考的文档：

- `readme.md`：当前项目总说明和进度汇总
- `CLAUDE.md`：工具协作规则和长期约束；如果与 `readme.md` 冲突，以 `readme.md` 为准
- `docs/当前项目演示说明.md`：演示流程说明
- `docs/云开发说明.md`：云集合、云函数、权限和部署说明
- `docs/系统测试记录.md`：最近一次回归记录

归档文档统一放在 `docs/archive/`，只作为历史审计材料，不作为当前实现依据。后续新增进度必须先同步到本文档；如需保留过程记录，再放入 `docs/archive/dev-log/`。

## 当前项目状态

项目当前主链路围绕学生端测评和教师端只读分析展开：

`登录/会话建立 -> 个人信息 -> 问卷说明 -> 问卷作答 -> 结果页 -> 学习目标/学习记录 -> 历史对比`

教师端入口位于学生端“我的”页底部，仅 `teachers` 集合授权账号可进入。

当前启动策略为：未登录用户可以正常进入小程序主界面；登录入口保留在“我的”页，不再自动创建 `student-session`。

## 当前已完成内容

### 1. 学生端 P0 主链路

已完成并注册到 `pages.json` 的页面：

- `pages/login/index`
- `pages/profile/index`
- `pages/questionnaire-intro/index`
- `pages/questionnaire/index`
- `pages/result/index`
- `pages/study/index`
- `pages/compare/index`

当前可走通的页面流转：

- 应用启动 -> 结果总览页（未登录也可浏览主界面）
- 个人信息 -> 问卷说明
- 结果页 Begin -> 问卷说明
- 问卷说明 -> 问卷作答
- 问卷提交 -> 结果页（更新最近一次测评结果）
- 结果页 -> 学习目标与记录
- 结果页 -> 历史对比
- 结果页 -> 重新测评
- 个人信息页 -> 微信登录 / 退出当前会话

### 2. 问卷与个人信息基础能力

- 个人信息页按 `data/个人信息字段.js` 动态渲染
- 问卷页按 `data/问卷一.js` 渲染
- 问卷固定为：
  - `20` 题
  - 每页 `5` 题
  - 共 `4` 页
  - 带进度条
- 问卷题目与选项文案保持原样，不擅自修改

### 3. 本地联调闭环

当前学生端主链路保留本地存储兜底：

- 登录后生成学生会话；退出登录后不会自动恢复登录态
- 个人信息可保存
- 问卷草稿可保存
- 提交后可调用 `utils/问卷计分.js`
- 结果页可读取最近一次测评结果
- 历史记录可用于最小版历史对比
- 学习目标与学习记录可本地保存和回显
- 登录后默认复用既有 `storageScope`，避免本地演示数据因重新登录而切走

### 4. 学习目标 / 学习记录最小版

`pages/study/index` 当前支持：

- 当前学习目标输入
- 学习记录文本框
- 单按钮保存
- 历史记录倒序列表

当前不包含：

- 番茄钟
- 课程任务树
- 提醒系统
- 勋章
- 编辑 / 删除 / 筛选

### 5. 历史对比最小版

`pages/compare/index` 当前支持：

- 无历史数据空状态
- 历史不足 2 次时的占位提示
- 历史测评记录折叠展示
- 每条历史记录可与最近一次测评记录做综合分和四维对比

当前不包含：

- 复杂图表
- 群体对比和分享

### 6. 结果页正式展示

结果页当前已整理为正式演示结构：

- 综合结果卡片
- 四维结果分布区
- 四维明细列表
- 优势 / 提升提示
- 操作按钮区

结果页当前特点：

- 严格四维，不做五维雷达图
- 正式结果区与空状态区互斥渲染
- 本地可展示最近一次测评结果
- 已接通到 `study` 页和 `compare` 页

## 当前结果规则与计分结构

### 底层计分

底层计分继续集中在：

- `utils/问卷计分.js`

当前真实结果结构包含：

- `completed`
- `answeredCount`
- `summary`
- `dimensions`
- `dimensionsList`
- `highestDimension`
- `lowestDimension`
- `corePainPoint`
- `radarChartData`
- `retestComparison`

### 结果展示规则

结果解释层已集中到：

- `utils/结果展示规则.js`

当前已收口的规则包括：

- 综合结果分档规则
- 综合结果展示文案
- 四维结果分档规则
- 四维结果展示文案
- 四维干预建议
- `study_target_template`
- 核心痛点维度提取规则
- 历史对比差值判定规则
- 异常兜底文案
- 维度 key / 中文名称映射

说明：

- 该文件当前作为结果展示规则唯一主入口
- 当前规则属于“产品展示型解释规则”，不是量表官方阈值
- 后续如需调整阈值、文案、干预建议，优先只改这个文件

### 当前四维 key

当前工程中真实使用的维度 key 为：

- `behavior_control`
- `achievement_value`
- `ability_perception`
- `emotional_experience`

## 当前本地存储

本地存储 key 统一管理在：

- `constants/storage.js`

当前学生端主链路实际使用：

- `student-session`
- `student-profile-draft::<storageScope>`
- `questionnaire-draft::<storageScope>`
- `latest-assessment::<storageScope>`
- `assessment-history::<storageScope>`
- `study-goal::<storageScope>`
- `study-records::<storageScope>`

说明：

- 当前本地存储已按登录会话分区，避免不同学生串号
- 云开发只作为增强接入；学生端本地 MVP 继续保留为兜底，不做强制迁移

## 当前服务层结构

当前 `services/modules/` 已按模块拆开：

- `auth.js`
- `profile.js`
- `questionnaire.js`
- `study.js`
- `study-local.js`
- `study-cloud.js`
- `compare.js`
- `profile-cloud.js`
- `assessment-cloud.js`
- `teacher.js`
- `teacher-cloud.js`
- `dev-debug.js`
- `sahara-theme.js`

说明：

- `study.js` 已整理为统一对外接口
- `study-local.js` 是当前真实本地实现
- `study-cloud.js` 是未来云开发占位层，当前 Study 数据不迁移云端
- `compare.js` 支持云端优先读取历史测评，本地兜底
- `teacher.js` / `teacher-cloud.js` 封装教师端云函数调用
- `dev-debug.js` 提供开发态调试开关、一键补齐样例数据和调试快捷入口
- `sahara-theme.js` 负责当前页面主题模式的本地持久化与订阅

## 云开发现状

当前项目已经接入微信云开发：

- `config/cloud.js`
- `services/cloud/wechat-cloud.js`

当前已配置环境 ID：

- `deliang-door-window-4ce22f1ce55a`

当前状态：

- 应用启动时会尝试初始化微信云开发
- 学生端个人信息和测评结果支持本地 + 云端双写
- 学生端个人信息、Result 页、Compare 页支持云端优先、本地兜底读取
- 教师端 Dashboard、学生列表、学生详情、筛选和 CSV 导出均通过云函数读取
- 教师端跨学生数据读取必须先校验 `teachers` 权限
- 当前 `study.js` 服务模式固定为 `local`

## 当前界面与调试

当前已统一整理样式的页面：

- `pages/login/index.vue`
- `pages/profile/index.vue`
- `pages/questionnaire-intro/index.vue`
- `pages/questionnaire/index.vue`
- `pages/result/index.vue`
- `pages/study/index.vue`
- `pages/compare/index.vue`

当前界面交互还包含：

- 结果页 `Begin` 按钮统一进入问卷说明页，不再因已有结果而改跳学习页
- 顶栏已精简为仅保留返回逻辑，避免与微信胶囊按钮重叠
- 页面底部导航承担主要页面切换职责

当前 DEV 调试辅助能力：

- `profile` 页提供调试模式开关
- 调试模式可跳过个人信息、问卷入口、翻页和提交的强制校验
- 支持一键补齐调试个人信息、测评结果、学习记录和历史对比数据
- 生产构建下通过 `NODE_ENV=production` 隐藏调试入口

调试方式建议：

1. 用 HBuilderX 打开项目根目录
2. 运行到微信开发者工具
3. 微信开发者工具打开编译产物目录：
   - `unpackage/dist/dev/mp-weixin`

注意：

- 不要直接用微信开发者工具打开源码根目录
- 需要先执行 `npm run cloudfunctions:sync`，再在微信开发者工具里上传部署云函数

## 当前明确未完成范围

以下内容当前仍未进入正式实现，后续继续按 MVP 边界推进：

- 历史对比解释文案深化
- 群体对比
- 问卷二主流程接入
- 勋章系统
- 复杂教师后台、教师备注、标签、导出后的文件管理
- 复杂社交 / 社区能力
- Study 页云端迁移

## 进度汇总

- `2026-04-13`：完成登录开屏迁移和首页切换的早期方案。当前策略已调整为不自动创建 `student-session`，未登录用户可进入主界面并在“我的”页手动登录。
- `2026-04-19`：完成学生端本地 MVP 阶段性整理，明确问卷、结果、学习记录、历史对比的主链路边界。
- `2026-05-07`：完成教师端增强、学生端视觉统一、结果页雷达图可见性修复、对比页历史记录折叠与单条记录对比优化。
- `2026-05-08`：完成教师端筛选和 CSV 导出回归；修复未测评学生空数据、空分数统计、空 CSV 误报成功问题；同步云开发、演示说明和测试记录文档；将历史进度和低频参考文档集中归档到 `docs/archive/`；优化结果页四维概览雷达图坐标系、标签排布和视觉样式，减少拥挤与错位。

## 当前开发约束

当前实现仍严格遵守这些边界：

- 问卷一题目文字不得擅自修改
- 问卷一选项文案不得擅自修改
- 结果必须严格四维处理
- 不做五维雷达图
- 当前优先保证学生端 MVP 和教师端演示链路稳定
- 不擅自扩展复杂教师后台、问卷二主流程、勋章、复杂统计
- 未经确认，不新增复杂后台和复杂业务规则

## 后续建议顺序

建议继续按以下顺序推进：

1. 使用真实微信开发者工具环境复验云函数部署、教师权限、筛选和 CSV 导出。
2. 为教师端学生列表增加分页或按班级/教师绑定读取，降低单次云函数读取限制。
3. 继续打磨历史对比解释层和 Study 页交互，不接入 Study 云端迁移。
4. 论文演示稳定后，再评估问卷二、教师备注、标签等扩展能力。

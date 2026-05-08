# CLAUDE.md — 学业自我概念项目规则

> 当前项目状态、进度汇总和后续计划以根目录 `readme.md` 为准。本文只保留长期协作约束；如果本文与 `readme.md` 冲突，以 `readme.md` 为准。

## 项目背景

学业自我概念微信小程序，面向大学生，帮助学生通过量表测评认识自己的学业自我概念水平，并据此设定学习目标、记录学习行动、追踪成长轨迹。

设计语言代号 **Sahara**，视觉风格以沙漠暖色调（primary=#c2652a, secondary=#765942, background=#faf5ee）为主。

## 技术栈

- **框架**: uni-app v3 (vueVersion: 3)
- **目标平台**: 微信小程序 (mp-weixin)
- **构建工具**: HBuilderX（非 Vite CLI）
- **CSS 单位**: rpx（1rem = 16px = 32rpx）
- **状态管理**: Vue 3 Composition API（ref / reactive），无 Pinia/Vuex
- **数据持久化**: uni.setStorageSync / uni.getStorageSync（本地兜底）+ 微信小程序云开发（学生资料、测评结果、教师端读取）
- **路由**: pages.json + uni.reLaunch / uni.redirectTo / uni.navigateTo

## 目录约定

```
pages/             # 页面目录，每页一个 index.vue
  result/          # 首页（结果总览）— 小程序入口页
  profile/         # 个人信息 + 登录
  questionnaire-intro/  # 问卷说明
  questionnaire/   # 问卷作答
  study/           # 学习目标与记录
  compare/         # 历史对比
  teacher/         # 教师端：权限、Dashboard、学生列表、学生详情
  login/           # 旧登录页（已废弃，保留但不作为入口）
components/        # 公共组件
  SaharaFrame.vue  # 页面框架：仅含返回按钮的顶栏 + 底部导航（无品牌字样、无菜单/profile 按钮）
  SaharaBottomNav.vue  # 底部导航栏
constants/         # 常量
  routes.js        # 路由路径常量
services/modules/  # 业务逻辑模块
  auth.js          # 登录/会话管理
  profile.js       # 个人信息
  profile-cloud.js # 个人信息云端读写
  questionnaire.js # 问卷
  assessment-cloud.js # 测评结果云端读写
  teacher.js / teacher-cloud.js # 教师端云函数调用
  study-local.js   # 学习目标与记录本地存储
  sahara-theme.js  # 暗色模式
  dev-debug.js     # 调试模式（仅 DEV 构建生效）
data/              # 静态数据
cloudfunctions/    # 微信云函数源目录
docs/archive/dev-log/ # 历史开发日志，已同步进 readme.md，不作为当前事实入口
```

## 开发工具链

- **HBuilderX CLI**: `G:/Software/HBuilderX/cli.exe`
- **微信开发者工具 CLI**: `G:/Software/微信web开发者工具/cli.bat`
- **编译命令**: `"G:/Software/HBuilderX/cli.exe" launch mp-weixin --project "D:/桌面2/毕设/学业自我概念工程文件/学业自我概念" --compile true`
- **刷新预览**: `"G:/Software/微信web开发者工具/cli.bat" open --project "D:/桌面2/毕设/学业自我概念工程文件/学业自我概念/unpackage/dist/dev/mp-weixin"`

## 开发约束

1. **不改问卷核心**：不得擅自修改问卷题目、选项、四维结构和计分逻辑
2. **不破坏本地 MVP**：云开发只作为增强接入，学生端本地存储必须继续可用
3. **主流程不可中断**：个人信息 → 问卷说明 → 问卷作答 → 结果 → 学习目标/记录 → 复测 → 对比
4. **入口页为 result**：pages.json 第一项必须是 `pages/result/index`
5. **不自动登录**：清空缓存后重新进入小程序不得自动创建 `student-session`
6. **登录在 profile 页**：未登录用户可以浏览主界面，在“我的”页手动登录
7. **暗色模式**：通过 SaharaFrame 的 `.sahara-theme-dark :deep()` 和页面内 scoped dark class 双层实现
8. **不使用 aspect-ratio**：微信小程序兼容性差，使用 padding-bottom 百分比代替
9. **SaharaFrame 已精简**：顶栏只保留 ‹ 返回按钮（无上一页时无效），不再有 leftMode/rightMode/menuItems props；页面间导航统一由底部导航栏承担
10. **调试模式**：`dev-debug.js` 提供 `isDebugModeActive()` 全局可读标记，profile 页可手动开关；开启后跳过所有必填校验（个人信息、问卷入口、翻页、提交）；仅 DEV 构建可见
11. **Begin 按钮**：首页 Begin 始终跳转问卷说明页，不因已有测评结果而改变目标
12. **教师端权限**：教师端跨学生数据查询必须经过云函数，并校验 `teachers` 集合授权

## 提交前检查项

- [ ] `pages.json` 第一项是 `pages/result/index`
- [ ] 清空缓存后不会自动创建 `student-session`
- [ ] 所有新增 CSS class 都有暗色模式对应覆盖
- [ ] HBuilderX 编译无报错
- [ ] 微信开发者工具预览无控制台错误
- [ ] 教师端筛选、详情、导出均通过云函数读取，不直接裸查跨学生集合

## 协作规则

- **CLAUDE.md**: 仅保存长期稳定规则，由用户说"更新项目记忆"时触发更新
- **readme.md**: 当前进度、功能边界和后续计划的唯一主入口
- **docs/archive/dev-log/**: 历史过程记录，只有需要追溯时读取，不作为当前事实入口
- **codex.md**: 若存在，视为其他代理工具的说明文件，不修改、不合并、不作为规则来源；如与 CLAUDE.md 冲突，停止并报告
- 不擅自修改未涉及的模块
- 不确定的需求先向用户确认

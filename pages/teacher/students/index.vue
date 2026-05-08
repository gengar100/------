<template>
  <SaharaFrame :fallback-route="TEACHER_ROUTES.dashboard">
    <view class="app-page teacher-page">
      <view class="app-shell">
        <view class="teacher-page-head">
          <view>
            <text class="teacher-eyebrow">教师端</text>
            <text class="teacher-title">学生列表</text>
            <text class="teacher-subtitle">当前显示 {{ filteredCount }} / {{ totalCount }} 名学生</text>
          </view>
          <button class="teacher-refresh-button" :disabled="loading" @click="loadStudents">
            刷新
          </button>
        </view>

        <view class="app-card teacher-filter-card">
          <input
            v-model.trim="filters.search"
            class="teacher-search-input"
            confirm-type="search"
            placeholder="搜索姓名或学号"
            @confirm="loadStudents"
          />

          <view class="teacher-filter-grid">
            <picker :range="schoolPickerOptions" @change="handleSchoolChange">
              <view class="teacher-filter-control">{{ selectedSchoolLabel }}</view>
            </picker>
            <picker :range="majorPickerOptions" @change="handleMajorChange">
              <view class="teacher-filter-control">{{ selectedMajorLabel }}</view>
            </picker>
            <picker :range="classPickerOptions" @change="handleClassChange">
              <view class="teacher-filter-control">{{ selectedClassLabel }}</view>
            </picker>
            <picker :range="levelPickerOptions" @change="handleLevelChange">
              <view class="teacher-filter-control">{{ selectedLevelLabel }}</view>
            </picker>
            <picker :range="focusPickerOptions" @change="handleFocusChange">
              <view class="teacher-filter-control">{{ selectedFocusLabel }}</view>
            </picker>
            <picker class="teacher-filter-picker-wide" :range="recentPickerOptions" @change="handleRecentChange">
              <view class="teacher-filter-control teacher-filter-control-wide">{{ selectedRecentLabel }}</view>
            </picker>
            <picker :range="focusStatusPickerOptions" @change="handleFocusStatusChange">
              <view class="teacher-filter-control">{{ selectedFocusStatusLabel }}</view>
            </picker>
            <picker :range="assessmentStagePickerOptions" @change="handleAssessmentStageChange">
              <view class="teacher-filter-control">{{ selectedAssessmentStageLabel }}</view>
            </picker>
            <picker class="teacher-filter-picker-wide" :range="scoreRangePickerOptions" @change="handleScoreRangeChange">
              <view class="teacher-filter-control teacher-filter-control-wide">{{ selectedScoreRangeLabel }}</view>
            </picker>
          </view>

          <view class="teacher-filter-actions">
            <button class="app-button app-button-primary teacher-filter-button" @click="loadStudents">
              应用筛选
            </button>
            <button class="app-button app-button-secondary teacher-filter-button" @click="resetFilters">
              重置
            </button>
            <button
              class="app-button app-button-secondary teacher-filter-button teacher-export-button"
              :disabled="exportLoading"
              @click="exportStudentsCsv"
            >
              {{ exportLoading ? '导出中...' : '导出CSV' }}
            </button>
          </view>
        </view>

        <view v-if="errorMessage" class="app-card teacher-error-card">
          <text class="app-card-title">{{ errorTitle }}</text>
          <text class="app-card-text">{{ errorMessage }}</text>
          <button class="app-button app-button-secondary" @click="loadStudents">
            重新加载
          </button>
        </view>

        <view v-else-if="!loading && !students.length" class="app-card teacher-empty-card">
          <text class="app-card-title">暂无符合条件的学生</text>
          <text class="app-card-text">可以调整筛选条件，或先确认学生端是否已完成云端测评提交。</text>
        </view>

        <view v-else class="teacher-student-list">
          <view
            v-for="student in students"
            :key="student.openid"
            class="teacher-student-card"
            @click="openStudentDetail(student)"
          >
            <view class="teacher-student-head">
              <view>
                <text class="teacher-student-name">{{ student.name }}</text>
                <text class="teacher-student-meta">{{ student.studentId || '未填写学号' }}</text>
              </view>
              <view class="teacher-score-stack">
                <text class="teacher-score-pill">{{ formatScore(student.latestScore) }}</text>
                <text class="teacher-level-label">{{ student.levelLabel }}</text>
              </view>
            </view>

            <view class="teacher-student-info-grid">
              <view class="teacher-info-item">
                <text class="teacher-info-label">学校</text>
                <text class="teacher-info-value">{{ student.school || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">专业</text>
                <text class="teacher-info-value">{{ student.major || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">班级</text>
                <text class="teacher-info-value">{{ student.className || '未填写' }}</text>
              </view>
              <view class="teacher-info-item">
                <text class="teacher-info-label">测评次数</text>
                <text class="teacher-info-value">{{ student.assessmentCount || 0 }} 次</text>
              </view>
            </view>

            <view class="teacher-student-foot">
              <text class="teacher-foot-text">最近测评：{{ formatTime(student.latestAssessmentTime) }}</text>
              <text class="teacher-foot-text">关注维度：{{ student.focusDimensionName || '暂无' }}</text>
              <text v-if="student.focusReasons && student.focusReasons.length" class="teacher-foot-text teacher-foot-warning">
                建议关注：{{ student.focusReasons.join('、') }}
              </text>
            </view>
          </view>
        </view>

        <text v-if="loading" class="app-tip teacher-inline-tip">正在加载学生列表...</text>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { TEACHER_ROUTES, withLeadingSlash } from '@/constants/routes'
import { fetchTeacherStudentCsv, fetchTeacherStudentList } from '@/services/modules/teacher'

const loading = ref(false)
const exportLoading = ref(false)
const errorTitle = ref('学生列表加载失败')
const errorMessage = ref('')
const totalCount = ref(0)
const filteredCount = ref(0)
const students = ref([])
const filters = reactive({
  search: '',
  school: '',
  major: '',
  className: '',
  levelKey: '',
  focusDimensionKey: '',
  recentRange: 'all',
  focusStatus: 'all',
  assessmentStage: 'all',
  scoreRange: 'all'
})
const filterOptions = reactive({
  schools: [],
  majors: [],
  classNames: [],
  levels: [
    { value: '', label: '全部水平' },
    { value: 'high', label: '高水平' },
    { value: 'medium', label: '中水平' },
    { value: 'low', label: '低水平' },
    { value: 'no_assessment', label: '未测评' }
  ],
  focusDimensions: [
    { value: '', label: '全部维度' }
  ],
  recentRanges: [
    { value: 'all', label: '全部时间' }
  ],
  focusStatuses: [
    { value: 'all', label: '全部关注状态' }
  ],
  assessmentStages: [
    { value: 'all', label: '全部测评状态' }
  ],
  scoreRanges: [
    { value: 'all', label: '全部分数' }
  ]
})

const schoolPickerOptions = computed(() => ['全部学校', ...filterOptions.schools])
const majorPickerOptions = computed(() => ['全部专业', ...filterOptions.majors])
const classPickerOptions = computed(() => ['全部班级', ...filterOptions.classNames])
const levelPickerOptions = computed(() => filterOptions.levels.map((item) => item.label))
const focusPickerOptions = computed(() => filterOptions.focusDimensions.map((item) => item.label))
const recentPickerOptions = computed(() => filterOptions.recentRanges.map((item) => item.label))
const focusStatusPickerOptions = computed(() => filterOptions.focusStatuses.map((item) => item.label))
const assessmentStagePickerOptions = computed(() => filterOptions.assessmentStages.map((item) => item.label))
const scoreRangePickerOptions = computed(() => filterOptions.scoreRanges.map((item) => item.label))

const selectedSchoolLabel = computed(() => filters.school || '全部学校')
const selectedMajorLabel = computed(() => filters.major || '全部专业')
const selectedClassLabel = computed(() => filters.className || '全部班级')
const selectedLevelLabel = computed(() => getOptionLabel(filterOptions.levels, filters.levelKey))
const selectedFocusLabel = computed(() => getOptionLabel(filterOptions.focusDimensions, filters.focusDimensionKey))
const selectedRecentLabel = computed(() => getOptionLabel(filterOptions.recentRanges, filters.recentRange))
const selectedFocusStatusLabel = computed(() => getOptionLabel(filterOptions.focusStatuses, filters.focusStatus))
const selectedAssessmentStageLabel = computed(() => getOptionLabel(filterOptions.assessmentStages, filters.assessmentStage))
const selectedScoreRangeLabel = computed(() => getOptionLabel(filterOptions.scoreRanges, filters.scoreRange))

async function loadStudents() {
  loading.value = true
  errorMessage.value = ''

  try {
    const result = await fetchTeacherStudentList({ ...filters })

    if (!result.authorized) {
      errorTitle.value = result.unavailableReason === 'h5-cloud-unavailable'
        ? '教师端暂支持小程序端'
        : '当前账号暂无教师端访问权限'
      errorMessage.value = result.message || '当前账号暂无教师端访问权限。'
      students.value = []
      return
    }

    students.value = Array.isArray(result.students) ? result.students : []
    totalCount.value = result.totalCount || students.value.length
    filteredCount.value = result.filteredCount || students.value.length
    syncFilterOptions(result.filterOptions || {})
  } catch (error) {
    console.warn('[teacher] 学生列表加载失败', error)
    errorTitle.value = '学生列表加载失败'
    errorMessage.value = '学生列表加载失败，请检查云函数部署和网络状态。'
    students.value = []
  } finally {
    loading.value = false
  }
}

function syncFilterOptions(nextOptions) {
  filterOptions.schools = Array.isArray(nextOptions.schools) ? nextOptions.schools : []
  filterOptions.majors = Array.isArray(nextOptions.majors) ? nextOptions.majors : []
  filterOptions.classNames = Array.isArray(nextOptions.classNames) ? nextOptions.classNames : []
  filterOptions.levels = Array.isArray(nextOptions.levels) && nextOptions.levels.length
    ? nextOptions.levels
    : filterOptions.levels
  filterOptions.focusDimensions = Array.isArray(nextOptions.focusDimensions) && nextOptions.focusDimensions.length
    ? nextOptions.focusDimensions
    : filterOptions.focusDimensions
  filterOptions.recentRanges = Array.isArray(nextOptions.recentRanges) && nextOptions.recentRanges.length
    ? nextOptions.recentRanges
    : filterOptions.recentRanges
  filterOptions.focusStatuses = Array.isArray(nextOptions.focusStatuses) && nextOptions.focusStatuses.length
    ? nextOptions.focusStatuses
    : filterOptions.focusStatuses
  filterOptions.assessmentStages = Array.isArray(nextOptions.assessmentStages) && nextOptions.assessmentStages.length
    ? nextOptions.assessmentStages
    : filterOptions.assessmentStages
  filterOptions.scoreRanges = Array.isArray(nextOptions.scoreRanges) && nextOptions.scoreRanges.length
    ? nextOptions.scoreRanges
    : filterOptions.scoreRanges
}

function resetFilters() {
  Object.assign(filters, {
    search: '',
    school: '',
    major: '',
    className: '',
    levelKey: '',
    focusDimensionKey: '',
    recentRange: 'all',
    focusStatus: 'all',
    assessmentStage: 'all',
    scoreRange: 'all'
  })
  loadStudents()
}

function handleSchoolChange(event) {
  const index = Number(event.detail.value)
  filters.school = index > 0 ? schoolPickerOptions.value[index] : ''
}

function handleMajorChange(event) {
  const index = Number(event.detail.value)
  filters.major = index > 0 ? majorPickerOptions.value[index] : ''
}

function handleClassChange(event) {
  const index = Number(event.detail.value)
  filters.className = index > 0 ? classPickerOptions.value[index] : ''
}

function handleLevelChange(event) {
  const index = Number(event.detail.value)
  filters.levelKey = filterOptions.levels[index]?.value || ''
}

function handleFocusChange(event) {
  const index = Number(event.detail.value)
  filters.focusDimensionKey = filterOptions.focusDimensions[index]?.value || ''
}

function handleRecentChange(event) {
  const index = Number(event.detail.value)
  filters.recentRange = filterOptions.recentRanges[index]?.value || 'all'
}

function handleFocusStatusChange(event) {
  const index = Number(event.detail.value)
  filters.focusStatus = filterOptions.focusStatuses[index]?.value || 'all'
}

function handleAssessmentStageChange(event) {
  const index = Number(event.detail.value)
  filters.assessmentStage = filterOptions.assessmentStages[index]?.value || 'all'
}

function handleScoreRangeChange(event) {
  const index = Number(event.detail.value)
  filters.scoreRange = filterOptions.scoreRanges[index]?.value || 'all'
}

function getOptionLabel(options, value) {
  return options.find((item) => item.value === value)?.label || options[0]?.label || '全部'
}

async function exportStudentsCsv() {
  exportLoading.value = true

  try {
    const result = await fetchTeacherStudentCsv({ ...filters })

    if (!result.authorized) {
      uni.showToast({
        title: result.message || '暂无导出权限',
        icon: 'none'
      })
      return
    }

    const csvContent = result.csvContent || ''
    if (!csvContent) {
      uni.showToast({
        title: '暂无可导出数据',
        icon: 'none'
      })
      return
    }

    const filename = result.filename || 'teacher-students.csv'
    const savedPath = saveCsvToLocalFile(filename, csvContent)

    uni.setClipboardData({
      data: csvContent,
      success() {
        uni.showModal({
          title: 'CSV已导出',
          content: savedPath
            ? `已生成 ${filename}，并复制CSV内容。文件路径：${savedPath}`
            : '已复制CSV内容，可粘贴到表格软件中使用。',
          showCancel: false
        })
      },
      fail() {
        uni.showModal({
          title: 'CSV已生成',
          content: savedPath ? `文件路径：${savedPath}` : 'CSV生成成功，但复制到剪贴板失败。',
          showCancel: false
        })
      }
    })
  } catch (error) {
    console.warn('[teacher] 导出CSV失败', error)
    uni.showToast({
      title: '导出失败，请检查云函数',
      icon: 'none'
    })
  } finally {
    exportLoading.value = false
  }
}

function saveCsvToLocalFile(filename, csvContent) {
  try {
    if (typeof wx === 'undefined' || !wx.getFileSystemManager || !wx.env?.USER_DATA_PATH) {
      return ''
    }

    const filePath = `${wx.env.USER_DATA_PATH}/${filename}`
    wx.getFileSystemManager().writeFileSync(filePath, `\ufeff${csvContent}`, 'utf8')
    return filePath
  } catch (error) {
    console.warn('[teacher] CSV本地写入失败，已保留剪贴板导出', error)
    return ''
  }
}

function openStudentDetail(student) {
  if (!student.openid) {
    return
  }

  uni.navigateTo({
    url: `${withLeadingSlash(TEACHER_ROUTES.studentDetail)}?openid=${encodeURIComponent(student.openid)}`
  })
}

function formatScore(value) {
  return value === null || value === undefined ? '--' : Number(value).toFixed(2)
}

function formatTime(timestamp) {
  if (!timestamp) {
    return '暂无'
  }

  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

onShow(() => {
  loadStudents()
})
</script>

<style scoped>
.teacher-page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.teacher-eyebrow {
  display: block;
  color: #c2652a;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 3rpx;
}

.teacher-title {
  display: block;
  margin-top: 10rpx;
  color: #201b17;
  font-size: 52rpx;
  font-weight: 800;
  line-height: 1.15;
}

.teacher-subtitle {
  display: block;
  margin-top: 10rpx;
  color: #66564c;
  font-size: 24rpx;
}

.teacher-refresh-button {
  min-width: 112rpx;
  min-height: 64rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  color: #765942;
  font-size: 24rpx;
  font-weight: 700;
}

.teacher-filter-card,
.teacher-error-card,
.teacher-empty-card {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.teacher-search-input {
  min-height: 84rpx;
  padding: 0 24rpx;
  border-radius: 24rpx;
  background: rgba(249, 241, 232, 0.78);
  color: #2a211c;
  font-size: 26rpx;
}

.teacher-filter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
}

.teacher-filter-control {
  display: flex;
  align-items: center;
  min-height: 72rpx;
  padding: 0 18rpx;
  border-radius: 20rpx;
  background: rgba(249, 241, 232, 0.78);
  color: #5f4d42;
  font-size: 23rpx;
  font-weight: 650;
}

.teacher-filter-control-wide {
  grid-column: span 2;
}

.teacher-filter-picker-wide {
  grid-column: span 2;
}

.teacher-filter-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
}

.teacher-filter-button {
  min-height: 82rpx;
}

.teacher-export-button {
  grid-column: span 2;
}

.teacher-student-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.teacher-student-card {
  padding: 28rpx 26rpx;
  border-radius: 34rpx;
  background: rgba(255, 255, 255, 0.9);
  border: 2rpx solid rgba(216, 194, 181, 0.34);
}

.teacher-student-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.teacher-student-name {
  display: block;
  color: #201b17;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.35;
}

.teacher-student-meta {
  display: block;
  margin-top: 6rpx;
  color: #85736a;
  font-size: 23rpx;
}

.teacher-score-stack {
  text-align: right;
}

.teacher-score-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 92rpx;
  min-height: 48rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(194, 101, 42, 0.1);
  color: #c2652a;
  font-size: 24rpx;
  font-weight: 800;
}

.teacher-level-label {
  display: block;
  margin-top: 8rpx;
  color: #66564c;
  font-size: 21rpx;
}

.teacher-student-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 22rpx;
}

.teacher-info-item {
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(249, 241, 232, 0.78);
}

.teacher-info-label {
  display: block;
  color: #765942;
  font-size: 20rpx;
  font-weight: 800;
}

.teacher-info-value {
  display: block;
  margin-top: 8rpx;
  color: #2a211c;
  font-size: 24rpx;
  line-height: 1.4;
}

.teacher-student-foot {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
}

.teacher-foot-text {
  color: #66564c;
  font-size: 23rpx;
  line-height: 1.45;
}

.teacher-foot-warning {
  color: #c2652a;
  font-weight: 700;
}

.teacher-inline-tip {
  text-align: center;
}
</style>

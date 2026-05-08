<template>
  <SaharaFrame :fallback-route="STUDENT_ROUTES.profile">
    <view class="app-page teacher-auth-page">
      <view class="app-shell">
        <view class="teacher-hero">
          <text class="teacher-eyebrow">教师端</text>
          <text class="teacher-title">教师访问验证</text>
          <text class="teacher-description">进入教师端前，需要确认当前微信身份已被加入教师名单。</text>
        </view>

        <view class="app-card teacher-status-card">
          <text class="app-card-title">{{ statusTitle }}</text>
          <text class="app-card-text">{{ statusMessage }}</text>

          <view v-if="loading" class="teacher-loading-line">
            <text class="app-tip">正在检查教师身份...</text>
          </view>

          <view v-else-if="authorized" class="app-actions">
            <button class="app-button app-button-primary" @click="goDashboard">
              进入教师首页
            </button>
          </view>

          <view v-else class="app-actions">
            <button class="app-button app-button-secondary" @click="checkAuth">
              重新验证
            </button>
            <button class="app-button app-button-primary" @click="goProfile">
              返回学生端
            </button>
          </view>
        </view>
      </view>
    </view>
  </SaharaFrame>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import SaharaFrame from '@/components/SaharaFrame.vue'
import { STUDENT_ROUTES, TEACHER_ROUTES, withLeadingSlash } from '@/constants/routes'
import { fetchTeacherAuth } from '@/services/modules/teacher'

const loading = ref(false)
const authorized = ref(false)
const message = ref('正在准备教师端身份验证。')

const statusTitle = computed(() => {
  if (loading.value) {
    return '正在验证'
  }

  if (message.value.includes('暂支持小程序端')) {
    return '教师端暂支持小程序端'
  }

  return authorized.value ? '教师身份已通过' : '当前账号暂无教师端访问权限'
})

const statusMessage = computed(() => {
  if (authorized.value) {
    return message.value || '可以进入教师端查看学生测评数据。'
  }

  return message.value || '当前账号暂无教师端访问权限。'
})

async function checkAuth() {
  loading.value = true
  authorized.value = false
  message.value = '正在检查 teachers 集合中的授权记录。'

  try {
    const result = await fetchTeacherAuth()
    authorized.value = Boolean(result.authorized)
    message.value = result.message || (authorized.value ? '教师身份已验证。' : '当前账号暂无教师端访问权限。')

    if (authorized.value) {
      setTimeout(goDashboard, 320)
    }
  } catch (error) {
    console.warn('[teacher] 教师身份验证失败', error)
    message.value = '教师身份验证失败，请检查云函数部署和网络状态。'
  } finally {
    loading.value = false
  }
}

function goDashboard() {
  uni.redirectTo({
    url: withLeadingSlash(TEACHER_ROUTES.dashboard)
  })
}

function goProfile() {
  uni.reLaunch({
    url: withLeadingSlash(STUDENT_ROUTES.profile)
  })
}

onShow(() => {
  checkAuth()
})
</script>

<style scoped>
.teacher-auth-page {
  min-height: 100vh;
}

.teacher-hero {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.teacher-eyebrow {
  color: #c2652a;
  font-size: 24rpx;
  font-weight: 800;
  letter-spacing: 3rpx;
}

.teacher-title {
  color: #201b17;
  font-size: 52rpx;
  font-weight: 800;
  line-height: 1.15;
}

.teacher-description {
  color: #66564c;
  font-size: 26rpx;
  line-height: 1.65;
}

.teacher-status-card {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.teacher-loading-line {
  padding-top: 8rpx;
}
</style>

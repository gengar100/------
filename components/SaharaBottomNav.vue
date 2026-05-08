<template>
  <view class="sahara-bottom-nav">
    <button
      v-for="item in navItems"
      :key="item.key"
      type="button"
      class="sahara-nav-item"
      :class="{ 'sahara-nav-item-active': active === item.key }"
      @tap="navigate(item)"
    >
      <text class="sahara-nav-icon">{{ item.icon }}</text>
      <text class="sahara-nav-label">{{ item.label }}</text>
    </button>
  </view>
</template>

<script setup>
import { STUDENT_ROUTES, withLeadingSlash } from '@/constants/routes'

const props = defineProps({
  active: {
    type: String,
    default: ''
  }
})

const navItems = Object.freeze([
  { key: 'result', label: '测评', icon: '测', route: STUDENT_ROUTES.result },
  { key: 'study', label: '记录', icon: '记', route: STUDENT_ROUTES.study },
  { key: 'compare', label: '对比', icon: '比', route: STUDENT_ROUTES.compare },
  { key: 'profile', label: '我的', icon: '我', route: STUDENT_ROUTES.profile }
])

function navigate(item) {
  if (props.active === item.key) {
    return
  }

  uni.reLaunch({
    url: withLeadingSlash(item.route)
  })
}
</script>

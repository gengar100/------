import { PROFILE_FIELDS } from '@/data/个人信息字段'
import { STORAGE_KEYS, createStudentScopedStorageKey } from '@/constants/storage'
import { getStudentStorageScope } from '@/services/modules/auth'
import { readStorage, writeStorage } from '@/utils/storage'
import { getProfileFromCloudSafely, saveProfileToCloudSafely } from '@/services/modules/profile-cloud'

function getProfileDraftStorageKey() {
  return createStudentScopedStorageKey(STORAGE_KEYS.profileDraft, getStudentStorageScope())
}

export function createEmptyProfile() {
  return PROFILE_FIELDS.reduce((profile, field) => {
    profile[field.key] = ''
    return profile
  }, {})
}

export function getProfileDraft() {
  // 当前个人信息页从本地草稿读取；后续会替换为云数据库中的学生资料读取接口。
  return readStorage(getProfileDraftStorageKey(), createEmptyProfile())
}

export function saveProfileDraft(profile) {
  // 当前个人信息先保存到本地存储；后续会替换为云开发保存接口。
  return writeStorage(getProfileDraftStorageKey(), {
    ...createEmptyProfile(),
    ...profile
  })
}

export function saveProfileDraftWithCloud(profile) {
  const savedProfile = saveProfileDraft(profile)
  saveProfileToCloudSafely(savedProfile)
  return savedProfile
}

export async function getProfileDraftWithCloud() {
  const cloudResult = await getProfileFromCloudSafely()

  if (cloudResult?.hasProfile && cloudResult.profile) {
    return writeStorage(getProfileDraftStorageKey(), {
      ...createEmptyProfile(),
      ...cloudResult.profile
    })
  }

  return getProfileDraft()
}

export function isProfileComplete(profile) {
  const currentProfile = profile || getProfileDraft()

  return PROFILE_FIELDS.filter((field) => field.required).every((field) => {
    return String(currentProfile[field.key] || '').trim().length > 0
  })
}

export function getMissingRequiredFields(profile) {
  const currentProfile = profile || getProfileDraft()

  return PROFILE_FIELDS.filter((field) => field.required).filter((field) => {
    return String(currentProfile[field.key] || '').trim().length === 0
  })
}

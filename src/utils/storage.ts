/**
 * 本地存储封装
 * 统一管理 uni.setStorageSync / uni.getStorageSync
 */

const STORAGE_KEYS = {
  QUOTA_DATE: 'cutout_quota_date',
  QUOTA_COUNT: 'cutout_quota_count',
  HISTORY: 'cutout_history',
  ACCESS_TOKEN: 'cutout_access_token',
  TOKEN_EXPIRE: 'cutout_token_expire'
} as const

/** 每日免费次数 */
export const DAILY_FREE_LIMIT = 10
/** 最大历史记录数 */
export const MAX_HISTORY = 20

export interface HistoryItem {
  id: string
  originalImage: string
  resultImage: string
  bgColor: string
  createTime: number
}

/** 获取今天的日期字符串 */
function getTodayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/**
 * 获取今日剩余可用次数
 */
export function getTodayQuota(): number {
  const savedDate = uni.getStorageSync(STORAGE_KEYS.QUOTA_DATE)
  if (savedDate !== getTodayStr()) {
    return DAILY_FREE_LIMIT
  }
  const used = uni.getStorageSync(STORAGE_KEYS.QUOTA_COUNT) || 0
  return Math.max(0, DAILY_FREE_LIMIT - used)
}

/**
 * 消耗一次配额
 */
export function consumeQuota(): void {
  const today = getTodayStr()
  const savedDate = uni.getStorageSync(STORAGE_KEYS.QUOTA_DATE)
  if (savedDate !== today) {
    uni.setStorageSync(STORAGE_KEYS.QUOTA_DATE, today)
    uni.setStorageSync(STORAGE_KEYS.QUOTA_COUNT, 1)
  } else {
    const used = uni.getStorageSync(STORAGE_KEYS.QUOTA_COUNT) || 0
    uni.setStorageSync(STORAGE_KEYS.QUOTA_COUNT, used + 1)
  }
}

/**
 * 增加配额（分享奖励）
 */
export function addQuota(count: number = 1): void {
  const today = getTodayStr()
  const savedDate = uni.getStorageSync(STORAGE_KEYS.QUOTA_DATE)
  if (savedDate !== today) {
    uni.setStorageSync(STORAGE_KEYS.QUOTA_DATE, today)
    uni.setStorageSync(STORAGE_KEYS.QUOTA_COUNT, 0)
  }
  const used = uni.getStorageSync(STORAGE_KEYS.QUOTA_COUNT) || 0
  uni.setStorageSync(STORAGE_KEYS.QUOTA_COUNT, Math.max(0, used - count))
}

/**
 * 获取历史记录
 */
export function getHistory(): HistoryItem[] {
  const data = uni.getStorageSync(STORAGE_KEYS.HISTORY)
  return data ? JSON.parse(data) : []
}

/**
 * 添加一条历史记录
 */
export function addHistory(item: HistoryItem): void {
  const list = getHistory()
  list.unshift(item)
  if (list.length > MAX_HISTORY) {
    list.splice(MAX_HISTORY)
  }
  uni.setStorageSync(STORAGE_KEYS.HISTORY, JSON.stringify(list))
}

/**
 * 删除一条历史记录
 */
export function removeHistory(id: string): void {
  const list = getHistory().filter(item => item.id !== id)
  uni.setStorageSync(STORAGE_KEYS.HISTORY, JSON.stringify(list))
}

/**
 * 清空历史记录
 */
export function clearHistory(): void {
  uni.removeStorageSync(STORAGE_KEYS.HISTORY)
}

/**
 * 获取缓存的 access_token
 */
export function getAccessToken(): { token: string; expireAt: number } | null {
  const token = uni.getStorageSync(STORAGE_KEYS.ACCESS_TOKEN)
  const expireAt = uni.getStorageSync(STORAGE_KEYS.TOKEN_EXPIRE)
  if (!token || !expireAt) return null
  if (Date.now() >= expireAt) return null
  return { token, expireAt }
}

/**
 * 缓存 access_token
 */
export function setAccessToken(token: string, expiresIn: number): void {
  uni.setStorageSync(STORAGE_KEYS.ACCESS_TOKEN, token)
  uni.setStorageSync(STORAGE_KEYS.TOKEN_EXPIRE, Date.now() + (expiresIn - 300) * 1000)
}

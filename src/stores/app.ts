/**
 * Pinia 全局状态管理
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getTodayQuota, consumeQuota, addQuota, getHistory, addHistory, removeHistory, clearHistory, DAILY_FREE_LIMIT } from '@/utils/storage'
import type { HistoryItem } from '@/utils/storage'

export const useAppStore = defineStore('app', () => {
  /** 今日剩余次数 */
  const remainQuota = ref(DAILY_FREE_LIMIT)
  /** 历史记录列表 */
  const historyList = ref<HistoryItem[]>([])
  /** 当前处理中的原始图 */
  const currentOriginal = ref('')
  /** 当前抠图结果 Base64 */
  const currentResult = ref('')
  /** 当前选中背景色 */
  const currentBgColor = ref('transparent')

  /** 今日已用次数 */
  const usedCount = computed(() => DAILY_FREE_LIMIT - remainQuota.value)

  /** 是否还有可用次数 */
  const hasQuota = computed(() => remainQuota.value > 0)

  /** 初始化配额（App启动时调用） */
  function initQuota(): void {
    remainQuota.value = getTodayQuota()
    historyList.value = getHistory()
  }

  /** 消耗一次配额 */
  function useQuota(): void {
    consumeQuota()
    remainQuota.value = getTodayQuota()
  }

  /** 增加配额 */
  function gainQuota(count: number = 1): void {
    addQuota(count)
    remainQuota.value = getTodayQuota()
  }

  /** 刷新历史列表 */
  function refreshHistory(): void {
    historyList.value = getHistory()
  }

  /** 添加历史记录 */
  function addHistoryItem(item: HistoryItem): void {
    addHistory(item)
    refreshHistory()
  }

  /** 删除历史记录 */
  function removeHistoryItem(id: string): void {
    removeHistory(id)
    refreshHistory()
  }

  /** 清空历史 */
  function clearAllHistory(): void {
    clearHistory()
    historyList.value = []
  }

  /** 设置当前处理图 */
  function setCurrent(original: string, result: string): void {
    currentOriginal.value = original
    currentResult.value = result
    currentBgColor.value = 'transparent'
  }

  /** 设置背景色 */
  function setBgColor(color: string): void {
    currentBgColor.value = color
  }

  /** 重置当前结果 */
  function resetCurrent(): void {
    currentOriginal.value = ''
    currentResult.value = ''
    currentBgColor.value = 'transparent'
  }

  return {
    remainQuota,
    historyList,
    currentOriginal,
    currentResult,
    currentBgColor,
    usedCount,
    hasQuota,
    initQuota,
    useQuota,
    gainQuota,
    refreshHistory,
    addHistoryItem,
    removeHistoryItem,
    clearAllHistory,
    setCurrent,
    setBgColor,
    resetCurrent
  }
})

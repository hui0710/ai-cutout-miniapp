/**
 * 次数管理 composable
 * 封装配额查看、消耗、奖励逻辑
 */

import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { DAILY_FREE_LIMIT } from '@/utils/storage'

export function useQuota() {
  const appStore = useAppStore()

  /** 今日剩余次数 */
  const remain = computed(() => appStore.remainQuota)

  /** 今日已用次数 */
  const used = computed(() => appStore.usedCount)

  /** 每日免费上限 */
  const dailyLimit = DAILY_FREE_LIMIT

  /** 是否有可用次数 */
  const canUse = computed(() => appStore.hasQuota)

  /** 消耗一次 */
  function consume(): void {
    appStore.useQuota()
  }

  /** 看广告奖励一次 */
  function rewardByAd(): void {
    appStore.gainQuota(1)
    uni.showToast({ title: '获得1次免费机会', icon: 'success' })
  }

  /** 分享奖励一次 */
  function rewardByShare(): void {
    appStore.gainQuota(1)
    uni.showToast({ title: '分享成功，+1次', icon: 'success' })
  }

  /** 触发微信分享 */
  function shareToFriend(): Promise<boolean> {
    return new Promise((resolve) => {
      // #ifdef MP-WEIXIN
      uni.showShareMenu({
        withShareTicket: true,
        success: () => {
          // 微信小程序中，分享按钮需用户主动点击右上角菜单或 button open-type="share"
          // 此处仅开启分享能力，实际分享回调在页面的 onShareAppMessage 中
          resolve(true)
        },
        fail: () => {
          resolve(false)
        }
      })
      // #endif
      // #ifndef MP-WEIXIN
      resolve(false)
      // #endif
    })
  }

  return {
    remain,
    used,
    dailyLimit,
    canUse,
    consume,
    rewardByAd,
    rewardByShare,
    shareToFriend
  }
}

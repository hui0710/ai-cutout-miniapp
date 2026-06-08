/**
 * 广告逻辑 composable
 * 封装激励视频广告的创建、展示与回调
 */

import { ref } from 'vue'

/** 广告位 ID 占位符 */
const AD_UNIT_ID = 'adunit-placeholder'

export function useAd() {
  const adLoading = ref(false)

  /**
   * 展示激励视频广告
   * @returns Promise：resolve 表示用户看完广告，reject 表示关闭或失败
   */
  function showRewardedAd(): Promise<void> {
    return new Promise((resolve, reject) => {
      // #ifdef MP-WEIXIN
      adLoading.value = true

      const adInstance = uni.createRewardedVideoAd({
        adUnitId: AD_UNIT_ID
      })

      adInstance.onClose((res: { isEnded: boolean }) => {
        adLoading.value = false
        if (res && res.isEnded) {
          resolve()
        } else {
          reject(new Error('广告未看完'))
        }
      })

      adInstance.onError((err: { errMsg: string }) => {
        adLoading.value = false
        reject(new Error(err.errMsg || '广告加载失败'))
      })

      adInstance.load()
        .then(() => adInstance.show())
        .catch((err: any) => {
          adLoading.value = false
          reject(new Error(err?.errMsg || '广告加载失败'))
        })
      // #endif

      // #ifndef MP-WEIXIN
      // 非微信环境模拟广告完成
      adLoading.value = true
      setTimeout(() => {
        adLoading.value = false
        resolve()
      }, 500)
      // #endif
    })
  }

  /**
   * 安全调用：展示广告并在完成后执行回调
   * @param onSuccess 看完广告后的回调
   * @param onFail 取消或失败后的回调（可选）
   */
  async function watchAdForReward(
    onSuccess: () => void,
    onFail?: (msg: string) => void
  ): Promise<void> {
    try {
      await showRewardedAd()
      onSuccess()
    } catch (err: any) {
      const msg = err?.message || '广告未完成'
      if (onFail) {
        onFail(msg)
      } else {
        uni.showToast({ title: msg, icon: 'none' })
      }
    }
  }

  return {
    adLoading,
    showRewardedAd,
    watchAdForReward
  }
}

/**
 * 抠图核心逻辑 composable
 * 封装图片选择、AI抠图调用、结果处理的完整流程
 */

import { ref } from 'vue'
import { segmentBody } from '@/services/api'
import { chooseImage, imageToBase64, generateId, base64ToTempFile } from '@/utils/image'
import { useAppStore } from '@/stores/app'

export function useCutout() {
  const loading = ref(false)
  const error = ref('')
  const appStore = useAppStore()

  /**
   * 执行完整抠图流程：选择图片 → 转Base64 → 调用AI → 存储结果 → 跳转结果页
   */
  async function processCutout(): Promise<boolean> {
    loading.value = true
    error.value = ''

    try {
      // 1. 选择图片
      const filePath = await chooseImage()

      // 2. 检查配额
      if (!appStore.hasQuota) {
        error.value = '今日免费次数已用完'
        uni.showModal({
          title: '今日次数已用完',
          content: '明天再来吧~ 也可以看广告获得额外次数哦',
          showCancel: true,
          cancelText: '明天再来',
          confirmText: '看广告+1次',
          success: (res) => {
            if (res.confirm) {
              // 用户主动点击看广告，跳转到我的页面看广告
              uni.switchTab({ url: '/pages/mine/mine' })
            }
          }
        })
        return false
      }

      uni.showLoading({ title: 'AI处理中...', mask: true })

      // 3. 转 Base64
      const base64 = await imageToBase64(filePath)

      // 4. 调用 AI 抠图
      const resultBase64 = await segmentBody(base64)

      // 5. 消耗配额
      appStore.useQuota()

      // 6. 将结果写入临时文件（用于预览）
      const resultPath = await base64ToTempFile(resultBase64)

      // 7. 保存到 Store
      appStore.setCurrent(filePath, resultBase64)

      // 8. 添加历史记录
      appStore.addHistoryItem({
        id: generateId(),
        originalImage: filePath,
        resultImage: resultPath,
        bgColor: 'transparent',
        createTime: Date.now()
      })

      uni.hideLoading()

      // 9. 跳转到结果页
      uni.navigateTo({ url: '/pages/result/result' })

      return true
    } catch (err: any) {
      uni.hideLoading()
      const msg = err?.message || err?.errMsg || '处理失败，请重试'
      error.value = msg
      uni.showToast({ title: msg, icon: 'none', duration: 2500 })
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    processCutout
  }
}

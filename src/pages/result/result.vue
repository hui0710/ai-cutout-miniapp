<template>
  <view class="page-result">
    <!-- 预览区域（棋盘格透明背景） -->
    <view class="preview-section">
      <view class="preview-wrap">
        <view class="checkerboard-bg" :style="bgStyle">
          <image
            v-if="resultImage"
            class="result-image"
            :src="resultImageUrl"
            mode="aspectFit"
          />
        </view>
        <!-- 隐藏的 Canvas 用于合成图片 -->
        <canvas
          canvas-id="composite-canvas"
          id="composite-canvas"
          class="hidden-canvas"
          style="width: 800px; height: 800px;"
        />
      </view>
    </view>

    <!-- 背景选择器 -->
    <view class="bg-section">
      <BgSelector v-model="bgColor" />
    </view>

    <!-- 操作按钮 -->
    <view class="action-section">
      <view class="action-row">
        <view class="action-btn primary-btn" @click="handleSave">
          <text class="btn-icon">💾</text>
          <text class="btn-text">保存高清</text>
        </view>
        <view class="action-btn secondary-btn" @click="handleSaveNormal">
          <text class="btn-icon">📥</text>
          <text class="btn-text">保存标清</text>
        </view>
      </view>
      <view class="action-row">
        <button class="share-action-btn" open-type="share">
          <text class="btn-icon">🔗</text>
          <text class="btn-text">分享给好友</text>
        </button>
      </view>
      <view class="action-row">
        <view class="action-btn outline-btn" @click="handleRedo">
          <text class="btn-text">重新抠图</text>
        </view>
      </view>
    </view>

    <!-- 激励广告弹窗 -->
    <view v-if="showAdModal" class="ad-modal-mask" @click="showAdModal = false">
      <view class="ad-modal" @click.stop>
        <text class="ad-modal-title">保存高清需观看广告</text>
        <text class="ad-modal-desc">观看一次短视频即可保存高清大图</text>
        <view class="ad-modal-btns">
          <view class="ad-modal-cancel" @click="showAdModal = false">
            <text>取消</text>
          </view>
          <view class="ad-modal-confirm" @click="confirmAdSave">
            <text>看视频保存</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import BgSelector from '@/components/BgSelector.vue'
import { useAppStore } from '@/stores/app'
import { useQuota } from '@/composables/useQuota'
import { useAd } from '@/composables/useAd'
import { base64ToTempFile, saveToAlbum, compositeImage } from '@/utils/image'
import { onShareAppMessage } from '@dcloudio/uni-app'

const appStore = useAppStore()
const { rewardByShare } = useQuota()
const { watchAdForReward } = useAd()

const bgColor = ref(appStore.currentBgColor || 'transparent')
const showAdModal = ref(false)

const resultImage = computed(() => appStore.currentResult)
const resultImageUrl = computed(() => {
  if (!resultImage.value) return ''
  return `data:image/png;base64,${resultImage.value}`
})

const bgStyle = computed(() => {
  if (bgColor.value === 'transparent') {
    return {
      background: `
        linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
        linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
        linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)`,
      backgroundSize: '20rpx 20rpx',
      backgroundPosition: '0 0, 0 10rpx, 10rpx -10rpx, -10rpx 0px'
    }
  }
  return { background: bgColor.value }
})

/** 保存标清（直接保存当前预览） */
async function handleSaveNormal() {
  if (!resultImage.value) {
    uni.showToast({ title: '暂无抠图结果', icon: 'none' })
    return
  }
  try {
    uni.showLoading({ title: '保存中...' })
    const tempPath = await base64ToTempFile(resultImage.value)
    await saveToAlbum(tempPath)
    uni.hideLoading()
    uni.showToast({ title: '已保存到相册', icon: 'success' })
  } catch (err: any) {
    uni.hideLoading()
    uni.showToast({ title: err?.message || '保存失败', icon: 'none' })
  }
}

/** 保存高清（需看广告） */
function handleSave() {
  if (!resultImage.value) {
    uni.showToast({ title: '暂无抠图结果', icon: 'none' })
    return
  }
  showAdModal.value = true
}

/** 确认看广告后保存 */
async function confirmAdSave() {
  showAdModal.value = false
  watchAdForReward(
    async () => {
      try {
        uni.showLoading({ title: '合成中...' })
        // 合成带背景的图片
        const compositePath = await compositeImage(
          resultImage.value,
          bgColor.value === 'transparent' ? '' : bgColor.value
        )
        await saveToAlbum(compositePath)
        uni.hideLoading()
        uni.showToast({ title: '高清已保存到相册', icon: 'success' })
      } catch (err: any) {
        uni.hideLoading()
        uni.showToast({ title: err?.message || '保存失败', icon: 'none' })
      }
    },
    (msg) => uni.showToast({ title: msg, icon: 'none' })
  )
}

/** 重新抠图 */
function handleRedo() {
  appStore.resetCurrent()
  uni.navigateBack()
}

/** 分享 */
onShareAppMessage(() => {
  rewardByShare()
  return {
    title: '我用AI智能抠图处理了一张照片，效果超好！',
    path: '/pages/index/index'
  }
})
</script>

<style lang="scss" scoped>
.page-result {
  min-height: 100vh;
  padding-bottom: $spacing-xl;
  background: $bg-color;
}

/* 预览区域 */
.preview-section {
  padding: $spacing-lg;
}

.preview-wrap {
  background: $bg-white;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-md;
}

.checkerboard-bg {
  width: 100%;
  height: 600rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-lg;
  overflow: hidden;
}

.result-image {
  width: 100%;
  height: 100%;
}

.hidden-canvas {
  position: fixed;
  left: -9999rpx;
  top: -9999rpx;
}

/* 背景选择 */
.bg-section {
  padding: 0 $spacing-lg;
}

/* 操作按钮 */
.action-section {
  padding: $spacing-xl $spacing-lg;
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.action-row {
  display: flex;
  gap: $spacing-md;
}

.action-btn {
  flex: 1;
  height: 96rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }
}

.primary-btn {
  background: linear-gradient(135deg, $primary-color, $primary-light);
  box-shadow: 0 8rpx 24rpx rgba(79, 70, 229, 0.3);

  .btn-text {
    color: #FFFFFF;
    font-size: $font-lg;
    font-weight: 600;
  }

  .btn-icon {
    font-size: $font-xl;
  }
}

.secondary-btn {
  background: $bg-white;
  border: 2rpx solid $border-color;
  box-shadow: $shadow-sm;

  .btn-text {
    color: $text-primary;
    font-size: $font-lg;
    font-weight: 500;
  }

  .btn-icon {
    font-size: $font-xl;
  }
}

.outline-btn {
  background: transparent;
  border: 2rpx solid $primary-color;

  .btn-text {
    color: $primary-color;
    font-size: $font-md;
    font-weight: 500;
  }
}

.share-action-btn {
  flex: 1;
  height: 88rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  background: $bg-white;
  border: 2rpx solid $success-color;
  line-height: normal;

  &::after {
    display: none;
  }

  &:active {
    transform: scale(0.97);
  }

  .btn-text {
    color: $success-color;
    font-size: $font-md;
    font-weight: 500;
  }

  .btn-icon {
    font-size: $font-xl;
  }
}

/* 广告弹窗 */
.ad-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.ad-modal {
  width: 580rpx;
  background: $bg-white;
  border-radius: $radius-lg;
  padding: $spacing-xl;
}

.ad-modal-title {
  font-size: $font-xl;
  font-weight: 600;
  color: $text-primary;
  text-align: center;
  display: block;
  margin-bottom: $spacing-sm;
}

.ad-modal-desc {
  font-size: $font-md;
  color: $text-secondary;
  text-align: center;
  display: block;
  margin-bottom: $spacing-xl;
}

.ad-modal-btns {
  display: flex;
  gap: $spacing-lg;
}

.ad-modal-cancel {
  flex: 1;
  height: 84rpx;
  border-radius: $radius-md;
  background: $bg-gray;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-md;
  color: $text-secondary;
}

.ad-modal-confirm {
  flex: 1;
  height: 84rpx;
  border-radius: $radius-md;
  background: linear-gradient(135deg, $warning-color, #F97316);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-md;
  color: #FFFFFF;
  font-weight: 500;
}
</style>

<template>
  <view class="page-index">
    <!-- 顶部 Banner -->
    <view class="banner">
      <view class="banner-content">
        <text class="banner-title">AI 智能抠图</text>
        <text class="banner-desc">上传照片，一键去除背景</text>
      </view>
      <view class="banner-badge">
        <text class="badge-text">今日剩余 {{ remain }}/{{ dailyLimit }} 次</text>
      </view>
    </view>

    <!-- 上传区域 -->
    <view class="upload-section">
      <view class="upload-area" @click="handleStartCutout">
        <view v-if="!processing" class="upload-placeholder">
          <view class="upload-icon-wrap">
            <text class="upload-icon">+</text>
          </view>
          <text class="upload-text">点击上传照片或拍照</text>
          <text class="upload-hint">支持 JPG/PNG 格式，建议人像清晰正面照</text>
        </view>
        <view v-else class="upload-processing">
          <view class="processing-spinner" />
          <text class="processing-text">AI 正在处理中...</text>
        </view>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="feature-section">
      <view class="feature-grid">
        <view class="feature-item" @click="goHistory">
          <view class="feature-icon-wrap" style="background: rgba(79, 70, 229, 0.1);">
            <text class="feature-icon">📋</text>
          </view>
          <text class="feature-name">历史记录</text>
          <text class="feature-desc">{{ historyCount }}条记录</text>
        </view>
        <view class="feature-item" @click="handleWatchAd">
          <view class="feature-icon-wrap" style="background: rgba(245, 158, 11, 0.1);">
            <text class="feature-icon">🎬</text>
          </view>
          <text class="feature-name">看视频</text>
          <text class="feature-desc">免费+1次</text>
        </view>
        <view class="feature-item">
          <button class="share-btn" open-type="share">
            <view class="feature-icon-wrap" style="background: rgba(16, 185, 129, 0.1);">
              <text class="feature-icon">🔗</text>
            </view>
            <text class="feature-name">分享好友</text>
            <text class="feature-desc">免费+1次</text>
          </button>
        </view>
      </view>
    </view>

    <!-- 底部提示 -->
    <view class="footer-tip">
      <text class="tip-text">基于百度AI人像分割技术 · 图片仅用于处理不会上传服务器</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCutout } from '@/composables/useCutout'
import { useQuota } from '@/composables/useQuota'
import { useAd } from '@/composables/useAd'
import { useAppStore } from '@/stores/app'
import { onShareAppMessage } from '@dcloudio/uni-app'

const { loading: processing, processCutout } = useCutout()
const { remain, dailyLimit, rewardByAd, rewardByShare } = useQuota()
const { watchAdForReward } = useAd()
const appStore = useAppStore()

const historyCount = computed(() => appStore.historyList.length)

/** 开始抠图 */
async function handleStartCutout() {
  if (processing.value) return
  await processCutout()
}

/** 看广告得次数 */
function handleWatchAd() {
  watchAdForReward(
    () => rewardByAd(),
    (msg) => uni.showToast({ title: msg, icon: 'none' })
  )
}

/** 跳转历史 */
function goHistory() {
  uni.switchTab({ url: '/pages/history/history' })
}

/** 分享好友 */
onShareAppMessage(() => {
  rewardByShare()
  return {
    title: 'AI智能抠图 - 一键去除照片背景',
    path: '/pages/index/index'
  }
})
</script>

<style lang="scss" scoped>
.page-index {
  min-height: 100vh;
  padding: 0 $spacing-lg $spacing-xl;
  background: $bg-color;
}

/* Banner */
.banner {
  background: linear-gradient(135deg, $primary-color, $primary-light);
  margin: 0 (-$spacing-lg);
  padding: $spacing-xl $spacing-lg $spacing-xl;
  border-radius: 0 0 $radius-xl $radius-xl;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.banner-content {
  display: flex;
  flex-direction: column;
}

.banner-title {
  font-size: $font-xxl;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: $spacing-xs;
}

.banner-desc {
  font-size: $font-md;
  color: rgba(255, 255, 255, 0.8);
}

.banner-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: $spacing-sm $spacing-md;
  border-radius: $radius-round;
}

.badge-text {
  font-size: $font-sm;
  color: #FFFFFF;
  font-weight: 500;
}

/* 上传区域 */
.upload-section {
  margin-top: $spacing-lg;
}

.upload-area {
  background: $bg-white;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-md;
  transition: all 0.2s;

  &:active {
    transform: scale(0.99);
    box-shadow: $shadow-sm;
  }
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl 0;
  min-height: 400rpx;
}

.upload-icon-wrap {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $primary-color, $primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-lg;
  box-shadow: 0 12rpx 32rpx rgba(79, 70, 229, 0.35);
}

.upload-icon {
  font-size: 80rpx;
  color: #FFFFFF;
  font-weight: 300;
  line-height: 1;
}

.upload-text {
  font-size: $font-xl;
  color: $text-primary;
  font-weight: 600;
  margin-bottom: $spacing-sm;
}

.upload-hint {
  font-size: $font-sm;
  color: $text-placeholder;
}

.upload-processing {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
  gap: $spacing-lg;
}

.processing-spinner {
  width: 80rpx;
  height: 80rpx;
  border: 6rpx solid $bg-gray;
  border-top-color: $primary-color;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.processing-text {
  font-size: $font-lg;
  color: $text-secondary;
}

/* 功能入口 */
.feature-section {
  margin-top: $spacing-xl;
}

.feature-grid {
  display: flex;
  gap: $spacing-md;
}

.feature-item {
  flex: 1;
  background: $bg-white;
  border-radius: $radius-md;
  padding: $spacing-lg $spacing-md;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
  box-shadow: $shadow-sm;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }
}

.share-btn {
  all: unset;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
  width: 100%;
  line-height: normal;
  padding: 0;
  margin: 0;
  font-size: inherit;

  &::after {
    display: none;
  }
}

.feature-icon-wrap {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-icon {
  font-size: 44rpx;
}

.feature-name {
  font-size: $font-md;
  color: $text-primary;
  font-weight: 500;
}

.feature-desc {
  font-size: $font-xs;
  color: $text-placeholder;
}

/* 底部 */
.footer-tip {
  margin-top: $spacing-xl;
  text-align: center;
  padding: $spacing-lg 0;
}

.tip-text {
  font-size: $font-xs;
  color: $text-disabled;
}
</style>

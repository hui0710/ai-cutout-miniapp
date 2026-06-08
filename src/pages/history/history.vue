<template>
  <view class="page-history">
    <!-- 空状态 -->
    <view v-if="historyList.length === 0" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-title">暂无历史记录</text>
      <text class="empty-desc">去首页抠一张图试试吧</text>
      <view class="empty-btn" @click="goIndex">
        <text class="empty-btn-text">去抠图</text>
      </view>
    </view>

    <!-- 历史列表 -->
    <view v-else class="history-content">
      <view class="history-header">
        <text class="history-count">共 {{ historyList.length }} 条记录</text>
        <view class="clear-btn" @click="handleClearAll">
          <text class="clear-text">清空全部</text>
        </view>
      </view>

      <view class="history-grid">
        <view
          v-for="item in historyList"
          :key="item.id"
          class="history-card"
          @click="previewItem(item)"
        >
          <view class="card-image-wrap">
            <image
              class="card-image"
              :src="item.resultImage"
              mode="aspectFill"
            />
            <view class="card-time">
              <text class="time-text">{{ formatTime(item.createTime) }}</text>
            </view>
          </view>
          <view class="card-actions">
            <view class="card-action" @click.stop="handleDownload(item)">
              <text class="action-text">保存</text>
            </view>
            <view class="card-action delete" @click.stop="handleDelete(item.id)">
              <text class="action-text">删除</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { saveToAlbum } from '@/utils/image'
import type { HistoryItem } from '@/utils/storage'
import { storeToRefs } from 'pinia'

const appStore = useAppStore()
const { historyList } = storeToRefs(appStore)

/** 格式化时间 */
function formatTime(timestamp: number): string {
  const d = new Date(timestamp)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${month}/${day} ${hours}:${minutes}`
}

/** 跳转首页 */
function goIndex() {
  uni.switchTab({ url: '/pages/index/index' })
}

/** 预览单张 */
function previewItem(item: HistoryItem) {
  uni.previewImage({
    current: item.resultImage,
    urls: [item.resultImage]
  })
}

/** 下载保存 */
async function handleDownload(item: HistoryItem) {
  try {
    uni.showLoading({ title: '保存中...' })
    await saveToAlbum(item.resultImage)
    uni.hideLoading()
    uni.showToast({ title: '已保存到相册', icon: 'success' })
  } catch (err: any) {
    uni.hideLoading()
    uni.showToast({ title: err?.message || '保存失败', icon: 'none' })
  }
}

/** 删除单条 */
function handleDelete(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    success: (res) => {
      if (res.confirm) {
        appStore.removeHistoryItem(id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

/** 清空全部 */
function handleClearAll() {
  uni.showModal({
    title: '清空历史',
    content: '确定要清空所有历史记录吗？此操作不可恢复。',
    success: (res) => {
      if (res.confirm) {
        appStore.clearAllHistory()
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.page-history {
  min-height: 100vh;
  padding: $spacing-lg;
  background: $bg-color;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: $spacing-lg;
}

.empty-title {
  font-size: $font-xl;
  color: $text-primary;
  font-weight: 600;
  margin-bottom: $spacing-sm;
}

.empty-desc {
  font-size: $font-md;
  color: $text-placeholder;
  margin-bottom: $spacing-xl;
}

.empty-btn {
  height: 84rpx;
  padding: 0 $spacing-xl;
  background: $primary-color;
  border-radius: $radius-round;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-btn-text {
  color: #FFFFFF;
  font-size: $font-md;
  font-weight: 500;
}

/* 历史内容 */
.history-content {
  display: flex;
  flex-direction: column;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-lg;
}

.history-count {
  font-size: $font-md;
  color: $text-secondary;
}

.clear-btn {
  padding: $spacing-sm $spacing-md;
  background: $bg-white;
  border-radius: $radius-round;
  border: 2rpx solid $danger-color;
}

.clear-text {
  font-size: $font-sm;
  color: $danger-color;
}

/* 历史网格 */
.history-grid {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-md;
}

.history-card {
  width: calc(50% - #{$spacing-md} / 2);
  background: $bg-white;
  border-radius: $radius-md;
  overflow: hidden;
  box-shadow: $shadow-sm;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }
}

.card-image-wrap {
  position: relative;
  width: 100%;
  height: 320rpx;
  background:
    linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
    linear-gradient(-45deg, transparent 75%, #e0e0e0 75%);
  background-size: 20rpx 20rpx;
  background-position: 0 0, 0 10rpx, 10rpx -10rpx, -10rpx 0px;
}

.card-image {
  width: 100%;
  height: 100%;
}

.card-time {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: $spacing-xs $spacing-sm;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.5));
}

.time-text {
  font-size: $font-xs;
  color: #FFFFFF;
}

.card-actions {
  display: flex;
  border-top: 2rpx solid $border-light;
}

.card-action {
  flex: 1;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:active {
    background: $bg-gray;
  }

  &.delete {
    border-left: 2rpx solid $border-light;

    .action-text {
      color: $danger-color;
    }
  }
}

.action-text {
  font-size: $font-sm;
  color: $text-secondary;
}
</style>

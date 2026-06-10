<template>
  <view class="page-mine">
    <!-- 用户信息卡 -->
    <view class="user-card">
      <view class="user-avatar">
        <text class="avatar-text">AI</text>
      </view>
      <view class="user-info">
        <text class="user-name">AI抠图用户</text>
        <text class="user-desc">智能抠图，一键换背景</text>
      </view>
    </view>

    <!-- 配额信息 -->
    <view class="quota-card">
      <view class="quota-header">
        <text class="quota-title">今日使用情况</text>
        <text class="quota-date">{{ todayStr }}</text>
      </view>
      <view class="quota-body">
        <view class="quota-item">
          <text class="quota-num">{{ remain }}</text>
          <text class="quota-label">剩余次数</text>
        </view>
        <view class="quota-divider" />
        <view class="quota-item">
          <text class="quota-num">{{ used }}</text>
          <text class="quota-label">已使用</text>
        </view>
        <view class="quota-divider" />
        <view class="quota-item">
          <text class="quota-num">{{ dailyLimit }}</text>
          <text class="quota-label">每日上限</text>
        </view>
      </view>
      <view class="quota-actions">
        <view class="quota-btn ad-btn" @click="handleWatchAd">
          <text class="btn-icon">🎬</text>
          <text class="btn-label">看视频 +1次</text>
        </view>
        <button class="quota-btn share-btn" open-type="share">
          <text class="btn-icon">🔗</text>
          <text class="btn-label">分享好友 +1次</text>
        </button>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-card">
      <view class="menu-item" @click="goHistory">
        <text class="menu-icon">📋</text>
        <text class="menu-name">历史记录</text>
        <text class="menu-arrow">›</text>
      </view>
      <button class="menu-item feedback-btn" open-type="feedback">
        <text class="menu-icon">💬</text>
        <text class="menu-name">意见反馈</text>
        <text class="menu-arrow">›</text>
      </button>
      <view class="menu-item" @click="handleAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-name">关于我们</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 更多好玩工具 -->
    <view class="recommend-section">
      <text class="section-title">更多好玩工具</text>
      <scroll-view scroll-x class="recommend-list">
        <view class="recommend-card" v-for="item in recommendApps" :key="item.appId" @click="navigateToApp(item)">
          <text class="app-icon">{{ item.icon }}</text>
          <text class="app-name">{{ item.name }}</text>
          <text class="app-desc">{{ item.desc }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 版本信息 -->
    <view class="version-info">
      <text class="version-text">AI智能抠图 v1.0.0</text>
      <text class="copyright-text">基于百度AI人像分割技术</text>
      <text class="disclaimer-text">本工具仅供个人学习使用，请勿用于非法用途。图片处理均在本地完成，不上传服务器。</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useQuota } from '@/composables/useQuota'
import { useAd } from '@/composables/useAd'
import { onShareAppMessage } from '@dcloudio/uni-app'

const { remain, used, dailyLimit, rewardByAd, rewardByShare } = useQuota()
const { watchAdForReward } = useAd()

/** 今日日期 */
const todayStr = (() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
})()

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


/** 互推推荐数据 */
const recommendApps = [
  {
    appId: 'wx_placeholder_idiom',
    name: '成语答题',
    desc: '每天学成语，涨知识',
    icon: '📖',
    path: 'pages/index/index'
  },
  {
    appId: 'wx_placeholder_copywriting',
    name: '文案助手',
    desc: 'AI一键生成文案',
    icon: '✍️',
    path: 'pages/index/index'
  }
]

/** 跳转其他小程序 */
function navigateToApp(item: typeof recommendApps[0]) {
  // #ifdef MP-WEIXIN
  uni.navigateToMiniProgram({
    appId: item.appId,
    path: item.path,
    fail: () => {
      uni.showToast({ title: '暂未上线，敬请期待', icon: 'none' })
    }
  })
  // #endif
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '仅支持微信小程序', icon: 'none' })
  // #endif
}

/** 关于 */
function handleAbout() {
  uni.showModal({
    title: 'AI智能抠图',
    content: '版本：v1.0.0\n基于百度AI开放平台人像分割API，为您提供便捷的智能抠图服务。\n\n上传照片，AI自动去除背景，支持更换白底、红底、蓝底等多种背景色，轻松制作证件照。',
    showCancel: false,
    confirmText: '知道了'
  })
}

/** 分享 */
onShareAppMessage(() => {
  rewardByShare()
  return {
    title: 'AI智能抠图 - 一键去除照片背景，免费好用！',
    path: '/pages/index/index'
  }
})
</script>

<style lang="scss" scoped>
.page-mine {
  min-height: 100vh;
  padding: $spacing-lg;
  background: $bg-color;
}

/* 用户信息卡 */
.user-card {
  display: flex;
  align-items: center;
  gap: $spacing-lg;
  background: linear-gradient(135deg, $primary-color, $primary-light);
  padding: $spacing-xl;
  border-radius: $radius-lg;
  margin-bottom: $spacing-lg;
}

.user-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-text {
  font-size: $font-xl;
  color: #FFFFFF;
  font-weight: 700;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: $font-xl;
  color: #FFFFFF;
  font-weight: 600;
  margin-bottom: $spacing-xs;
}

.user-desc {
  font-size: $font-sm;
  color: rgba(255, 255, 255, 0.8);
}

/* 配额卡片 */
.quota-card {
  background: $bg-white;
  border-radius: $radius-lg;
  padding: $spacing-lg;
  box-shadow: $shadow-md;
  margin-bottom: $spacing-lg;
}

.quota-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-lg;
}

.quota-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
}

.quota-date {
  font-size: $font-sm;
  color: $text-placeholder;
}

.quota-body {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: $spacing-lg 0;
  border-bottom: 2rpx solid $border-light;
  margin-bottom: $spacing-lg;
}

.quota-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
}

.quota-num {
  font-size: 56rpx;
  font-weight: 700;
  color: $primary-color;
}

.quota-label {
  font-size: $font-sm;
  color: $text-secondary;
}

.quota-divider {
  width: 2rpx;
  height: 60rpx;
  background: $border-light;
}

.quota-actions {
  display: flex;
  gap: $spacing-md;
}

.quota-btn {
  flex: 1;
  height: 84rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }

  &.ad-btn {
    background: linear-gradient(135deg, $warning-color, #F97316);
  }

  &.share-btn {
    background: linear-gradient(135deg, $success-color, #059669);
    color: #FFFFFF;
    line-height: normal;
    border: none;
    padding: 0;
    margin: 0;
    font-size: inherit;

    &::after {
      display: none;
    }
  }
}

.btn-icon {
  font-size: $font-lg;
}

.btn-label {
  font-size: $font-md;
  color: #FFFFFF;
  font-weight: 500;
}

/* 菜单列表 */
.menu-card {
  background: $bg-white;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-sm;
  margin-bottom: $spacing-lg;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  border-bottom: 2rpx solid $border-light;
  transition: all 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: $bg-gray;
  }
}

.feedback-btn {
  all: unset;
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  border-bottom: 2rpx solid $border-light;
  width: 100%;
  line-height: normal;
  margin: 0;
  font-size: inherit;
  text-align: left;
  background: transparent;

  &::after {
    display: none;
  }

  &:active {
    background: $bg-gray;
  }
}

.menu-icon {
  font-size: 40rpx;
  margin-right: $spacing-lg;
}

.menu-name {
  flex: 1;
  font-size: $font-md;
  color: $text-primary;
}

.menu-arrow {
  font-size: $font-xl;
  color: $text-disabled;
}

/* 推荐区域 */
.recommend-section {
  background: $bg-white;
  border-radius: $radius-lg;
  padding: $spacing-lg;
  box-shadow: $shadow-sm;
  margin-bottom: $spacing-lg;
}

.section-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-md;
}

.recommend-list {
  white-space: nowrap;
}

.recommend-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 200rpx;
  padding: $spacing-md;
  margin-right: $spacing-md;
  background: $bg-gray;
  border-radius: $radius-md;
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }
}

.app-icon {
  font-size: 56rpx;
  margin-bottom: $spacing-sm;
}

.app-name {
  font-size: $font-md;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-xs;
}

.app-desc {
  font-size: $font-xs;
  color: $text-secondary;
  white-space: normal;
  text-align: center;
}

/* 版本信息 */
.version-info {
  text-align: center;
  padding: $spacing-xl 0;
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;
}

.version-text {
  font-size: $font-sm;
  color: $text-placeholder;
}

.copyright-text {
  font-size: $font-xs;
  color: $text-disabled;
}

.disclaimer-text {
  font-size: $font-xs;
  color: $text-disabled;
  margin-top: $spacing-sm;
  line-height: 1.6;
  text-align: center;
  padding: 0 $spacing-md;
}
</style>

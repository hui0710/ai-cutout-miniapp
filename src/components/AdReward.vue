<template>
  <view class="ad-reward" v-if="visible" @click="handleClick">
    <view class="ad-reward-btn" :class="{ loading: adLoading }">
      <text v-if="!adLoading" class="ad-icon">▶</text>
      <text class="ad-text">{{ adLoading ? '加载中...' : btnText }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAd } from '@/composables/useAd'

const props = withDefaults(defineProps<{
  /** 按钮文字 */
  btnText?: string
  /** 是否显示 */
  visible?: boolean
}>(), {
  btnText: '看视频 +1次',
  visible: true
})

const emit = defineEmits<{
  (e: 'reward'): void
  (e: 'fail', msg: string): void
}>()

const { adLoading, watchAdForReward } = useAd()

function handleClick() {
  if (adLoading.value) return

  watchAdForReward(
    () => {
      emit('reward')
    },
    (msg) => {
      emit('fail', msg)
    }
  )
}
</script>

<style lang="scss" scoped>
.ad-reward {
  display: inline-flex;
}

.ad-reward-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;
  height: 80rpx;
  padding: 0 $spacing-xl;
  background: linear-gradient(135deg, $warning-color, #F97316);
  border-radius: $radius-round;
  box-shadow: 0 4rpx 16rpx rgba(245, 158, 11, 0.3);
  transition: all 0.2s;

  &:active {
    transform: scale(0.97);
  }

  &.loading {
    opacity: 0.7;
  }
}

.ad-icon {
  font-size: $font-md;
  color: #FFFFFF;
}

.ad-text {
  font-size: $font-md;
  color: #FFFFFF;
  font-weight: 500;
}
</style>

<template>
  <view class="bg-selector">
    <text class="selector-title">选择背景</text>
    <view class="selector-list">
      <view
        v-for="preset in presets"
        :key="preset.color"
        class="selector-item"
        :class="{ active: modelValue === preset.color }"
        @click="handleSelect(preset.color)"
      >
        <view
          class="color-circle"
          :class="{ 'is-transparent': preset.color === 'transparent' }"
          :style="preset.color !== 'transparent' ? { background: preset.color } : {}"
        >
          <text v-if="preset.color === 'transparent'" class="transparent-text">透明</text>
        </view>
        <text class="color-label">{{ preset.label }}</text>
      </view>
      <!-- 自定义颜色 -->
      <view
        class="selector-item"
        :class="{ active: isCustom }"
        @click="showCustomPicker = true"
      >
        <view class="color-circle custom-circle">
          <text class="custom-icon">⚙</text>
        </view>
        <text class="color-label">自定义</text>
      </view>
    </view>

    <!-- 自定义颜色输入弹窗 -->
    <view v-if="showCustomPicker" class="custom-picker-mask" @click="showCustomPicker = false">
      <view class="custom-picker" @click.stop>
        <text class="custom-picker-title">输入自定义颜色</text>
        <view class="custom-input-wrap">
          <text class="color-hash">#</text>
          <input
            class="custom-input"
            v-model="customColorInput"
            placeholder="如 FF5733"
            maxlength="6"
          />
        </view>
        <view
          class="custom-preview"
          :style="{ background: customPreviewColor }"
        />
        <view class="custom-btns">
          <view class="btn-cancel" @click="showCustomPicker = false">
            <text>取消</text>
          </view>
          <view class="btn-confirm" @click="confirmCustom">
            <text>确定</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { BG_PRESETS } from '@/utils/image'
import type { BgPreset } from '@/utils/image'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', color: string): void
}>()

const presets: BgPreset[] = BG_PRESETS
const showCustomPicker = ref(false)
const customColorInput = ref('')

const isCustom = computed(() => {
  const presetColors = presets.map(p => p.color)
  return props.modelValue !== '' && !presetColors.includes(props.modelValue)
})

const customPreviewColor = computed(() => {
  if (/^[0-9a-fA-F]{6}$/.test(customColorInput.value)) {
    return `#${customColorInput.value}`
  }
  return '#CCCCCC'
})

function handleSelect(color: string) {
  emit('update:modelValue', color)
}

function confirmCustom() {
  if (/^[0-9a-fA-F]{6}$/.test(customColorInput.value)) {
    emit('update:modelValue', `#${customColorInput.value}`)
    showCustomPicker.value = false
  } else {
    uni.showToast({ title: '请输入正确的6位颜色值', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.bg-selector {
  padding: $spacing-md 0;
}

.selector-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-lg;
  display: block;
}

.selector-list {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-lg;
}

.selector-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
  padding: $spacing-sm;
  border-radius: $radius-md;
  transition: all 0.2s;

  &.active {
    background: rgba($primary-color, 0.08);

    .color-circle {
      border-color: $primary-color;
      box-shadow: 0 0 0 4rpx rgba($primary-color, 0.2);
    }

    .color-label {
      color: $primary-color;
      font-weight: 600;
    }
  }
}

.color-circle {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  border: 4rpx solid $border-color;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.is-transparent {
  background:
    linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
    linear-gradient(-45deg, transparent 75%, #e0e0e0 75%);
  background-size: 16rpx 16rpx;
  background-position: 0 0, 0 8rpx, 8rpx -8rpx, -8rpx 0px;
}

.transparent-text {
  font-size: $font-xs;
  color: $text-secondary;
  background: rgba(255, 255, 255, 0.8);
  padding: 2rpx 8rpx;
  border-radius: $radius-sm;
}

.custom-circle {
  background: conic-gradient(#FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000);
}

.custom-icon {
  font-size: $font-lg;
  background: rgba(255, 255, 255, 0.9);
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-label {
  font-size: $font-sm;
  color: $text-secondary;
}

/* 自定义颜色弹窗 */
.custom-picker-mask {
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

.custom-picker {
  width: 580rpx;
  background: $bg-white;
  border-radius: $radius-lg;
  padding: $spacing-xl;
}

.custom-picker-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  text-align: center;
  display: block;
  margin-bottom: $spacing-lg;
}

.custom-input-wrap {
  display: flex;
  align-items: center;
  background: $bg-gray;
  border-radius: $radius-md;
  padding: $spacing-sm $spacing-md;
  margin-bottom: $spacing-lg;
}

.color-hash {
  font-size: $font-xl;
  color: $text-secondary;
  font-weight: 600;
  margin-right: $spacing-sm;
}

.custom-input {
  flex: 1;
  font-size: $font-lg;
  color: $text-primary;
  letter-spacing: 4rpx;
  text-transform: uppercase;
}

.custom-preview {
  width: 100%;
  height: 80rpx;
  border-radius: $radius-md;
  border: 2rpx solid $border-color;
  margin-bottom: $spacing-xl;
}

.custom-btns {
  display: flex;
  gap: $spacing-lg;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  height: 80rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-md;
}

.btn-cancel {
  background: $bg-gray;
  color: $text-secondary;
}

.btn-confirm {
  background: $primary-color;
  color: #FFFFFF;
}
</style>

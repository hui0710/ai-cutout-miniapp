<template>
  <view class="image-picker" @click="handlePick">
    <view v-if="!selectedImage" class="picker-empty">
      <view class="picker-icon">
        <text class="icon-plus">+</text>
      </view>
      <text class="picker-text">点击上传或拍照</text>
      <text class="picker-hint">支持 JPG/PNG，建议人像清晰</text>
    </view>
    <view v-else class="picker-preview">
      <image
        class="preview-image"
        :src="selectedImage"
        mode="aspectFit"
      />
      <view class="picker-change" @click.stop="handlePick">
        <text class="change-text">重新选择</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { chooseImage } from '@/utils/image'

const emit = defineEmits<{
  (e: 'select', path: string): void
}>()

const selectedImage = ref('')

async function handlePick() {
  try {
    const path = await chooseImage()
    selectedImage.value = path
    emit('select', path)
  } catch {
    // 用户取消选择不做处理
  }
}

function reset() {
  selectedImage.value = ''
}

defineExpose({ reset })
</script>

<style lang="scss" scoped>
.image-picker {
  width: 100%;
  border-radius: $radius-md;
  overflow: hidden;
}

.picker-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 480rpx;
  background: $bg-white;
  border: 4rpx dashed $border-color;
  border-radius: $radius-md;
  transition: all 0.2s;

  &:active {
    background: $bg-gray;
    border-color: $primary-color;
  }
}

.picker-icon {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $primary-color, $primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-lg;
  box-shadow: 0 8rpx 24rpx rgba(79, 70, 229, 0.3);
}

.icon-plus {
  font-size: 72rpx;
  color: #FFFFFF;
  font-weight: 300;
  line-height: 1;
}

.picker-text {
  font-size: $font-lg;
  color: $text-primary;
  font-weight: 500;
  margin-bottom: $spacing-sm;
}

.picker-hint {
  font-size: $font-sm;
  color: $text-placeholder;
}

.picker-preview {
  position: relative;
  width: 100%;
  height: 480rpx;
  background: $bg-white;
  border-radius: $radius-md;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
}

.picker-change {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80rpx;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.change-text {
  color: #FFFFFF;
  font-size: $font-md;
}
</style>

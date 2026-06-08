<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { useAppStore } from './stores/app'

onLaunch(() => {
  console.log('App Launch')
  const appStore = useAppStore()
  appStore.initQuota()
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
@import '@climblee/uv-ui/index.scss';
@import './uni.scss';

page {
  background-color: $bg-color;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: $font-md;
  color: $text-primary;
  box-sizing: border-box;
}

view, text, image {
  box-sizing: border-box;
}
</style>

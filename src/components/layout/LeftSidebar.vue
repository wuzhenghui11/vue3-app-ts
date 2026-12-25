<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import routes from '@/router/routes'

  const MIN_SIDER_WIDTH = 200
  const MAX_SIDER_WIDTH = 500
  const STORAGE_KEY = 'app:sidebar-width'

  function clampWidth (width: number) {
    return Math.min(MAX_SIDER_WIDTH, Math.max(MIN_SIDER_WIDTH, Math.round(width)))
  }

  function readStoredWidth () {
    try {
      const storedWidth = Number(window.localStorage.getItem(STORAGE_KEY))
      return Number.isFinite(storedWidth) && storedWidth > 0
        ? clampWidth(storedWidth)
        : MIN_SIDER_WIDTH
    } catch {
      return MIN_SIDER_WIDTH
    }
  }

  const router = useRouter()
  const selectedKeys = ref([])
  const openKeys = ref<string[]>([])
  const siderWidth = ref(readStoredWidth())
  const isResizing = ref(false)

  let dragStartX = 0
  let dragStartWidth = MIN_SIDER_WIDTH

  function saveWidth () {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(siderWidth.value))
    } catch {
      // 存储不可用时仅保留当前会话内的宽度。
    }
  }

  function handleResizeMove (event: MouseEvent) {
    if (!isResizing.value) return
    siderWidth.value = clampWidth(dragStartWidth + event.clientX - dragStartX)
  }

  function stopResize () {
    if (!isResizing.value) return

    isResizing.value = false
    window.removeEventListener('mousemove', handleResizeMove)
    window.removeEventListener('mouseup', stopResize)
    document.body.classList.remove('sidebar-resizing')
    saveWidth()
  }

  function startResize (event: MouseEvent) {
    if (event.button !== 0) return

    event.preventDefault()
    isResizing.value = true
    dragStartX = event.clientX
    dragStartWidth = siderWidth.value

    window.addEventListener('mousemove', handleResizeMove)
    window.addEventListener('mouseup', stopResize)
    document.body.classList.add('sidebar-resizing')
  }

  function handleResizeKeydown (event: KeyboardEvent) {
    const step = event.shiftKey ? 32 : 16
    let nextWidth = siderWidth.value

    if (event.key === 'ArrowLeft') nextWidth -= step
    else if (event.key === 'ArrowRight') nextWidth += step
    else if (event.key === 'Home') nextWidth = MIN_SIDER_WIDTH
    else if (event.key === 'End') nextWidth = MAX_SIDER_WIDTH
    else return

    event.preventDefault()
    siderWidth.value = clampWidth(nextWidth)
    saveWidth()
  }

  onBeforeUnmount(() => {
    window.removeEventListener('mousemove', handleResizeMove)
    window.removeEventListener('mouseup', stopResize)
    document.body.classList.remove('sidebar-resizing')
  })

  routes.forEach((item, index) => {
    // openKeys.value.push(`sub${index}`)
  })

  const menus = ref(routes)

  const handleClick = (value: any) => {
    // router.push({
    //   path: value.path,
    // })
    router.push({
      path: value.path,
      // http://localhost:8080/?abc=123/#/micro/v3/other?abcd=123 
      // route.query.value 取不到 abc 取得到abcd 目前是
      // query: {
      //   abc: null,
      //   abcd: 123,
      // }
    })
  }

  // const titleClick = (value) => {
  //   console.log(value)
  // }
</script>

<template>
  <a-layout-sider
    id="app-sidebar"
    :width="siderWidth"
    :class="{ 'is-resizing': isResizing }">
    <a-menu
      id="dddddd"
      v-model:openKeys="openKeys"
      v-model:selectedKeys="selectedKeys"
      mode="inline"
      theme="dark">
      <a-sub-menu
        v-for="(item, index) in menus"
        :key="`sub${index}`"
        :title="item.name">
        <template #title>
          {{ item.name }}
        </template>
        <a-menu-item
          v-for="(cItem, cIndex) in item.children"
          :key="`sub${index}-${cIndex}`"
          :title="cItem.name"
          @click="handleClick(cItem)">
          {{ cItem.name }}
        </a-menu-item>
      </a-sub-menu>
    </a-menu>
    <div
      class="sider-resize-handle"
      role="separator"
      aria-label="调整侧边导航宽度"
      aria-orientation="vertical"
      aria-controls="app-sidebar"
      :aria-valuenow="siderWidth"
      :aria-valuemin="MIN_SIDER_WIDTH"
      :aria-valuemax="MAX_SIDER_WIDTH"
      :tabindex="0"
      @mousedown="startResize"
      @keydown="handleResizeKeydown"></div>
  </a-layout-sider>
</template>

<style scoped lang="less">
@import (reference) 'ant-design-vue/es/style/themes/default.less';

.sider-resize-handle {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  width: 10px;
  cursor: col-resize;
  touch-action: none;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 2px;
    background-color: transparent;
    transition: background-color 0.2s ease;
  }

  &:hover::after,
  &:focus-visible::after,
  .is-resizing &::after {
    background-color: @primary-color;
  }

  &:focus-visible {
    outline: none;
    box-shadow: inset -2px 0 0 @primary-color;
  }
}

.is-resizing {
  :deep(.ant-layout-sider-children) {
    pointer-events: none;
  }
}
</style>

<style lang="less">
body.sidebar-resizing,
body.sidebar-resizing * {
  cursor: col-resize !important;
  user-select: none !important;
}
</style>

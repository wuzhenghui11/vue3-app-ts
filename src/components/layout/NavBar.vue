<script setup lang="ts">
  import AvatarMenu from './AvatarMenu.vue'
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useTheme } from '@/composables/useTheme'
  const router = useRouter()
  const selectedKeys1 = ref('')

  const homeRef = ref(null)

  function goHome () {
    router.push({
      name: 'Home'
    })
  }
  onMounted(() => {
  })

  const docLinks = [
    { label: 'ES6', href: 'https://es6.ruanyifeng.com/' },
    { label: 'MDN', href: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference'},
    { label: 'Vue 官方中文文档', href: 'https://cn.vuejs.org/' },
    { label: 'Ant Design for Vue 中文文档', href: 'https://www.antdv.com/docs/vue/introduce-cn' },
  ]

  const isDocMenuOpen = ref(false)
  const docTriggerRef = ref<{ $el: HTMLButtonElement } | null>(null)

  function closeDocMenu () {
    isDocMenuOpen.value = false
  }

  function handleMenuEscape () {
    closeDocMenu()
    docTriggerRef.value?.$el.focus()
  }

  function getPopupContainer () {
    return document.body
  }

  const { currentTheme, currentThemeOption, themeOptions, setTheme } = useTheme()

  function cycleTheme () {
    const index = themeOptions.findIndex(option => option.value === currentTheme.value)
    const next = themeOptions[(index + 1) % themeOptions.length]
    setTheme(next.value)
  }
</script>

<template>
  <a-layout-header class="header">
    <div class="go-home" ref="homeRef" @click="goHome">Home</div>
    <a-menu class="menu"
      theme="dark"
      mode="horizontal"
      :style="{ lineHeight: '64px' }">
      <!-- <a-menu-item key="1">nav 1</a-menu-item>
      <a-menu-item key="2">nav 2</a-menu-item>
      <a-menu-item key="3">nav 3</a-menu-item> -->
    </a-menu>
    <a-dropdown
      v-model:visible="isDocMenuOpen"
      :trigger="['hover', 'click']"
      :mouse-enter-delay="0"
      :mouse-leave-delay="0.15"
      placement="bottomRight"
      overlay-class-name="nav-doc-dropdown-overlay"
      :get-popup-container="getPopupContainer">
      <a-button
        ref="docTriggerRef"
        type="text"
        class="nav-doc-trigger"
        :class="{ 'is-open': isDocMenuOpen }"
        aria-haspopup="menu"
        :aria-expanded="isDocMenuOpen"
        aria-controls="nav-doc-links"
        @keydown.esc.stop.prevent="handleMenuEscape">
        文档
        <span class="nav-doc-arrow" aria-hidden="true"></span>
      </a-button>
      <template #overlay>
        <a-menu
          id="nav-doc-links"
          theme="dark"
          mode="vertical"
          aria-label="文档链接"
          @keydown.esc.stop.prevent="handleMenuEscape">
          <a-menu-item
            v-for="link in docLinks"
            :key="link.href">
            <a
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
              class="nav-doc-link"
              @click="closeDocMenu">
              {{ link.label }}
            </a>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
    <a-button
      type="text"
      class="nav-theme-trigger"
      aria-label="切换主题"
      :title="`切换主题，当前：${currentThemeOption.label}`"
      @click="cycleTheme">
      <span
        class="nav-theme-dot"
        :style="{ backgroundColor: currentThemeOption.dotColor }"
        aria-hidden="true"></span>
      {{ currentThemeOption.label }}
    </a-button>
    <avatar-menu></avatar-menu>
  </a-layout-header>
</template>

<style scoped lang="less">
  .header {
    padding: 0;
    display: flex;
    .go-home {
      width: 200px;
      color: #fff;
      font-size: 18px;
      text-align: center;
      cursor: pointer;
      // background-color: blue;
    }
    .menu {
      flex: 1;
      min-width: 0;
    }
    .nav-doc-trigger.ant-btn {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 64px;
      padding: 0 16px;
      border: 0;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: rgba(255, 255, 255, 0.65);
      font-size: 14px;
      line-height: 22px;
      transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
      &:hover,
      &:focus,
      &:focus-visible,
      &.is-open {
        color: #fff;
        border-bottom-color: rgb(14, 222, 153);
        background: transparent;
      }
      &:focus-visible {
        outline: 2px solid rgb(14, 222, 153);
        outline-offset: -2px;
      }
    }
    .nav-doc-arrow {
      width: 6px;
      height: 6px;
      border-right: 1.5px solid currentColor;
      border-bottom: 1.5px solid currentColor;
      transform: rotate(45deg) translateY(-2px);
      transition: transform 0.2s ease;
    }
    .nav-doc-trigger.is-open .nav-doc-arrow {
      transform: rotate(-135deg) translateY(-1px);
    }
    .nav-theme-trigger.ant-btn {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 64px;
      padding: 0 16px;
      border: 0;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: rgba(255, 255, 255, 0.65);
      font-size: 14px;
      line-height: 22px;
      transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
      &:hover,
      &:focus,
      &:focus-visible {
        color: #fff;
        border-bottom-color: rgb(14, 222, 153);
        background: transparent;
      }
      &:focus-visible {
        outline: 2px solid rgb(14, 222, 153);
        outline-offset: -2px;
      }
    }
    @media (max-width: 576px) {
      .nav-theme-trigger.ant-btn {
        padding: 0 10px;
      }
    }
  }
  @media (max-width: 576px) {
    .header {
      .go-home {
        width: auto;
        padding: 0 12px;
        white-space: nowrap;
      }
      .nav-doc-trigger.ant-btn {
        padding: 0 10px;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .nav-doc-trigger,
    .nav-doc-arrow,
    .nav-theme-trigger {
      transition: none;
    }
  }
</style>

<style lang="less">
  .nav-doc-dropdown-overlay {
    max-width: calc(100vw - 16px);

    .ant-dropdown-menu {
      box-sizing: border-box;
      min-width: min(240px, calc(100vw - 16px));
      max-width: calc(100vw - 16px);
      max-height: calc(100vh - 96px);
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .ant-dropdown-menu-item {
      white-space: normal;
    }

    .nav-doc-link {
      display: block;
      color: inherit;
      white-space: normal;
      text-decoration: none;
      &:hover,
      &:focus {
        color: inherit;
        text-decoration: none;
      }
      &:focus-visible {
        outline: 2px solid rgb(14, 222, 153);
        outline-offset: -2px;
      }
    }
  }

  .nav-theme-dot {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 50%;
    flex-shrink: 0;
  }
</style>

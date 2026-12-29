<script setup>
  // import type { ComponentPublicInstance } from 'vue'
  import { ref, onMounted } from 'vue'
  import NavBar from './NavBar.vue'
  import LeftSidebar from './LeftSidebar.vue'
  import { useRoute } from 'vue-router'
  const route = useRoute()
  const contentRef = ref(null)

  function getScrollContainer () {
    return contentRef.value
  }
  onMounted(() => {
    console.log(route)
  })
</script>

<template>
  <a-layout class="main">
    <NavBar class="header-bara"></NavBar>
    <a-layout class="second-wrap">
      <LeftSidebar class="siderbar"></LeftSidebar>
      <a-layout class="content-wrap">
        <div class="content" ref="contentRef">
          <router-view v-slot="{ Component, route }">
            <transition :name="route.meta.transition || 'fade'">
              <component :is="Component" :key="route.path" />
            </transition>
          </router-view>
        </div>
        <a-back-top
          class="app-back-top"
          :target="getScrollContainer"
          :visibility-height="200">
          <div class="back-top-inner" aria-hidden="true">↑</div>
        </a-back-top>
      </a-layout>
    </a-layout>
  </a-layout>
</template>

<style scoped lang="less">
.main {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  .second-wrap {
    flex: auto;
    display: flex;
    .siderbar {
      height: 100%;
      overflow-x: hidden;
      overflow-y: auto;
    }
    .content-wrap {
      display: flex;
      flex: 1;
      min-width: 0;
      padding: 7px 0 0 7px;
      overflow: hidden;
      height: 100%;
      background-color: var(--app-bg, rgb(243, 243, 243));
      .content{
        min-width: 0;
        width: 100%;
        padding: 5px;
        background-color: var(--app-content-bg, #fff);
        color: var(--color-text);
        height: 100%;
        overflow: auto;
      }
    }
  }
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
  position: absolute;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.app-back-top {
  z-index: 100;
}
.back-top-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgb(14, 222, 153);
  color: #fff;
  font-size: 18px;
  line-height: 1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: background-color 0.2s ease;
  &:hover {
    background-color: #0abf85;
  }
}
</style>

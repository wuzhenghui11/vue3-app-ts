import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { defineComponent, nextTick } from 'vue'

import LeftSidebar from '../layout/LeftSidebar.vue'

const SiderStub = defineComponent({
  name: 'ALayoutSider',
  props: {
    width: { type: Number, default: 200 },
  },
  template: '<aside :data-width="width"><slot /></aside>',
})

enableAutoUnmount(afterEach)

async function mountSidebar () {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { template: '<div />' } }],
  })
  await router.push('/')
  await router.isReady()

  return mount(LeftSidebar, {
    global: {
      plugins: [router],
      components: {
        ALayoutSider: SiderStub,
        AMenu: { template: '<div><slot /></div>' },
        ASubMenu: { template: '<div><slot name="title" /><slot /></div>' },
        AMenuItem: { template: '<div><slot /></div>' },
      },
    },
  })
}

function dispatchMouseMove (clientX: number) {
  window.dispatchEvent(new MouseEvent('mousemove', { clientX }))
}

function dispatchMouseUp () {
  window.dispatchEvent(new MouseEvent('mouseup'))
}

describe('LeftSidebar 拖拽调宽', () => {
  const storage = new Map<string, string>()

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
      clear: () => storage.clear(),
    })
  })

  afterEach(() => {
    document.body.classList.remove('sidebar-resizing')
    vi.unstubAllGlobals()
  })

  it('默认宽度为 200px，并暴露宽度边界', async () => {
    const wrapper = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    expect(wrapper.findComponent(SiderStub).props('width')).toBe(200)
    expect(handle.attributes('aria-valuemin')).toBe('200')
    expect(handle.attributes('aria-valuemax')).toBe('500')
    expect(handle.attributes('aria-valuenow')).toBe('200')
  })

  it('初始化时应用本地存储的宽度，并限制在合法范围内', async () => {
    window.localStorage.setItem('app:sidebar-width', '320')
    const wrapper = await mountSidebar()
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(320)

    window.localStorage.setItem('app:sidebar-width', '900')
    const clampedWrapper = await mountSidebar()
    expect(clampedWrapper.findComponent(SiderStub).props('width')).toBe(500)
  })

  it('拖拽时实时更新宽度，释放后保存并移除全局状态', async () => {
    const wrapper = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    await handle.trigger('mousedown', { button: 0, clientX: 300 })
    expect(document.body.classList.contains('sidebar-resizing')).toBe(true)

    dispatchMouseMove(360)
    await nextTick()
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(260)
    expect(handle.attributes('aria-valuenow')).toBe('260')

    dispatchMouseUp()
    await nextTick()
    expect(document.body.classList.contains('sidebar-resizing')).toBe(false)
    expect(window.localStorage.getItem('app:sidebar-width')).toBe('260')
  })

  it('拖拽宽度不会低于 200px 或高于 500px', async () => {
    const wrapper = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    await handle.trigger('mousedown', { button: 0, clientX: 300 })
    dispatchMouseMove(-1000)
    dispatchMouseUp()
    await nextTick()
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(200)

    await handle.trigger('mousedown', { button: 0, clientX: 300 })
    dispatchMouseMove(2000)
    await nextTick()
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(500)

    dispatchMouseUp()
    await nextTick()
    expect(window.localStorage.getItem('app:sidebar-width')).toBe('500')
  })

  it('支持键盘方向键调宽', async () => {
    const wrapper = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(216)

    await handle.trigger('keydown', { key: 'End' })
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(500)
    expect(window.localStorage.getItem('app:sidebar-width')).toBe('500')
  })
})

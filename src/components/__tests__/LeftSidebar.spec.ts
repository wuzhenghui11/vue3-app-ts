import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { defineComponent, nextTick } from 'vue'

import LeftSidebar from '../layout/LeftSidebar.vue'

const MENU_STATE_KEY = 'app:sidebar-menu'

const SiderStub = defineComponent({
  name: 'ALayoutSider',
  props: {
    width: { type: Number, default: 200 },
  },
  template: '<aside :data-width="width"><slot /></aside>',
})

const MenuStub = defineComponent({
  name: 'AMenu',
  props: {
    selectedKeys: { type: Array, default: () => [] },
    openKeys: { type: Array, default: () => [] },
  },
  emits: ['update:selectedKeys', 'update:openKeys'],
  template: `<div
    class="menu-stub"
    :data-selected="JSON.stringify(selectedKeys)"
    :data-open="JSON.stringify(openKeys)"><slot /></div>`,
})

enableAutoUnmount(afterEach)

async function mountSidebar (initialPath = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/:pathMatch(.*)*', component: { template: '<div />' } },
    ],
  })
  await router.push(initialPath)
  await router.isReady()

  const wrapper = mount(LeftSidebar, {
    global: {
      plugins: [router],
      components: {
        ALayoutSider: SiderStub,
        AMenu: MenuStub,
        ASubMenu: { template: '<div><slot name="title" /><slot /></div>' },
        AMenuItem: { template: '<div><slot /></div>' },
      },
    },
  })

  return { wrapper, router }
}

function readMenuKeys (wrapper: any) {
  const menu = wrapper.get('.menu-stub')
  return {
    selected: JSON.parse(menu.attributes('data-selected') || '[]') as string[],
    open: JSON.parse(menu.attributes('data-open') || '[]') as string[],
  }
}

function dispatchMouseMove (clientX: number) {
  window.dispatchEvent(new MouseEvent('mousemove', { clientX }))
}

function dispatchMouseUp () {
  window.dispatchEvent(new MouseEvent('mouseup'))
}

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

describe('LeftSidebar 拖拽调宽', () => {
  it('默认宽度为 200px，并暴露宽度边界', async () => {
    const { wrapper } = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    expect(wrapper.findComponent(SiderStub).props('width')).toBe(200)
    expect(handle.attributes('aria-valuemin')).toBe('200')
    expect(handle.attributes('aria-valuemax')).toBe('500')
    expect(handle.attributes('aria-valuenow')).toBe('200')
  })

  it('初始化时应用本地存储的宽度，并限制在合法范围内', async () => {
    window.localStorage.setItem('app:sidebar-width', '320')
    const { wrapper } = await mountSidebar()
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(320)

    window.localStorage.setItem('app:sidebar-width', '900')
    const { wrapper: clampedWrapper } = await mountSidebar()
    expect(clampedWrapper.findComponent(SiderStub).props('width')).toBe(500)
  })

  it('拖拽时实时更新宽度，释放后保存并移除全局状态', async () => {
    const { wrapper } = await mountSidebar()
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
    const { wrapper } = await mountSidebar()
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
    const { wrapper } = await mountSidebar()
    const handle = wrapper.get('[role="separator"]')

    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(216)

    await handle.trigger('keydown', { key: 'End' })
    expect(wrapper.findComponent(SiderStub).props('width')).toBe(500)
    expect(window.localStorage.getItem('app:sidebar-width')).toBe('500')
  })
})

describe('LeftSidebar 菜单状态持久化', () => {
  it('无存储且路由无匹配菜单时保持默认初始状态', async () => {
    const { wrapper } = await mountSidebar('/')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual([])
    expect(open).toEqual([])
  })

  it('刷新时从本地存储恢复选中项并展开其父级菜单', async () => {
    window.localStorage.setItem(MENU_STATE_KEY, JSON.stringify({
      path: '/tool/image-cropper',
      openKeys: [],
    }))

    const { wrapper } = await mountSidebar('/tool/image-cropper')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual(['sub0-0'])
    expect(open).toEqual(['sub0'])
  })

  it('刷新时保持刷新前展开的全部菜单层级', async () => {
    window.localStorage.setItem(MENU_STATE_KEY, JSON.stringify({
      path: '/es6/let-const',
      openKeys: ['sub0', 'sub2', 'sub3'],
    }))

    const { wrapper } = await mountSidebar('/es6/let-const')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual(['sub2-0'])
    expect(open).toEqual(['sub0', 'sub2', 'sub3'])
  })

  it('登录后进入首页时不再恢复上次会话的菜单选中状态', async () => {
    window.localStorage.setItem(MENU_STATE_KEY, JSON.stringify({
      path: '/es6/let-const',
      openKeys: ['sub2'],
    }))

    const { wrapper } = await mountSidebar('/')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual([])
    expect(open).toEqual([])
    expect(storage.has(MENU_STATE_KEY)).toBe(false)
  })

  it('当前路由命中菜单时以路由为准并写入存储', async () => {
    const { wrapper } = await mountSidebar('/es6/async')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual(['sub2-13'])
    expect(open).toEqual(['sub2'])
    expect(JSON.parse(storage.get(MENU_STATE_KEY) || '{}')).toEqual({
      path: '/es6/async',
      openKeys: ['sub2'],
    })
  })

  it('存储的菜单标识已移除时降级为默认状态并清理存储', async () => {
    window.localStorage.setItem(MENU_STATE_KEY, JSON.stringify({
      path: '/removed/menu',
      openKeys: ['sub1'],
    }))

    const { wrapper } = await mountSidebar('/')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual([])
    expect(open).toEqual([])
    expect(storage.has(MENU_STATE_KEY)).toBe(false)
  })

  it('存储内容损坏时降级为默认状态', async () => {
    window.localStorage.setItem(MENU_STATE_KEY, '{not-json')

    const { wrapper } = await mountSidebar('/')
    const { selected, open } = readMenuKeys(wrapper)

    expect(selected).toEqual([])
    expect(open).toEqual([])
  })

  it('点击菜单项后选中并持久化，刷新可还原', async () => {
    const { wrapper, router } = await mountSidebar('/')
    const target = wrapper.findAll('div').filter(node => node.text() === '图片裁剪')[0]

    await target.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/tool/image-cropper')
    expect(readMenuKeys(wrapper).selected).toEqual(['sub0-0'])

    const saved = JSON.parse(storage.get(MENU_STATE_KEY) || '{}')
    expect(saved.path).toBe('/tool/image-cropper')
    expect(saved.openKeys).toEqual(['sub0'])

    const { wrapper: refreshed } = await mountSidebar('/tool/image-cropper')
    expect(readMenuKeys(refreshed).selected).toEqual(['sub0-0'])
    expect(readMenuKeys(refreshed).open).toEqual(['sub0'])
  })

  it('切换到其他菜单后刷新，还原为最新选中的菜单', async () => {
    const { wrapper } = await mountSidebar('/')

    await wrapper.findAll('div').filter(node => node.text() === '图片裁剪')[0].trigger('click')
    await flushPromises()
    await wrapper.findAll('div').filter(node => node.text() === '闭包')[0].trigger('click')
    await flushPromises()

    const { wrapper: refreshed } = await mountSidebar('/basic/close-func')
    const { selected, open } = readMenuKeys(refreshed)

    expect(selected).toEqual(['sub4-1'])
    expect(open).toContain('sub4')
  })

  it('清除存储后刷新回到默认初始状态', async () => {
    const { wrapper } = await mountSidebar('/')
    await wrapper.findAll('div').filter(node => node.text() === '闭包')[0].trigger('click')
    await flushPromises()
    expect(storage.has(MENU_STATE_KEY)).toBe(true)

    storage.clear()
    const { wrapper: refreshed } = await mountSidebar('/')

    expect(readMenuKeys(refreshed).selected).toEqual([])
    expect(readMenuKeys(refreshed).open).toEqual([])
  })
})

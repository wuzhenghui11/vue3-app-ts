import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { Button, Dropdown, Menu } from 'ant-design-vue'

import NavBar from '../layout/NavBar.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/home', name: 'Home', component: { template: '<div />' } }],
})

enableAutoUnmount(afterEach)

function mountNavBar () {
  return mount(NavBar, {
    attachTo: document.body,
    global: {
      plugins: [router],
      components: {
        AButton: Button,
        ADropdown: Dropdown,
        AMenu: Menu,
        AMenuItem: Menu.Item,
      },
      stubs: {
        'a-layout-header': { template: '<header><slot /></header>' },
        'avatar-menu': true,
      },
    },
  })
}

async function openMenu (wrapper: ReturnType<typeof mountNavBar>) {
  await wrapper.get('.nav-doc-trigger').trigger('click')
  await flushPromises()
  await wrapper.vm.$nextTick()
}

describe('NavBar 文档入口菜单', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })))
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  it('使用 Ant Design Dropdown 渲染全部文档链接，并挂载到 body', async () => {
    const wrapper = mountNavBar()
    const dropdown = wrapper.findComponent(Dropdown)

    expect(dropdown.exists()).toBe(true)
    expect(dropdown.props('placement')).toBe('bottomRight')
    expect(dropdown.props('trigger')).toEqual(['hover', 'click'])
    expect(dropdown.props('mouseLeaveDelay')).toBe(0.15)
    expect(dropdown.props('getPopupContainer')()).toBe(document.body)

    await openMenu(wrapper)

    const links = document.body.querySelectorAll<HTMLAnchorElement>('.nav-doc-link')
    expect(links).toHaveLength(4)
    expect(Array.from(links).map(link => link.textContent?.trim())).toEqual([
      'es6',
      'MDN',
      'Vue 官方中文文档',
      'Ant Design for Vue 中文文档',
    ])
    expect(links[2].getAttribute('href')).toBe('https://cn.vuejs.org/')
    expect(links[3].getAttribute('href')).toBe('https://www.antdv.com/docs/vue/introduce-cn')
    expect(links[0].target).toBe('_blank')
    expect(links[0].rel).toBe('noopener noreferrer')
  })

  it('支持悬停展开，移出后按 150ms 延迟收起', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mountNavBar()
      const trigger = wrapper.get('.nav-doc-trigger')

      expect(trigger.attributes('aria-expanded')).toBe('false')

      await trigger.trigger('mouseenter')
      await vi.advanceTimersByTimeAsync(0)
      await flushPromises()
      expect(trigger.attributes('aria-expanded')).toBe('true')

      await trigger.trigger('mouseleave')
      await vi.advanceTimersByTimeAsync(140)
      expect(trigger.attributes('aria-expanded')).toBe('true')

      await vi.advanceTimersByTimeAsync(30)
      await flushPromises()
      expect(trigger.attributes('aria-expanded')).toBe('false')
    } finally {
      vi.useRealTimers()
    }
  })

  it('具备 aria 属性，并可通过 Escape 收起', async () => {
    const wrapper = mountNavBar()
    const trigger = wrapper.get('.nav-doc-trigger')

    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('aria-controls')).toBe('nav-doc-links')

    await openMenu(wrapper)
    expect(trigger.attributes('aria-expanded')).toBe('true')

    await trigger.trigger('keydown', { key: 'Escape' })
    await wrapper.vm.$nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })
})

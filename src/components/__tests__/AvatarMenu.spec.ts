import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { Avatar } from 'ant-design-vue'

import AvatarMenu from '../layout/AvatarMenu.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [],
})

function mountAvatarMenu (props: { avatarUrl?: string } = {}) {
  return mount(AvatarMenu, {
    props,
    global: {
      plugins: [createPinia(), router],
      components: { AAvatar: Avatar },
      stubs: {
        ADropdown: { template: '<div><slot /><slot name="overlay" /></div>' },
        AMenu: { template: '<div><slot /></div>' },
        AMenuItem: { template: '<div><slot /></div>' },
      },
    },
  })
}

describe('AvatarMenu 默认头像', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {},
    })
    window.matchMedia = window.matchMedia || vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  })

  it('初始化无头像数据时显示默认头像', () => {
    const wrapper = mountAvatarMenu()

    expect(wrapper.find('.ant-avatar').exists()).toBe(true)
    expect(wrapper.find('.ant-avatar img').exists()).toBe(false)
    expect(wrapper.find('.default-avatar-icon').exists()).toBe(true)
  })

  it('头像 URL 正常时显示用户头像图片', () => {
    const avatarUrl = 'https://example.com/avatar.png'
    const wrapper = mountAvatarMenu({ avatarUrl })

    const img = wrapper.get('.ant-avatar img')
    expect(img.attributes('src')).toBe(avatarUrl)
    expect(wrapper.find('.default-avatar-icon').exists()).toBe(false)
  })

  it('头像加载失败时降级显示默认头像', async () => {
    const wrapper = mountAvatarMenu({ avatarUrl: 'https://example.com/not-found.png' })

    await wrapper.get('.ant-avatar img').trigger('error')

    expect(wrapper.find('.ant-avatar img').exists()).toBe(false)
    expect(wrapper.find('.default-avatar-icon').exists()).toBe(true)
  })

  it('清空已设置的头像后恢复默认头像', async () => {
    const wrapper = mountAvatarMenu({ avatarUrl: 'https://example.com/avatar.png' })
    expect(wrapper.find('.ant-avatar img').exists()).toBe(true)

    await wrapper.setProps({ avatarUrl: '' })

    expect(wrapper.find('.ant-avatar img').exists()).toBe(false)
    expect(wrapper.find('.default-avatar-icon').exists()).toBe(true)
  })
})

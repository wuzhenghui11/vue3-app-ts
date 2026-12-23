import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import CIcon from '../common/CIcon'

describe('CIcon', () => {
  it('emits c-click with the icon name when clicked', async () => {
    const wrapper = mount(CIcon, { props: { name: 'test-icon' } })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('c-click')?.[0]).toEqual(['test-icon'])
  })
})

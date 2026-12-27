import { defineComponent } from 'vue'
import type { PropType } from 'vue'

export default defineComponent((props, ctx) => {
  console.log(props)
  console.log(ctx)

  const h2Click = function (e: Event) {
    console.log(props.name)
    ctx.emit('c-click', props.name)
  }
  return () => {
    return <button onClick={ (e) => h2Click(e) }>btn</button>
  }
},
{
  emits: ['c-click'],
  props: {
    name: {
      type: String as PropType<string>,
      default: ''
    }
  }
})

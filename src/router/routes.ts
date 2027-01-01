const layoutView = () => import('@/components/layout/LayoutView.vue')

// user
const UserListView = () => import('@/views/user/UserListView.vue')

// tool
const ImageCropper = () => import('@/views/conversionTool/ImageCropper.vue')

// v3
const LearnView = () => import('@/views/vue3/LearnView.vue')
const OtherView = () => import('@/views/vue3/OtherView.vue')
const Pinia = () => import('@/views/vue3/Pinia.vue')

// es6
const LetConstView = () => import('@/views/es6/LetConstView.vue')
const JiegoufuzhiView = () => import('@/views/es6/JiegoufuzhiView.vue')
const StringExtensionView = () => import('@/views/es6/StringExtensionView.vue')
const RegExpView = () => import('@/views/es6/RegExpView.vue')
const FunctionView = () => import('@/views/es6/FunctionView.vue')
const ArrayExpansionView = () => import('@/views/es6/ArrayExpansionView.vue')
const ObjectExpansionView = () => import('@/views/es6/ObjectExpansionView.vue')
const ClassView = () => import('@/views/es6/ClassView.vue')
const SymbolView = () => import('@/views/es6/SymbolView.vue')
const SetMapView = () => import('@/views/es6/SetMapView.vue')
const ProxyReflectView = () => import('@/views/es6/ProxyReflectView.vue')
const PromiseView = () => import('@/views/es6/PromiseView.vue')
const IteratorView = () => import('@/views/es6/IteratorView.vue')
const GeneratorView = () => import('@/views/es6/GeneratorView.vue')

const AsyncView = () => import('@/views/es6/AsyncView.vue')

// TypeScript
const LearnTypeScriptView = () => import('@/views/typescript/learnTypeScriptView.vue')

// basic
const CloseFuncView = () => import('@/views/basic/CloseFuncView.vue')
const FunctionObjectView = () => import('@/views/basic/FunctionObjectView.vue')
const SecurityView = () => import('@/views/basic/SecurityView.vue')
const CallApplyView = () => import('@/views/basic/CallApplyView.vue')
const TypeofWayView = () => import('@/views/basic/TypeofWayView.vue')
const GlobalThisView = () => import('@/views/basic/GlobalThisView.vue')


const routes = [
  {
    name: 'tool',
    path: '/tool/',
    children: [
      {
        name: '图片裁剪',
        path: '/tool/image-cropper',
        component: ImageCropper,
        meta: { title: '图片裁剪', requiresAuth: true },
      },
    ],
  },
  {
    name: 'V3',
    path: '/vue3',
    children: [
      { name: 'learn' , path: '/vue3/learn', component: LearnView, meta: { title: 'Learn', requiresAuth: true}, },
      {
        name: 'Other',
        path: '/vue3/other',
        component: OtherView,
        meta: { title: '其他', requiresAuth: true },
      },
      {
        name: 'About',
        path: '/vue3/about',
        component: Pinia,
        meta: { title: 'Pinia', requiresAuth: true },
      }
    ]
  },
  {
    name: 'ECMAScript',
    path: '/es6',
    children: [
      {
        name: 'let和const',
        path: '/es6/let-const',
        component: LetConstView,
        meta: { title: 'let和const', requiresAuth: true },
      },
      {
        name: '结构赋值',
        path: '/es6/Jiegoufuzhi',
        component: JiegoufuzhiView,
        meta: { title: '结构赋值', requiresAuth: true },
      },
      {
        name: '字符串扩展',
        path: '/es6/string-extension',
        component: StringExtensionView,
        meta: { title: '字符串扩展', requiresAuth: true },
      },
      {
        name: '正则扩展',
        path: '/es6/RegExpView',
        component: RegExpView,
        meta: { title: '正则扩展', requiresAuth: true },
      },
      {
        name: '函数扩展',
        path: '/es6/FunctionView',
        component: FunctionView,
        meta: { title: '函数扩展', requiresAuth: true },
      },
      {
        name: '数组扩展',
        path: '/es6/ArrayExpansionView',
        component: ArrayExpansionView,
        meta: { title: '数组扩展', requiresAuth: true },
      },
      {
        name: '对象扩展',
        path: '/es6/ObjectExpansionView',
        component: ObjectExpansionView,
        meta: { title: '对象扩展', requiresAuth: true },
      },
      {
        name: 'Symbol',
        path: '/es6/Symbol',
        component: SymbolView,
        meta: { title: 'Symbol', requiresAuth: true },
      },
      {
        name: 'SetMap',
        path: '/es6/set-map',
        component: SetMapView,
        meta: { title: 'Set Map', requiresAuth: true },
      },
      {
        name: 'ProxyReflect',
        path: '/es6/ProxyReflectView',
        component: ProxyReflectView,
        meta: { title: 'ProxyReflect', requiresAuth: true },
      },
      {
        name: 'PromiseView',
        path: '/es6/PromiseView',
        component: PromiseView,
        meta: { title: 'Promise', requiresAuth: true },
      },
      {name: 'IteratorView', path: '/es6/IteratorView', component: IteratorView, meta: { title: 'Iterator' }, },
      {name: 'GeneratorView', path: '/es6/GeneratorView', component: GeneratorView, meta: { title: 'Generator' }, },

      {name: 'async', path: '/es6/async', component: AsyncView, meta: { title: 'async', requiresAuth: true },},
      {
        name: 'Class基本语法和继承',
        path: '/es6/class',
        component: ClassView,
        meta: { title: 'let和const', requiresAuth: true },
      },
    ]
  },
  {
    name: 'TypeScript',
    path: '/learnTypeScript',
    children: [
      {
        name: 'ts',
        path: '/learnTypeScript/ts',
        component: LearnTypeScriptView,
        meta: { title: 'Promise', requiresAuth: true },
      },
    ],
  },
  {
    name: 'Basic',
    path: '/basic',
    children: [
      {
        name: '方法这个对象',
        path: '/basic/function-object',
        component: FunctionObjectView,
        meta: { title: 'js中Function也是一个对象', requiresAuth: true },
      },
      {
        name: '闭包',
        path: '/basic/close-func',
        component: CloseFuncView,
        meta: { title: '闭包', requiresAuth: true },
      },
      {
        name: '前端安全',
        path: '/basic/security',
        component: SecurityView,
        meta: { title: '前端安全', requiresAuth: true },
      },
      {
        name: 'call和apply',
        path: '/basic/call-apply',
        component: CallApplyView,
        meta: { title: 'Call和Apply', requiresAuth: true },
      },
      {
        name: 'JS检查类型的4种方式',
        path: '/basic/typeof-way',
        component: TypeofWayView,
        meta: { title: 'Call和Apply', requiresAuth: true },
      },
      {
        name: 'GlobalThis',
        path: '/basic/globalThis',
        component: GlobalThisView,
        meta: { title: 'globalThis', requiresAuth: true },
      },
    ]
  },
  {
    name: '用户管理',
    path: '/user',
    children: [
      {
        name: '用户列表',
        path: '/user/list',
        component: UserListView,
        meta: { title: '用户列表', requiresAuth: true },
      },
    ],
  }
]

export default routes

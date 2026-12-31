import 'pinia'

declare module 'pinia' {
  export interface DefineStoreOptionsBase<S, Store> {
    delay?: any;
  }
  export interface PiniaCustomProperties {
    // 通过使用一个 setter，我们可以允许字符串和引用。
    set hello(value: string | Ref<string>)
    get hello(): string

    // 你也可以定义更简单的值
    simpleNumber: number

    // main.ts 中 pinia.use(() => ({ objectWay: 'world!' })) 注入的演示属性
    objectWay: string

    // storesPlugin 直接挂到 store / 通过返回值注入的属性
    golabalProp1: number
    golabalProp2: number

    // 添加路由(#adding-new-external-properties)
    router: Router
  }
}
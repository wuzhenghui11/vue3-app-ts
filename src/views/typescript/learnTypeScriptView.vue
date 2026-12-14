<template>
  <div>
    TS
  </div>
</template>
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  type aa = boolean | number
  const test = ref<aa>(0)
  onMounted(() => {
    console.log(test)
  })

  // 泛型

  function firstElement<T>(arr: T[]): T | undefined {
    return arr[0]
  }
  const one = firstElement([])
  console.log(one);
  const two = firstElement([1, 2, 'a'])
  console.log(two);
  const three = firstElement(['a', 'b'])
  console.log(three);

  function map<Input, Output>(arr: Input[], func: (arg: Input) => Output): Output[] {
    return arr.map(func)
  }
  console.log(map(['1', '2', '3'], (i) => parseInt(i)))

  function genericExtends<T extends { length: number } > (args: T): T {
    console.log(args.length);
    return args
  }
  genericExtends('abc')
  genericExtends([1, 2])



  type Partial<T> = {
    [P in keyof T]?: T[P]
  }

  const pObject: Partial<string | number> = {
    a: 1,
    b: '2'
  }
  console.log(pObject);

  // TS 中 keyof 用法
  function getProperty<Type, Key extends keyof Type>(obj: Type, key: Key) {
    return obj[key];
  }
  
  let x = { a: 1, b: 2, c: 3, d: 4 };
  
  getProperty(x, 'a');
  getProperty(x, 'm');

  // 接口

  interface IdLable{
    id: number
  }

  function createId (id: number): IdLable {
    return { id }
  }
  createId(12)

  enum E1 {
    X,
    Y,
    Z,
  }
  console.log(11, E1);

</script>
<style>

</style>
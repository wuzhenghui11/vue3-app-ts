<script setup>
/**
 * html2Canvas
 * 最近我需要将网页的DOM输出为PDF文件，我使用的技术是html2Canvas和jsPDF。具体流程是，首先使用html2Canvas将DOM转化为图片，然后将图片添加到jsPDF中进行输出。
 * jsPDF pdf.js
 * import PDFJS from 'pdfjs-dist'
 */
import { ref, onMounted } from 'vue'
import file01 from '@/../public/01.jpeg'
import logo from '@/assets/logo.svg?url'
// pdf
// import file01 from '@/../public/test.pdf'

const picture = ref(new Image())


const canvas = ref(null)

const cxt = ref(null)
// 多少份
const count = ref(3)
// 以高度
const clipHeight = ref(100)
// 图片质量
const quality = ref('1')
const imgType = ref('image/jpeg')

// 1 以份数 2 以高度
const way = ref('1')

// 剪切后生成的canvas
const resultCanvasBox = ref(null)

// 剪切后生成的图片
const resultImgBox = ref(null)
const imgFileArr = ref([])

picture.value.onload = () => {
  canvas.value.height = picture.value.height
  canvas.value.width = picture.value.width
  cxt.value.drawImage(picture.value, 0, 0, canvas.value.width, canvas.value.height)
}

function fileChange (e) {
  const files = e.target.files
  picture.value.src = window.URL.createObjectURL(files[0])
}

function canvasToBlob () {
  const resultList = document.querySelectorAll('.result-canvas')
  const promiseArr = []

  for (let i = 0; i < resultList.length; i++) {
    promiseArr.push(new Promise((resolve) => {
      // canvas转换成base64
      // let base64 = canvas2.toDataURL("image/jpeg", 1);
      resultList[i].toBlob(
        (blob) => {
          blob.name = 'test'
          imgFileArr.value.push(blob)
          const data = URL.createObjectURL(blob)
          // 生成一个临时地址
          resultImgBox.value.getElementsByTagName('img')[i].src = data
          resolve()
        },
        imgType.value,
        Number.parseFloat(quality.value)
      )
    }))
  }

  Promise.all(promiseArr).then(() => {
    console.log('裁剪完成')
    console.log(imgFileArr.value)
  })
}

function onClip () {
  const resultCanvasDocFragment = document.createDocumentFragment()
  const resultImgDocFragment = document.createDocumentFragment()

  let height = 0
  // 以份数
  if (way.value === '1') {
    count.value = isNaN(Number.parseInt(count.value))
    ? 1
    : count.value
    height = Number.parseInt((canvas.value.height - (canvas.value.height % count.value)) / count.value)
  }
  
  // 以高度
  if (way.value === '2') {
    count.value = (canvas.value.height % clipHeight.value > 0)
      ? Number.parseInt(canvas.value.height / clipHeight.value) + 1
      : Number.parseInt(canvas.value.height / clipHeight.value)

    height = clipHeight.value
  }

  resultCanvasBox.value.innerHTML = ''
  resultImgBox.value.innerHTML = ''

  console.log(count.value, height)

  for (let i = 0; i < count.value; i++) {
    let newCanvas = document.createElement('canvas')
    newCanvas.className = 'result-canvas'

    let sy = i * height;
    // 判断是否最后一个
    if (i === count.value - 1) {
      // 为份数
      if (way.value === '1') {
        height += (canvas.value.height % count.value)
      }
      // 为高度
      if (way.value === '2') {
        height = (canvas.value.height % clipHeight.value === 0)
          ? height
          : canvas.value.height % clipHeight.value
      }
    }

    newCanvas.width = canvas.value.width
    newCanvas.height = height
    
    let newCxt = newCanvas.getContext('2d')
    // 返回一个ImageData对象，用来描述canvas区域隐含的像素数据
    let dataImg = cxt.value.getImageData(0, sy, newCanvas.width, height)
    // 然后通过 putImageData 将图像数据放回画布
    newCxt.putImageData(dataImg, 0, 0, 0, 0, newCanvas.width, height)

    resultCanvasDocFragment.appendChild(newCanvas)
    resultImgDocFragment.appendChild(new Image())
  }

  resultCanvasBox.value.appendChild(resultCanvasDocFragment)
  resultImgBox.value.appendChild(resultImgDocFragment)

  canvasToBlob()
}

function downloadFile ({ data, name, type = 'application/jpeg', suffix = 'jpeg' } = {}) {
  const blob = new Blob([data], { type })
  const fileName = `${name}.${suffix}`
  if ('download' in document.createElement('a')) { // 非IE下载
    const elink = document.createElement('a')
    elink.download = fileName
    elink.style.display = 'none'
    elink.href = URL.createObjectURL(blob)
    document.body.appendChild(elink)
    elink.click()
    URL.revokeObjectURL(elink.href) // 释放URL 对象
    document.body.removeChild(elink)
  } else { // IE10+下载
    navigator.msSaveBlob(blob, fileName)
  }
}

function download () {
  imgFileArr.value.forEach((item, index) => {
    downloadFile({
      data: item,
      name: '0' + index + 1,
    })
  })
}

onMounted(() => {
  canvas.value = document.getElementById('canvas-original')
  cxt.value = canvas.value.getContext('2d')

  resultCanvasBox.value = document.querySelector('.canvas-box')
  resultImgBox.value = document.querySelector('.img-box')

  picture.value.src = file01
})
</script>

<template>
  <main class="main image-cropper">
    <img src="" class="source-image" />
    <div class="cropper-layout">
      <a-card class="cropper-card" title="裁剪设置" :bordered="false">
        <div class="setting-item">
          <input
            class="cropper-input cropper-file"
            @change="fileChange($event)"
            type="file"
            multiple="multiple" />
        </div>

        <div class="setting-item">
          <label class="setting-label">哪种方式：</label>
          <span class="cropper-select-wrap">
            <select v-model="way" class="cropper-select">
              <option value="1">以份数</option>
              <option value="2">以高度</option>
            </select>
          </span>
        </div>

        <div v-if="way === '1'" class="setting-item">
          <label class="setting-label">以份数：</label>
          <input v-model.number="count" type="text" class="cropper-input cropper-input--number" />
        </div>

        <div v-if="way === '2'" class="setting-item">
          <label class="setting-label">以高度：</label>
          <input v-model.number="clipHeight" type="text" class="cropper-input cropper-input--number" />
          <span>{{  }}</span>
        </div>

        <div class="setting-item">
          <label class="setting-label">图片质量0~1：</label>
          <input v-model.trim="quality" type="text" class="cropper-input cropper-input--number" />
          <!-- 当请求图片格式为image/jpeg或者image/webp时用来指定图片展示质量 -->
        </div>

        <div class="setting-item">
          <label class="setting-label">图片格式：</label>
          <span class="cropper-select-wrap">
            <select v-model="imgType" class="cropper-select cropper-select--format">
              <option value="image/jpeg">image/jpeg</option>
              <!-- <option value="image/jpeg">image/webp</option> -->
              <option value="image/png">image/png</option>
            </select>
          </span>
          <a-typography-text type="secondary" class="setting-hint">--格式为png质量无效</a-typography-text>
        </div>

        <div class="cropper-actions">
          <a-button type="primary" @click="onClip">开始裁剪</a-button>
          <a-button @click="download">下载</a-button>
        </div>
      </a-card>

      <div class="cropper-preview">
        <a-card class="cropper-card" title="原图预览" :bordered="false">
          <div class="dimension-info">
            <span>height: {{ canvas ? canvas.height : 0 }}</span>
            <span>-</span>
            <span>width: {{ canvas ? canvas.width : 0 }}</span>
          </div>
          <div class="canvas-wrapper">
            <canvas id="canvas-original"></canvas>
          </div>
        </a-card>

        <a-card class="cropper-card" title="裁剪结果" :bordered="false">
          <div class="img-box"></div>
          <a-divider />
          <div class="canvas-box"></div>
        </a-card>
      </div>
    </div>
  </main>
</template>

<style scoped lang="less">
@import (reference) 'ant-design-vue/es/style/themes/default.less';

.image-cropper {
  box-sizing: border-box;
  min-height: 100%;
  padding: @padding-lg;
  color: var(--component-text, @text-color);
  font-size: @font-size-base;
  line-height: @line-height-base;
  background-color: var(--app-bg, @layout-body-background);

  .source-image {
    display: none;
  }
}

.cropper-layout {
  display: grid;
  grid-template-columns: minmax(300px, 400px) minmax(0, 1fr);
  gap: @margin-lg;
  align-items: start;
}

.cropper-card {
  min-width: 0;
}

.cropper-preview {
  display: flex;
  flex-direction: column;
  gap: @margin-lg;
  min-width: 0;
}

.setting-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: @margin-xs @margin-sm;

  & + & {
    margin-top: @margin-md;
  }
}

.setting-label {
  flex: 0 0 auto;
  width: 130px;
  text-align: right;
}

.cropper-input,
.cropper-select {
  box-sizing: border-box;
  height: @input-height-base;
  padding: 0 11px;
  border: 1px solid var(--component-border, @border-color-base);
  border-radius: @border-radius-base;
  background-color: var(--component-bg, @component-background);
  color: var(--component-text, @text-color);
  font-family: inherit;
  font-size: @font-size-base;
  line-height: @line-height-base;
  transition: border-color 0.3s, box-shadow 0.3s;

  &:hover {
    border-color: @primary-color-hover;
  }

  &:focus {
    border-color: @primary-color;
    box-shadow: 0 0 0 2px @primary-color-outline;
    outline: 0;
  }
}

.cropper-input--number {
  width: 120px;
  max-width: 100%;
  min-width: 0;
}

.cropper-file {
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;
  padding: 4px 8px;
  cursor: pointer;

  &::file-selector-button {
    height: 22px;
    margin-right: @margin-xs;
    padding: 0 @margin-sm;
    border: 0;
    border-radius: @border-radius-base;
    background-color: @primary-color;
    color: @text-color-inverse;
    font-family: inherit;
    font-size: @font-size-base;
    line-height: 22px;
    cursor: pointer;
    transition: background-color 0.3s;
  }

  &:hover::file-selector-button {
    background-color: @primary-color-hover;
  }

  &:active::file-selector-button {
    background-color: @primary-color-active;
  }
}

.cropper-select-wrap {
  position: relative;
  display: inline-flex;
  max-width: 100%;
  min-width: 0;

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    right: 11px;
    width: 6px;
    height: 6px;
    border-right: 1.5px solid var(--component-text-secondary, @text-color-secondary);
    border-bottom: 1.5px solid var(--component-text-secondary, @text-color-secondary);
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }

  &:hover::after,
  &:focus-within::after {
    border-color: @primary-color;
  }
}

.cropper-select {
  appearance: none;
  max-width: 100%;
  min-width: 0;
  padding-right: 28px;
  cursor: pointer;
}

.cropper-select--format {
  min-width: 160px;
}

.cropper-actions {
  display: flex;
  flex-wrap: wrap;
  gap: @margin-xs;
  margin-top: @margin-lg;
}

.dimension-info {
  display: flex;
  gap: @margin-xs;
  margin-bottom: @margin-sm;
  color: var(--component-text-secondary, @text-color-secondary);
}

.canvas-wrapper,
.img-box,
.canvas-box {
  min-width: 0;
  overflow: auto;
}

#canvas-original {
  display: block;
  max-width: 100%;
  height: auto;
  border-radius: @border-radius-base;
}

.img-box,
.canvas-box {
  display: flex;
  flex-wrap: wrap;
  gap: @margin-xs;
  min-height: 60px;

  :deep(img),
  :deep(canvas) {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: @border-radius-base;
    box-shadow: 0 0 3px fade(@black, 20%);
  }
}

@media (max-width: @screen-md-max) {
  .cropper-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: @screen-xs-max) {
  .image-cropper {
    padding: @padding-md;
  }

  .cropper-card :deep(.ant-card-body) {
    padding: @padding-md;
  }

  .setting-item {
    align-items: flex-start;
  }

  .setting-label {
    flex-basis: 100%;
    width: auto;
    text-align: left;
  }

  .cropper-select--format {
    min-width: 0;
  }
}
</style>

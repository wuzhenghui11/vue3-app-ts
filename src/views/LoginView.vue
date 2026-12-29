<script setup lang="ts">
  import { useRouter } from 'vue-router'
  // import type { HistoryState, NavigationFailure } from 'vue-router'
  import type { FormInstance } from 'ant-design-vue';
  import type { Rule } from 'ant-design-vue/es/form';
  import { useCounterStore } from '../stores/counter'
  import { useUserInfoStore } from '../stores/userInfo'
  import { storeToRefs } from 'pinia'
  import Cookies from 'js-cookie'
  import { ref, reactive, onMounted, isRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  const router = useRouter()
  const counterStore = useCounterStore()
  const userInfoStore = useUserInfoStore()
  const { token } = storeToRefs(userInfoStore)

  const { t, locale } = useI18n()

  console.log(router, history)

  function onChangeLanguageClick () {
    locale.value = locale.value === 'en' ? 'zh' : 'en'
    userInfoStore.$patch((state) => {
      state.language = locale.value
    })
  }
  
  const formRef = ref<FormInstance>()
  const formState = reactive({
    username: '',
    password: '',
    remember: Boolean(Cookies.get('username'))
  })
  const formRules = reactive({
    username: [{ required: true, pattern: /^test$/, message: '请输入用户名!', trigger: 'blur' }],
    password: [{ required: true, validator: passwordValidator, trigger: 'blur' }]
  })
  async function passwordValidator (rule: Rule, value: any) {
    if (value === '') {
      return Promise.reject('请输入密码！');
    } else if (value !== 'test123') {
      return Promise.reject('请输入正确的密码！');
    } else {
      return Promise.resolve()
    }
  }
  function resetForm () {
    if (formRef.value) {
      formRef.value.resetFields()
    }
  }
  function handleFinishFailed (obj: any) {
    console.log('表单验证失败')
  }
  function handleValidate (...args: any) {
    // 表单验证触发
    // console.log(args)
  }
  function onFinish (value: any) {
    if (value.remember) {
      Cookies.set('username', value.username)
      Cookies.set('password', value.password, 7)
    } else {
      Cookies.remove('username')
      Cookies.remove('password')
    }
    Cookies.set('token', '111')
    // 一次更新多个
    userInfoStore.$patch((state) => {
      state.token = '111'
    })
    router.push({ path: '/' })
  }
  // 在 patch 后只触发一次
  userInfoStore.$subscribe((mutation, state) => {
    console.log(mutation, state)
  })
  onMounted(() => {
    console.log(isRef(token)) // false
    console.log('userInfoStore:', userInfoStore)
    counterStore.$patch({
      count: counterStore.count + 2
    })
    // console.log(counterStore.count) // 2

    if (Cookies.get('username')) {
      formState.username = Cookies.get('username')
      formState.password = Cookies.get('password')
    }
  })
</script>

<template>
  <div class="lg-bg">
    <section class="login-box">
      <div class="login-content">
        <a-form
          ref="formRef"
          :model="formState"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 16 }"
          :noStyle="true"
          name="basic"
          autocomplete="off"
          :rules="formRules"
          @finish="onFinish"
          @validate="handleValidate"
          @onFinishFailed="handleFinishFailed">
          <a-form-item
            :label="t('login.username')"
            name="username">
            <a-input v-color:test.aa="'red'" placeholder="请输入用户名" v-model:value="formState.username" />
          </a-form-item>

          <a-form-item
            :label="t('login.password')"
            name="password">
            <a-input-password placeholder="请输入密码" v-model:value="formState.password" />
          </a-form-item>

          <a-form-item name="remember" :wrapper-col="{ offset: 6, span: 18 }">
            <a-row>
              <a-col :span="12" style="display: flex; align-items: center;">
                <a-checkbox v-model:checked="formState.remember">{{ t('login.remenberMe') }}</a-checkbox>
              </a-col>
              <a-col :span="12" style="text-align: right;">
                <a-button style="min-width: 80px;" @click="onChangeLanguageClick" type="link">
                  {{ locale === 'en' ? '中文' : 'English' }}
                </a-button>
              </a-col>
            </a-row>
          </a-form-item>

          <a-form-item :wrapper-col="{ span: 24 }" style="margin-bottom: 0; text-align: center;">
            <a-space :size="20">
              <a-button @click="resetForm">{{ t('common.reset') }}</a-button>
              <a-button type="primary" html-type="submit">{{ t('login.login') }}</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
    </section>
  </div>
</template>

<style scoped lang="less">
.lg-bg {
  --login-primary: #0a7f5f;
  --login-primary-dark: #07654c;
  --login-primary-soft: #e8f7f1;
  --login-ink: #102b24;
  --login-text: #344c45;
  --login-border: #d7e3de;
  --login-border-hover: #9ecbb9;
  --login-muted: #8fa29b;
  --login-surface: #ffffff;
  --login-surface-soft: #f7fbf9;
  --login-error: #b42318;
  --login-error-bg: #fffafa;
  --login-checkbox-border: #bfd3cb;

  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  height: 100%;
  background-color: #06382f;
  background-image:
    radial-gradient(circle at 15% 18%, rgba(14, 222, 153, 0.2), transparent 42%),
    radial-gradient(circle at 85% 82%, rgba(86, 179, 255, 0.14), transparent 44%),
    linear-gradient(140deg, #04241f 0%, #083d33 50%, #0a5543 100%);
  background-attachment: fixed;
}

/* 夜间主题下的登录卡片配色 */
html[data-theme='dark'] .lg-bg {
  --login-primary: #0ede99;
  --login-primary-dark: #0abf85;
  --login-primary-soft: rgba(14, 222, 153, 0.15);
  --login-ink: rgba(255, 255, 255, 0.88);
  --login-text: rgba(255, 255, 255, 0.65);
  --login-border: #3a4a44;
  --login-border-hover: #0ede99;
  --login-muted: #7a8f88;
  --login-surface: #1f2622;
  --login-surface-soft: #242e29;
  --login-error: #ff7875;
  --login-error-bg: rgba(217, 45, 32, 0.12);
  --login-checkbox-border: #3a4a44;
}

/* 护眼主题（米黄）下的登录卡片配色 */
html[data-theme='eye'] .lg-bg {
  --login-ink: #4a3f2a;
  --login-text: #6b5f47;
  --login-border: #ddd0ae;
  --login-border-hover: #0a7f5f;
  --login-muted: #a08f6f;
  --login-surface: #fdf8ec;
  --login-surface-soft: #f2ead2;
  --login-error-bg: #f8ece2;
  --login-checkbox-border: #c9b988;
}

/* 护眼绿主题下的登录卡片配色 */
html[data-theme='eyeGreen'] .lg-bg {
  --login-ink: #2f4a35;
  --login-text: #47604e;
  --login-border: #93c69b;
  --login-border-hover: #0a7f5f;
  --login-muted: #6f8f77;
  --login-surface: #d5f0d9;
  --login-surface-soft: #c3e6c9;
  --login-error-bg: #f3e3e0;
  --login-checkbox-border: #8dbb96;
}

.login-box {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(420px, calc(100vw - 32px));
  min-width: 0;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 22px;
  background: var(--login-surface);
  box-shadow:
    0 30px 70px rgba(2, 20, 16, 0.42),
    0 2px 8px rgba(2, 20, 16, 0.16);
  color: var(--login-text);

  &::before {
    content: '';
    display: block;
    width: 100%;
    height: 6px;
    background: linear-gradient(90deg, #0ede99 0%, #0a7f5f 55%, #0a5f4c 100%);
  }
}

.login-content {
  padding: 34px 34px 32px;

  :deep(.ant-form-item) {
    margin-bottom: 18px;
  }

  :deep(.ant-form-item > .ant-col) {
    flex: 0 0 100%;
    max-width: 100%;
    margin-left: 0;
  }

  :deep(.ant-form-item-label) {
    padding: 0 0 6px;
    text-align: left;
    line-height: 1.4;
  }

  :deep(.ant-form-item-label > label) {
    height: auto;
    color: var(--login-ink);
    font-size: 13px;
    font-weight: 600;

    &::after {
      display: none;
    }
  }

  :deep(.ant-input) {
    height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--login-border);
    border-radius: 10px;
    background: var(--login-surface-soft);
    color: var(--login-ink) !important;
    font-size: 15px;
    line-height: 1.5;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      background-color 0.2s ease;

    &::placeholder {
      color: var(--login-muted);
    }

    &:hover {
      border-color: var(--login-border-hover);
    }

    &:focus,
    &-focused {
      border-color: var(--login-primary);
      background: var(--login-surface);
      box-shadow: 0 0 0 3px rgba(10, 127, 95, 0.14);
      outline: none;
    }
  }

  :deep(.ant-input-affix-wrapper) {
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--login-border);
    border-radius: 10px;
    background: var(--login-surface-soft);
    box-shadow: none;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      background-color 0.2s ease;

    &:hover {
      border-color: var(--login-border-hover);
    }

    &-focused,
    &:focus-within {
      border-color: var(--login-primary);
      background: var(--login-surface);
      box-shadow: 0 0 0 3px rgba(10, 127, 95, 0.14);
    }
  }

  :deep(.ant-input-affix-wrapper > input.ant-input) {
    height: auto;
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    color: var(--login-ink) !important;
    font-size: 15px;
    line-height: 1.5;

    &:hover,
    &:focus,
    &-focused {
      border: none;
      background: transparent;
      box-shadow: none;
    }
  }

  :deep(.ant-input-password-icon) {
    margin: -6px;
    padding: 6px;
    color: var(--login-muted);
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: var(--login-primary);
    }
  }

  :deep(.ant-form-item-has-error .ant-input),
  :deep(.ant-form-item-has-error .ant-input-affix-wrapper) {
    border-color: #d92d20;
    background: var(--login-error-bg);
  }

  :deep(.ant-form-item-has-error .ant-input:focus),
  :deep(.ant-form-item-has-error .ant-input-affix-wrapper-focused),
  :deep(.ant-form-item-has-error .ant-input-affix-wrapper:focus-within) {
    border-color: #d92d20;
    box-shadow: 0 0 0 3px rgba(217, 45, 32, 0.12);
  }

  :deep(.ant-form-item-explain-error) {
    margin-top: 4px;
    color: var(--login-error);
    font-size: 13px;
    line-height: 1.5;
  }

  :deep(.ant-checkbox-wrapper) {
    color: var(--login-text);
    font-size: 13px;
    line-height: 1.5;
    user-select: none;
  }

  :deep(.ant-checkbox-inner) {
    width: 18px;
    height: 18px;
    border-color: var(--login-checkbox-border);
    border-radius: 5px;
  }

  :deep(.ant-checkbox-checked .ant-checkbox-inner) {
    border-color: var(--login-primary);
    background-color: var(--login-primary);
  }

  :deep(.ant-checkbox-wrapper:hover .ant-checkbox-inner),
  :deep(.ant-checkbox:hover .ant-checkbox-inner) {
    border-color: var(--login-primary);
  }

  :deep(.ant-checkbox-checked::after) {
    border-color: var(--login-primary);
  }

  :deep(.ant-checkbox-input:focus + .ant-checkbox-inner) {
    border-color: var(--login-primary);
  }

  :deep(.ant-btn) {
    height: 44px;
    padding: 0 20px;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 600;
    transition:
      background 0.2s ease,
      border-color 0.2s ease,
      color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.12s ease;
  }

  :deep(.ant-btn-primary) {
    border: none;
    color: #ffffff;
    background: linear-gradient(135deg, #0b8a66 0%, #087358 100%);
    box-shadow: 0 10px 22px rgba(10, 127, 95, 0.24);

    &:hover,
    &:focus {
      color: #ffffff;
      background: linear-gradient(135deg, #0a7d5d 0%, #07654d 100%);
      box-shadow: 0 12px 26px rgba(10, 127, 95, 0.28);
    }

    &:active {
      background: linear-gradient(135deg, #086d52 0%, #055642 100%);
      box-shadow: 0 5px 12px rgba(10, 127, 95, 0.22);
    }
  }

  :deep(.ant-btn:not(.ant-btn-primary):not(.ant-btn-link)) {
    border-color: var(--login-border);
    color: var(--login-ink);
    background: var(--login-surface);

    &:hover,
    &:focus {
      border-color: var(--login-primary);
      color: var(--login-primary);
      background: var(--login-primary-soft);
    }
  }

  :deep(.ant-btn-link) {
    height: 36px;
    padding: 0 10px;
    border: none;
    color: var(--login-primary);
    background: transparent;
    font-size: 13px;
    font-weight: 600;
    box-shadow: none;

    &:hover,
    &:focus {
      color: var(--login-primary-dark);
      background: transparent;
    }
  }

  :deep(.ant-btn:focus-visible) {
    outline: 3px solid rgba(10, 127, 95, 0.3);
    outline-offset: 2px;
  }

  :deep(.ant-space) {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .login-box {
    width: calc(100vw - 24px);
    border-radius: 18px;
  }

  .login-content {
    padding: 26px 20px 24px;

    :deep(.ant-form-item) {
      margin-bottom: 16px;
    }

    :deep(.ant-btn:not(.ant-btn-link)) {
      min-width: 96px;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-content :deep(*) {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
</style>

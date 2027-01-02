<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { message, Modal } from 'ant-design-vue'
  import type { FormInstance } from 'ant-design-vue'
  import { getUserList, createUser, updateUser, deleteUser } from '@/api'

  type ModalMode = 'create' | 'edit' | 'view'

  const EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  // ============ 查询与列表 ============
  // 查询条件：全部为空时查询全部用户
  const queryParams = reactive({
    name: '',
    city: '',
    age: '',
    phone: '',
    email: '',
  })

  const tableData = ref<any[]>([])
  const loading = ref(false)

  // 排序状态：sortField 为空表示不排序
  const sortField = ref('')
  const sortOrder = ref<'ascend' | 'descend' | ''>('')

  const PAGE_SIZE = 10
  const PAGE_SIZE_OPTIONS = ['5', '10', '20']
  const pagination = reactive({
    current: 1,
    pageSize: PAGE_SIZE,
    total: 0,
    // 每页条数可切换 5 / 10 / 20，默认 10
    showSizeChanger: true,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    showTotal: (total: number) => `共 ${total} 条`,
  })

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 90, ellipsis: true },
    { title: '姓名', dataIndex: 'name', width: 120, ellipsis: true },
    { title: '城市', dataIndex: 'city', width: 100, ellipsis: true },
    { title: '年龄', dataIndex: 'age', width: 80, sorter: true },
    { title: '电话', dataIndex: 'phone', width: 150, ellipsis: true },
    { title: '邮箱', dataIndex: 'email', width: 220, sorter: true, ellipsis: true },
    // 操作列固定在最右侧：横向滚动时保持可见，不随内容移动
    { title: '操作', key: 'action', width: 180, fixed: 'right' },
  ]

  // 列宽之和（含行选择列），窄屏时出现横向滚动，宽屏自然铺满
  const TABLE_SCROLL_X = 1000

  // 只保留用户填写的条件，空条件不传给接口
  function buildParams () {
    const params: Record<string, string | number> = {
      page: pagination.current,
      pageSize: pagination.pageSize,
    }
    Object.entries(queryParams).forEach(([key, value]) => {
      const trimmed = String(value).trim()
      if (trimmed !== '') params[key] = trimmed
    })
    // 排序参数与筛选一并提交
    if (sortField.value && sortOrder.value) {
      params.sortField = sortField.value
      params.sortOrder = sortOrder.value
    }
    return params
  }

  // 兼容常见返回结构：{ data: { list, total } } / { list, total } / { rows } / 纯数组
  function parseResponse (res: any) {
    const payload = res?.data ?? {}
    const body = payload && typeof payload === 'object' && !Array.isArray(payload)
      ? (payload.data ?? payload)
      : payload
    const list = Array.isArray(body)
      ? body
      : (body?.list ?? body?.rows ?? body?.records ?? [])
    const total = Array.isArray(body)
      ? body.length
      : Number(body?.total ?? body?.count ?? list.length)
    return { list, total: Number.isFinite(total) ? total : 0 }
  }

  // 业务是否成功：约定 code 为 200/201（创建）视为成功
  function isOk (res: any) {
    const code = res?.data?.code
    return code === 200 || code === 201 || code === '200' || code === '201'
  }

  // 从失败响应中提取可读信息：优先 message，附带 errors 明细
  function extractErrorMessage (res: any) {
    const payload = res?.data ?? {}
    const errors = Array.isArray(payload.errors) && payload.errors.length > 0
      ? `：${payload.errors.join('；')}`
      : ''
    return `${payload.message || '操作失败，请重试'}${errors}`
  }

  // 请求序号：旧请求的响应不再覆盖新请求的结果
  let latestRequestId = 0

  async function fetchUsers () {
    loading.value = true
    const requestId = ++latestRequestId
    try {
      const res: any = await getUserList(buildParams())
      if (requestId !== latestRequestId) return
      const { list, total } = parseResponse(res)
      tableData.value = list
      pagination.total = total
    } catch (e) {
      // http 拦截器已提示错误，这里保留旧数据
    } finally {
      if (requestId === latestRequestId) loading.value = false
    }
  }

  function handleSearch () {
    pagination.current = 1
    // 查询条件变化后数据集合改变，旧选中项失去意义，重置避免误删
    selectedRowKeys.value = []
    fetchUsers()
  }

  function handleReset () {
    queryParams.name = ''
    queryParams.city = ''
    queryParams.age = ''
    queryParams.phone = ''
    queryParams.email = ''
    handleSearch()
  }

  // 翻页、切换每页条数与排序统一由表格 change 事件处理
  function handlePageChange (pag: any, _filters: any, sorter: any) {
    // 切换每页条数后回到第 1 页，避免停留在超出范围的页码
    if (pag.pageSize !== pagination.pageSize) {
      pagination.pageSize = pag.pageSize
      pagination.current = 1
    } else {
      pagination.current = pag.current
    }
    // sorter 为空对象表示取消排序
    if (sorter && sorter.field && sorter.order) {
      sortField.value = sorter.field
      sortOrder.value = sorter.order
    } else {
      sortField.value = ''
      sortOrder.value = ''
    }
    fetchUsers()
  }

  // 删除后若当前页已被删空，回退一页再刷新
  async function refreshAfterDelete (removedCount: number) {
    const remaining = pagination.total - removedCount
    const maxPage = Math.max(1, Math.ceil(remaining / pagination.pageSize))
    if (pagination.current > maxPage) pagination.current = maxPage
    await fetchUsers()
  }

  // ============ 批量选择与删除 ============
  const selectedRowKeys = ref<Array<string | number>>([])

  const rowSelection = computed(() => ({
    selectedRowKeys: selectedRowKeys.value,
    // 翻页后保留选中状态，全选列的半选状态由 antd 自动计算
    preserveSelectedRowKeys: true,
    onChange: (keys: Array<string | number>) => {
      selectedRowKeys.value = keys
    },
  }))

  // 选中行添加高亮类名（样式在 theme-overrides.css 中按主题定义）
  function rowClassName (record: any) {
    return selectedRowKeys.value.includes(record.id) ? 'user-row-selected' : ''
  }

  function removeSelectedKeys (ids: Array<string | number>) {
    selectedRowKeys.value = selectedRowKeys.value.filter(key => !ids.includes(key))
  }

  async function requestDelete (ids: Array<string | number>, successTip: string) {
    const res: any = await deleteUser({ ids })
    if (isOk(res)) {
      message.success(successTip)
      removeSelectedKeys(ids)
      await refreshAfterDelete(ids.length)
    } else {
      message.error(extractErrorMessage(res))
    }
  }

  // 单个删除：Popconfirm 确认后触发
  function handleDelete (record: any) {
    requestDelete([record.id], '删除成功')
  }

  // 批量删除：Modal 二次确认
  function handleBatchDelete () {
    if (selectedRowKeys.value.length === 0) return
    Modal.confirm({
      title: '批量删除用户',
      content: `确定删除选中的 ${selectedRowKeys.value.length} 个用户吗？删除后不可恢复。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => requestDelete([...selectedRowKeys.value], '批量删除成功'),
    })
  }

  // ============ 创建 / 编辑 / 查看弹窗 ============
  const modalVisible = ref(false)
  const modalMode = ref<ModalMode>('create')
  const saving = ref(false)
  const formRef = ref<FormInstance>()
  // 编辑时记录当前行 id
  const editingId = ref<string | number | null>(null)

  const formState = reactive({
    name: '',
    city: '',
    age: '',
    phone: '',
    email: '',
  })

  const isView = computed(() => modalMode.value === 'view')
  const modalTitle = computed(() => {
    if (modalMode.value === 'create') return '创建用户'
    if (modalMode.value === 'edit') return '编辑用户'
    return '查看用户'
  })

  const rules = {
    name: [{ required: true, message: '请输入名字', trigger: 'blur' }],
    age: [
      { required: true, message: '请输入年龄', trigger: 'blur' },
      { pattern: /^\d{1,3}$/, message: '请输入正确的年龄', trigger: 'blur' },
    ],
    phone: [{ pattern: /^[\d\-+\s]{5,20}$/, message: '请输入正确的电话', trigger: 'blur' }],
    // email 选填：仅在填写时校验格式，留空不报错
    email: [{ pattern: EMAIL_REG, message: '邮箱格式不正确', trigger: 'blur' }],
  }

  function fillForm (record: any) {
    formState.name = record?.name ?? ''
    formState.city = record?.city ?? ''
    formState.age = record?.age === null || record?.age === undefined ? '' : String(record.age)
    formState.phone = record?.phone ?? ''
    formState.email = record?.email ?? ''
  }

  function openModal (mode: ModalMode, record?: any) {
    modalMode.value = mode
    formRef.value?.resetFields()
    editingId.value = mode === 'edit' ? (record?.id ?? null) : null
    fillForm(record ?? {})
    modalVisible.value = true
  }

  function handleCreate () {
    openModal('create')
  }

  function handleEdit (record: any) {
    openModal('edit', record)
  }

  function handleView (record: any) {
    openModal('view', record)
  }

  function closeModal () {
    if (saving.value) return
    modalVisible.value = false
  }

  async function handleModalSubmit () {
    if (isView.value) return
    try {
      await formRef.value?.validate()
    } catch (e) {
      return
    }
    saving.value = true
    try {
      const params: Record<string, string | number> = {}
      Object.entries(formState).forEach(([key, value]) => {
        const trimmed = String(value).trim()
        if (trimmed !== '') params[key] = trimmed
      })
      // 编辑时邮箱留空表示清空：显式传空串，由后端 $unset 移除该字段
      if (modalMode.value === 'edit' && String(formState.email).trim() === '') {
        params.email = ''
      }
      const res: any = modalMode.value === 'create'
        ? await createUser(params)
        : await updateUser({ ...params, id: editingId.value })
      if (isOk(res)) {
        message.success(modalMode.value === 'create' ? '创建成功' : '更新成功')
        modalVisible.value = false
        fetchUsers()
      } else {
        message.error(extractErrorMessage(res))
      }
    } catch (e) {
      // http 拦截器已提示错误
    } finally {
      saving.value = false
    }
  }

  onMounted(fetchUsers)
</script>

<template>
  <div class="user-list-page">
    <a-form
      class="query-bar"
      layout="inline"
      @submit.prevent>
      <a-form-item label="名字">
        <a-input
          v-model:value="queryParams.name"
          placeholder="请输入名字"
          allow-clear
          @keyup.enter="handleSearch" />
      </a-form-item>
      <a-form-item label="城市">
        <a-input
          v-model:value="queryParams.city"
          placeholder="请输入城市"
          allow-clear
          @keyup.enter="handleSearch" />
      </a-form-item>
      <a-form-item label="年龄">
        <a-input
          v-model:value="queryParams.age"
          placeholder="请输入年龄"
          allow-clear
          @keyup.enter="handleSearch" />
      </a-form-item>
      <a-form-item label="电话">
        <a-input
          v-model:value="queryParams.phone"
          placeholder="请输入电话"
          allow-clear
          @keyup.enter="handleSearch" />
      </a-form-item>
      <a-form-item label="邮箱">
        <a-input
          v-model:value="queryParams.email"
          placeholder="请输入邮箱"
          allow-clear
          @keyup.enter="handleSearch" />
      </a-form-item>
      <a-form-item>
        <a-space>
          <a-button type="primary" @click="handleSearch">查询</a-button>
          <a-button @click="handleReset">重置</a-button>
        </a-space>
      </a-form-item>
    </a-form>

    <div class="table-toolbar">
      <a-space>
        <a-button type="primary" @click="handleCreate">创建用户</a-button>
        <a-button
          class="batch-delete-btn"
          :disabled="selectedRowKeys.length === 0"
          @click="handleBatchDelete">
          批量删除{{ selectedRowKeys.length ? `（${selectedRowKeys.length}）` : '' }}
        </a-button>
      </a-space>
    </div>

    <a-table
      :columns="columns"
      :data-source="tableData"
      :loading="loading"
      :pagination="pagination"
      :row-selection="rowSelection"
      :row-class-name="rowClassName"
      :scroll="{ x: TABLE_SCROLL_X }"
      row-key="id"
      @change="handlePageChange">
      <template #bodyCell="{ column, record, text }">
        <template v-if="column.key === 'action'">
          <a-space>
            <a-button type="link" size="small" @click="handleView(record)">查看</a-button>
            <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
            <a-popconfirm
              title="确定删除该用户吗？"
              ok-text="删除"
              cancel-text="取消"
              @confirm="handleDelete(record)">
              <a-button type="link" size="small" danger>删除</a-button>
            </a-popconfirm>
          </a-space>
        </template>
        <template v-else-if="text === '' || text === null || text === undefined">-</template>
        <template v-else>
          <span class="cell-ellipsis" :title="String(text)">{{ text }}</span>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      :mask-closible="false"
      :keyboard="!saving"
      :width="480"
      @cancel="closeModal">
      <a-form
        ref="formRef"
        :model="formState"
        :rules="rules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }">
        <a-form-item label="名字" name="name">
          <a-input
            v-model:value="formState.name"
            :disabled="isView"
            placeholder="请输入名字" />
        </a-form-item>
        <a-form-item label="城市" name="city">
          <a-input
            v-model:value="formState.city"
            :disabled="isView"
            placeholder="请输入城市" />
        </a-form-item>
        <a-form-item label="年龄" name="age">
          <a-input
            v-model:value="formState.age"
            :disabled="isView"
            placeholder="请输入年龄" />
        </a-form-item>
        <a-form-item label="电话" name="phone">
          <a-input
            v-model:value="formState.phone"
            :disabled="isView"
            placeholder="请输入电话" />
        </a-form-item>
        <a-form-item label="邮箱" name="email">
          <a-input
            v-model:value="formState.email"
            :disabled="isView"
            placeholder="请输入邮箱（选填）" />
        </a-form-item>
      </a-form>
      <template #footer>
        <a-space>
          <a-button :disabled="saving" @click="closeModal">
            {{ isView ? '关闭' : '取消' }}
          </a-button>
          <a-button
            v-if="!isView"
            type="primary"
            :loading="saving"
            @click="handleModalSubmit">
            保存
          </a-button>
        </a-space>
      </template>
    </a-modal>
  </div>
</template>

<style scoped lang="less">
  .user-list-page {
    padding: 16px;
  }
  .query-bar {
    margin-bottom: 8px;
    :deep(.ant-form-item) {
      margin-bottom: 8px;
      margin-right: 16px;
    }
    :deep(.ant-input) {
      width: 180px;
    }
  }
  .table-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
    flex-wrap: wrap;
    gap: 8px;
  }

  // 批量删除按钮：可点击时为实心红；禁用态保留红色系但明显弱化（浅红底 + 淡红字）
  .batch-delete-btn.ant-btn {
    border-color: #ff4d4f;
    background-color: #ff4d4f;
    color: #fff;
    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
    &:hover,
    &:focus {
      border-color: #ff7875;
      background-color: #ff7875;
      color: #fff;
    }
    &:active {
      border-color: #d9363e;
      background-color: #d9363e;
      color: #fff;
    }
    &:focus-visible {
      outline: 2px solid rgba(255, 77, 79, 0.4);
      outline-offset: 2px;
    }
  }
  .batch-delete-btn.ant-btn[disabled],
  .batch-delete-btn.ant-btn[disabled]:hover,
  .batch-delete-btn.ant-btn[disabled]:focus,
  .batch-delete-btn.ant-btn[disabled]:active {
    border-color: rgba(255, 77, 79, 0.35);
    background-color: rgba(255, 77, 79, 0.12);
    color: rgba(255, 77, 79, 0.55);
    cursor: not-allowed;
    box-shadow: none;
    text-shadow: none;
  }

  // 超出列宽时省略号截断，完整内容通过 title 悬浮查看
  .cell-ellipsis {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  // 窄屏时表单与操作区允许换行，保证横向滚动只发生在表格内部
  @media (max-width: 576px) {
    .user-list-page {
      padding: 12px;
    }
    :deep(.ant-table-wrapper) {
      max-width: 100%;
    }
  }
</style>

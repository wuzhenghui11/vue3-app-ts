import fetch from '@/utils/http'

export const getData = (data: any) => {
  return fetch({ url: 'api/getData2', method: 'post', data })
}

// 用户列表：POST users/list
// 参数：{ page, pageSize, name, age, city, phone, email, sortField, sortOrder }
export const getUserList = (data: any) => {
  return fetch({ url: 'users/list', method: 'post', data })
}

// 创建用户：POST users/add（name、age 必填；email 选填，非空时全库唯一）
export const createUser = (data: any) => {
  return fetch({ url: 'users/add', method: 'post', data })
}

// 编辑用户：POST users/update（需携带 id，其余字段至少提供一个）
// email 传空字符串表示清空原邮箱
export const updateUser = (data: any) => {
  return fetch({ url: 'users/update', method: 'post', data })
}

// 删除用户：POST users/delete，传 { ids: [...] }，兼容服务端单个/批量删除
export const deleteUser = (data: { ids: Array<string | number> }) => {
  return fetch({ url: 'users/delete', method: 'post', data })
}

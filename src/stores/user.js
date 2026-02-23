import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 当前用户角色：'teacher' | 'student'
  const userRole = ref('teacher')

  // 切换用户角色
  const switchRole = (role) => {
    if (role === 'teacher' || role === 'student') {
      userRole.value = role
    }
  }

  // 获取当前路由前缀
  const getRolePrefix = () => {
    return userRole.value === 'teacher' ? '/teacher' : '/student'
  }

  // 获取角色显示名称
  const getRoleName = () => {
    return userRole.value === 'teacher' ? '教师端' : '学生端'
  }

  return {
    userRole,
    switchRole,
    getRolePrefix,
    getRoleName
  }
})

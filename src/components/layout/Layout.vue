<template>
  <el-container class="layout-container">
    <!-- 顶部页眉 -->
    <el-header class="layout-header">
      <div class="header-left">
        <div class="logo" @click="goToHome">
          <el-icon :size="28" color="#1A5EB2">
            <Reading />
          </el-icon>
          <span class="logo-text">智课教育平台</span>
        </div>
        <!-- 面包屑导航 -->
        <el-breadcrumb separator="/" class="breadcrumb-nav" v-if="showBreadcrumb">
          <el-breadcrumb-item :to="{ path: homePath }">
            <el-icon><HomeFilled /></el-icon>
            {{ homeTitle }}
          </el-breadcrumb-item>
          <el-breadcrumb-item v-if="currentPageTitle" :to="{ path: $route.path }">
            {{ currentPageTitle }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="header-right">
        <el-tag :type="userStore.userRole === 'teacher' ? 'primary' : 'success'" class="role-tag">
          {{ userStore.getRoleName() }}
        </el-tag>
        <el-button
          type="primary"
          :icon="userStore.userRole === 'teacher' ? 'UserFilled' : 'Reading'"
          @click="handleSwitchRole"
          class="switch-btn"
          size="small"
        >
          切换身份
        </el-button>
      </div>
    </el-header>

    <!-- 主内容区 -->
    <el-main class="layout-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Reading, HomeFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

/* eslint-disable vue/multi-word-component-names */

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 当前路由路径
const currentPath = computed(() => route.path)

// 是否显示面包屑
const showBreadcrumb = computed(() => {
  return currentPath.value !== homePath.value
})

// 主页路径
const homePath = computed(() => {
  return userStore.userRole === 'teacher' ? '/teacher/home' : '/student/courses'
})

// 主页标题
const homeTitle = computed(() => {
  return userStore.userRole === 'teacher' ? '我的智课' : '课程列表'
})

// 当前页面标题
const currentPageTitle = computed(() => {
  const path = currentPath.value

  // 教师端页面标题映射
  const teacherTitles = {
    '/teacher/workspace': '工作空间',
    '/teacher/knowledge': '知识结构',
    '/teacher/script': '脚本编辑',
    '/teacher/style': '智课形式',
    '/teacher/preview': '预览与提交',
    '/teacher/statistics': '统计看板'
  }

  // 学生端页面标题映射
  const studentTitles = {
    '/student/course': '课程学习',
    '/student/courses': '课程列表'
  }

  if (userStore.userRole === 'teacher') {
    return teacherTitles[path] || ''
  } else {
    return studentTitles[path] || ''
  }
})

// 返回主页
const goToHome = () => {
  router.push(homePath.value)
}

// 切换身份
const handleSwitchRole = () => {
  const newRole = userStore.userRole === 'teacher' ? 'student' : 'teacher'
  userStore.switchRole(newRole)

  // 跳转到对应主页
  const targetPath = newRole === 'teacher' ? '/teacher/home' : '/student/courses'
  router.push(targetPath)

  ElMessage.success(`已切换到${userStore.getRoleName()}`)
}
</script>

<style scoped>
.layout-container {
  width: 100%;
  height: 100vh;
  background-color: #F5F7FA;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #FFFFFF;
  border-bottom: 1px solid #E4E7ED;
  padding: 0 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  height: 60px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.logo:hover {
  transform: translateY(-2px);
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #1A5EB2;
  letter-spacing: 1px;
}

.breadcrumb-nav {
  font-size: 14px;
}

.breadcrumb-nav :deep(.el-breadcrumb__item) {
  display: flex;
  align-items: center;
}

.breadcrumb-nav :deep(.el-breadcrumb__inner) {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #606266;
  font-weight: 500;
}

.breadcrumb-nav :deep(.el-breadcrumb__inner:hover) {
  color: #1A5EB2;
}

.breadcrumb-nav :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #1A5EB2;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.role-tag {
  font-size: 14px;
  padding: 4px 12px;
  border-radius: 4px;
}

.switch-btn {
  background-color: #1A5EB2;
  border-color: #1A5EB2;
}

.switch-btn:hover {
  background-color: #145496;
  border-color: #145496;
}

.layout-main {
  padding: 24px;
  overflow-y: auto;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

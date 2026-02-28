<template>
  <div class="layout-container">
    <!-- 顶部页眉 -->
    <el-header class="layout-header">
      <div class="header-left">
        <div class="logo">
          <el-icon :size="28" color="#1A5EB2">
            <Reading />
          </el-icon>
          <span class="logo-text">智课教育平台</span>
        </div>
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
        >
          切换身份
        </el-button>
      </div>
    </el-header>

    <!-- 主体区域（左侧导航 + 主内容） -->
    <div class="layout-body">
      <!-- 教师端左侧导航栏 -->
      <aside v-if="userStore.userRole === 'teacher'" class="sidebar">
        <el-menu
          :default-active="currentMenu"
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="workspace">
            <el-icon><Briefcase /></el-icon>
            <span>工作台</span>
          </el-menu-item>
          <el-menu-item index="statistics">
            <el-icon><DataAnalysis /></el-icon>
            <span>学情统计</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <!-- 主内容区包装器（支持推挤式布局） -->
      <div class="main-wrapper" :class="{ 'with-ai-panel': aiPanelVisible }">
        <!-- 主内容区 -->
        <el-main class="layout-main">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </div>
    </div>

    <!-- 全局 AI 面板 -->
    <GlobalAIPanel
      ref="aiPanelRef"
      :context="aiContext"
      @open="handleAIPanelOpen"
      @close="handleAIPanelClose"
      @width-change="handleAIPanelWidthChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Reading, Briefcase, DataAnalysis } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import GlobalAIPanel from '@/components/GlobalAIPanel.vue'

/* eslint-disable vue/multi-word-component-names */

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// AI 面板相关
const aiPanelRef = ref(null)
const aiPanelVisible = ref(false)
const aiContext = ref('')
const aiPanelWidth = ref(0)

// 当前选中的菜单
const currentMenu = computed(() => {
  if (userStore.userRole !== 'teacher') return ''
  const path = route.path
  if (path.includes('/workspace')) return 'workspace'
  if (path.includes('/statistics')) return 'statistics'
  if (path.includes('/course/')) return 'workspace' // 智课编辑相关页面也属于工作台
  return 'workspace'
})

// 切换身份
const handleSwitchRole = () => {
  const newRole = userStore.userRole === 'teacher' ? 'student' : 'teacher'
  userStore.switchRole(newRole)

  // 跳转到对应主页
  const targetPath = newRole === 'teacher' ? '/teacher/workspace' : '/student/course'
  router.push(targetPath)

  ElMessage.success(`已切换到${userStore.getRoleName()}`)
}

// 菜单选择
const handleMenuSelect = (index) => {
  const pathMap = {
    workspace: '/teacher/workspace',
    statistics: '/teacher/statistics'
  }
  router.push(pathMap[index])
}

// AI 面板打开/关闭回调
function handleAIPanelOpen() {
  aiPanelVisible.value = true
}

function handleAIPanelClose() {
  aiPanelVisible.value = false
}

// AI 面板宽度变化
function handleAIPanelWidthChange(width) {
  aiPanelWidth.value = width
}

// 暴露 AI 面板引用供子组件使用
defineExpose({
  aiPanelRef
})
</script>

<style scoped>
.layout-container {
  width: 100%;
  height: 100vh;
  background-color: #F5F7FA;
  display: flex;
  flex-direction: column;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #FFFFFF;
  border-bottom: 1px solid #E4E7ED;
  padding: 0 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
  z-index: 100;
  height: 60px;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #1A5EB2;
  letter-spacing: 1px;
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

/* 主体区域 */
.layout-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 教师端左侧导航栏 */
.sidebar {
  width: 200px;
  background: #FFFFFF;
  border-right: 1px solid #E4E7ED;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

.sidebar-menu {
  border: none;
  padding: 16px 8px;
}

.sidebar-menu .el-menu-item {
  height: 48px;
  line-height: 48px;
  margin: 4px 0;
  border-radius: 8px;
}

.sidebar-menu .el-menu-item.is-active {
  background-color: #E8F4FF;
  color: #1A5EB2;
}

.sidebar-menu .el-menu-item:hover {
  background-color: #F0F7FF;
}

/* 主内容区包装器 - 支持推挤式布局 */
.main-wrapper {
  flex: 1;
  display: flex;
  overflow: hidden;
  transition: margin-right 0.3s ease;
}

.main-wrapper.with-ai-panel {
  margin-right: v-bind('aiPanelWidth + "px"');
}

.layout-main {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  min-width: 0;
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

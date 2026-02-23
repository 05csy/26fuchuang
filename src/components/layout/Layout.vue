<template>
  <el-container class="layout-container">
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
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Reading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

/* eslint-disable vue/multi-word-component-names */

const router = useRouter()
const userStore = useUserStore()

// 切换身份
const handleSwitchRole = () => {
  const newRole = userStore.userRole === 'teacher' ? 'student' : 'teacher'
  userStore.switchRole(newRole)

  // 跳转到对应主页
  const targetPath = newRole === 'teacher' ? '/teacher/workspace' : '/student/course'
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

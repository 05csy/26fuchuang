<template>
  <div class="course-catalog" :class="{ collapsed: collapsed }">
    <div class="catalog-header">
      <transition name="fade">
        <span v-if="!collapsed" class="catalog-title">课程目录</span>
      </transition>
      <el-button
        :icon="collapsed ? Expand : Fold"
        circle
        size="small"
        @click="emit('toggle')"
      />
    </div>

    <el-scrollbar class="catalog-content">
      <el-menu
        :default-active="activeChapterId"
        class="chapter-menu"
        @select="emit('select', $event)"
      >
        <el-sub-menu
          v-for="chapter in chapters"
          :key="chapter.id"
          :index="chapter.id"
        >
          <template #title>
            <div class="chapter-title">
              <el-icon><Folder /></el-icon>
              <span v-if="!collapsed">{{ chapter.title }}</span>
            </div>
          </template>

          <el-menu-item
            v-for="section in chapter.sections"
            :key="section.id"
            :index="section.id"
          >
            <div class="section-item">
              <el-icon><VideoCamera /></el-icon>
              <span v-if="!collapsed">{{ section.title }}</span>
              <el-tag v-if="!collapsed && section.watched" type="success" size="small">
                <el-icon><Check /></el-icon>
              </el-tag>
            </div>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup>
/* eslint-disable vue/no-unused-vars */
import { Expand, Fold, Folder, VideoCamera, Check } from '@element-plus/icons-vue'

defineProps({
  collapsed: {
    type: Boolean,
    default: false
  },
  chapters: {
    type: Array,
    default: () => []
  },
  activeChapterId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['toggle', 'select'])
</script>

<style scoped>
.course-catalog {
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  border-right: 1px solid #E4E7ED;
  transition: width 0.3s;
}

.course-catalog.collapsed {
  width: 60px !important;
}

.catalog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 12px;
  border-bottom: 1px solid #E4E7ED;
  min-height: 56px;
}

.catalog-title {
  font-size: 15px;
  font-weight: 600;
  color: #1A5EB2;
}

.catalog-content {
  flex: 1;
  overflow: hidden;
}

.chapter-menu {
  border: none;
}

:deep(.el-sub-menu__title) {
  height: 48px;
  padding: 0 12px !important;
}

:deep(.el-menu-item) {
  height: 44px;
  padding: 0 12px !important;
}

.chapter-title {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.section-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.section-item .el-tag {
  margin-left: auto;
}

:deep(.el-menu-item.is-active) {
  background-color: #E8F4FF;
  color: #1A5EB2;
}

:deep(.el-menu-item:hover) {
  background-color: #F0F7FF;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

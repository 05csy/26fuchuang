<template>
  <div class="course-catalog" :class="{ collapsed: collapsed }">
    <div class="catalog-header">
      <transition name="fade">
        <span v-if="!collapsed" class="catalog-title">课程目录</span>
      </transition>
      <el-button
        :icon="collapsed ? ArrowRight : ArrowLeft"
        circle
        size="small"
        @click="emit('toggle')"
      />
    </div>

    <el-scrollbar class="catalog-content">
      <div class="chapters-list">
        <div
          v-for="(chapter, index) in chapters"
          :key="chapter.id"
          class="chapter-item"
          :class="{ active: activeChapterId === chapter.id }"
          @click="emit('select', chapter.id)"
        >
          <div class="chapter-index">{{ index + 1 }}</div>
          <div class="chapter-content" v-if="!collapsed">
            <div class="chapter-name">{{ chapter.title }}</div>
            <el-tag v-if="chapter.watched" type="success" size="small">
              <el-icon><Check /></el-icon>
              已完成
            </el-tag>
          </div>
          <div class="chapter-time" v-if="!collapsed">
            {{ formatTime(chapter.startTime) }}
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ArrowRight, ArrowLeft, Check } from '@element-plus/icons-vue'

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

// 格式化时间
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.course-catalog {
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  height: 100%;
}

.course-catalog.collapsed {
  width: 60px !important;
}

.course-catalog.collapsed :deep(.el-scrollbar) {
  display: none;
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

.chapters-list {
  padding: 8px 0;
}

.chapter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.chapter-item:hover {
  background: #f0f7ff;
}

.chapter-item.active {
  background: #e8f4ff;
  border-left-color: #1a5eb2;
}

.chapter-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #1A5EB2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 13px;
  flex-shrink: 0;
}

.chapter-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.chapter-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-content .el-tag {
  flex-shrink: 0;
}

.chapter-content .el-tag .el-icon {
  margin-right: 2px;
}

.chapter-time {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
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

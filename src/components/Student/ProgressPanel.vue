<template>
  <div class="progress-panel">
    <div class="panel-header">
      <h3>学习进度</h3>
      <el-button
        :icon="Refresh"
        circle
        size="small"
        @click="$emit('refresh')"
      />
    </div>

    <el-scrollbar class="panel-content">
      <!-- 整体进度 -->
      <div class="progress-overview">
        <div class="progress-circle">
          <el-progress
            type="circle"
            :percentage="overallProgress"
            :width="100"
            color="#1A5EB2"
          />
        </div>
        <div class="progress-info">
          <div class="info-item">
            <span class="info-label">已学时长</span>
            <span class="info-value">{{ watchedTime }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">剩余时间</span>
            <span class="info-value">{{ remainingTime }}</span>
          </div>
        </div>
      </div>

      <!-- 知识点掌握状态 -->
      <div class="mastery-section">
        <div class="section-header">
          <h4>知识点掌握</h4>
          <el-tag size="small">{{ knowledgeList.length }}</el-tag>
        </div>

        <div class="mastery-list">
          <div
            v-for="item in knowledgeList"
            :key="item.knowledgeId"
            class="mastery-item"
            :class="'mastery-' + item.status"
          >
            <div class="mastery-icon">
              <el-icon v-if="item.status === 'mastered'"><CircleCheck /></el-icon>
              <el-icon v-else-if="item.status === 'learning'"><Clock /></el-icon>
              <el-icon v-else><Circle /></el-icon>
            </div>
            <div class="mastery-info">
              <div class="mastery-name">{{ item.name }}</div>
              <div class="mastery-status">{{ item.status === 'mastered' ? '已掌握' : item.status === 'learning' ? '学习中' : '未开始' }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 历史提问 -->
      <div class="qa-section">
        <div class="section-header">
          <h4>历史提问</h4>
          <el-tag size="small" type="info">{{ qaHistory.length }}</el-tag>
        </div>

        <div class="qa-list">
          <div
            v-for="(qa, index) in qaHistory.slice(-5)"
            :key="index"
            class="qa-item"
            :class="{ expanded: expandedQaIndex === index }"
            @click="toggleQaExpand(index)"
          >
            <div class="qa-question">
              <el-icon class="qa-icon"><QuestionFilled /></el-icon>
              <span class="qa-text">{{ qa.question }}</span>
              <el-icon class="expand-icon" :class="{ expanded: expandedQaIndex === index }">
                <ArrowDown />
              </el-icon>
            </div>
            <div v-show="expandedQaIndex === index" class="qa-answer">
              <el-icon class="qa-icon"><ChatDotRound /></el-icon>
              <span class="qa-text">{{ qa.answer }}</span>
            </div>
          </div>
          <div v-if="qaHistory.length === 0" class="empty-hint">
            暂无提问记录
          </div>
        </div>
      </div>

      <!-- 学习笔记 -->
      <div class="notes-section">
        <div class="section-header">
          <h4>学习笔记</h4>
          <el-button
            :icon="Plus"
            size="small"
            type="primary"
            @click="$emit('add-note')"
          >添加</el-button>
        </div>

        <div class="notes-list">
          <div
            v-for="note in notes.slice(-5)"
            :key="note.id"
            class="note-item"
          >
            <div class="note-content">{{ note.content }}</div>
            <div class="note-footer">
              <span class="note-time">{{ formatNoteTime(note.timestamp) }}</span>
              <el-button
                :icon="Delete"
                size="small"
                type="danger"
                text
                @click="$emit('delete-note', note.id)"
              />
            </div>
          </div>
          <div v-if="notes.length === 0" class="empty-hint">
            暂无笔记记录
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { Refresh, CircleCheck, Clock, Minus as Circle, QuestionFilled, ChatDotRound, Plus, Delete, ArrowDown } from '@element-plus/icons-vue'
import { ref } from 'vue'

defineProps({
  overallProgress: { type: Number, default: 0 },
  watchedTime: { type: String, default: '00:00' },
  remainingTime: { type: String, default: '00:00' },
  knowledgeList: { type: Array, default: () => [] },
  qaHistory: { type: Array, default: () => [] },
  notes: { type: Array, default: () => [] }
})

defineEmits(['refresh', 'toggle-mastery', 'add-note', 'delete-note'])

// 展开的历史提问索引
const expandedQaIndex = ref(-1)

// 切换提问展开状态
const toggleQaExpand = (index) => {
  expandedQaIndex.value = expandedQaIndex.value === index ? -1 : index
}

// 格式化笔记时间
const formatNoteTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${month}-${day} ${hours}:${minutes}`
}
</script>

<style scoped>
.progress-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  border-left: 1px solid #E4E7ED;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid #E4E7ED;
}

.panel-header h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.panel-content {
  flex: 1;
  padding: 16px;
}

.progress-overview {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #E4E7ED;
  margin-bottom: 16px;
}

.progress-circle {
  margin-bottom: 16px;
}

.progress-info {
  display: flex;
  gap: 32px;
}

.info-label {
  font-size: 12px;
  color: #909399;
}

.info-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.mastery-section {
  margin-bottom: 16px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-header h4 {
  margin: 0;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.mastery-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mastery-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #FAFBFC;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
}

.mastery-mastered {
  border-color: #67C23A;
  background: #F0F9FF;
}

.mastery-learning {
  border-color: #E6A23C;
  background: #FFF7E6;
}

.mastery-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mastery-mastered .mastery-icon {
  color: #67C23A;
}

.mastery-learning .mastery-icon {
  color: #E6A23C;
}

.mastery-info {
  flex: 1;
}

.mastery-name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
}

.mastery-status {
  font-size: 11px;
  color: #909399;
}

/* 历史提问 */
.qa-section {
  margin-bottom: 16px;
}

.qa-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 150px;
  overflow-y: auto;
}

.qa-item {
  padding: 10px 12px;
  background: #FAFBFC;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.qa-item:hover {
  background: #F0F7FF;
  border-color: #1A5EB2;
}

.qa-item.expanded {
  background: #F0F7FF;
  border-color: #1A5EB2;
}

.qa-question {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 6px;
  color: #1A5EB2;
  font-weight: 500;
}

.qa-question .qa-text {
  flex: 1;
}

.expand-icon {
  flex-shrink: 0;
  margin-left: 4px;
  transition: transform 0.3s;
  color: #909399;
}

.expand-icon.expanded {
  transform: rotate(180deg);
  color: #1A5EB2;
}

.qa-answer {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: #606266;
}

.qa-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.qa-question .qa-icon {
  color: #1A5EB2;
}

.qa-answer .qa-icon {
  color: #67C23A;
}

.qa-text {
  flex: 1;
  line-height: 1.5;
  word-break: break-word;
}

/* 学习笔记 */
.notes-section {
  margin-bottom: 16px;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 200px;
  overflow-y: auto;
}

.note-item {
  padding: 12px;
  background: #FAFBFC;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
}

.note-content {
  font-size: 12px;
  color: #303133;
  line-height: 1.5;
  margin-bottom: 8px;
  word-break: break-word;
}

.note-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.note-time {
  font-size: 11px;
  color: #909399;
}

.empty-hint {
  padding: 20px;
  text-align: center;
  color: #909399;
  font-size: 12px;
}

/* 滚动条样式 */
.qa-list::-webkit-scrollbar,
.notes-list::-webkit-scrollbar {
  width: 4px;
}

.qa-list::-webkit-scrollbar-thumb,
.notes-list::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 2px;
}

</style>

<template>
  <div class="workspace-container">
    <div class="workspace-content">
      <!-- 左侧导航模块 -->
      <div class="nav-section">
        <el-card shadow="never" class="nav-card">
          <div class="nav-header">
            <h3>工作空间</h3>
          </div>
          <el-menu
            :default-active="currentTab"
            mode="vertical"
            class="workspace-nav"
            @select="handleNavSelect"
          >
            <el-menu-item index="materials">
              <el-icon><Folder /></el-icon>
              <span>课程资料</span>
            </el-menu-item>
            <el-menu-item index="knowledge" :disabled="!hasMaterials">
              <el-icon><Share /></el-icon>
              <span>知识结构</span>
            </el-menu-item>
            <el-menu-item index="script" :disabled="!knowledgeTree">
              <el-icon><Document /></el-icon>
              <span>脚本</span>
            </el-menu-item>
            <el-menu-item index="style" :disabled="!hasScript">
              <el-icon><MagicStick /></el-icon>
              <span>智课形式</span>
            </el-menu-item>
            <el-menu-item index="preview" :disabled="!hasConfig">
              <el-icon><VideoCamera /></el-icon>
              <span>预览与提交</span>
            </el-menu-item>
            <el-menu-item index="statistics" :disabled="!hasSubmitted">
              <el-icon><DataAnalysis /></el-icon>
              <span>统计</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </div>

      <!-- 右侧内容区域 -->
      <div class="main-section" :class="{ 'ai-collapsed': aiChatCollapsed }">
        <el-card shadow="never" class="content-card" :class="{ 'with-ai-chat': !aiChatCollapsed }">
          <!-- 课程资料模块 -->
          <div v-show="currentTab === 'materials'" class="tab-content">
            <div class="content-header">
              <h2>课程资料</h2>
              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :on-change="handleFileChange"
                multiple
                accept=".ppt,.pptx,.pdf,.doc,.docx"
                :show-file-list="true"
              >
                <el-button type="primary" :icon="Upload">
                  上传课件
                </el-button>
              </el-upload>
            </div>

            <el-divider />

            <div v-loading="courseStore.loading" class="materials-list">
              <div v-if="courseStore.materials.length === 0" class="empty-state">
                <el-empty description="暂无课件，请点击上方按钮上传">
                  <el-icon :size="80" color="#DCDFE6"><FolderOpened /></el-icon>
                </el-empty>
              </div>

              <div v-else class="material-items">
                <div
                  v-for="material in courseStore.materials"
                  :key="material.id"
                  class="material-item"
                >
                  <div class="material-icon">
                    <el-icon :size="32">
                      <component :is="getFileIcon(material.type)" />
                    </el-icon>
                  </div>
                  <div class="material-info">
                    <div class="material-name">{{ material.name }}</div>
                    <div class="material-meta">
                      <span>{{ material.sizeFormatted }}</span>
                      <span>{{ formatDate(material.uploadTime) }}</span>
                      <el-tag
                        :type="material.status === 'parsed' ? 'success' : 'warning'"
                        size="small"
                      >
                        {{ material.status === 'parsed' ? '已解析' : '待解析' }}
                      </el-tag>
                    </div>
                  </div>
                  <div class="material-actions">
                    <el-button
                      v-if="material.status !== 'parsed'"
                      type="primary"
                      size="small"
                      :loading="parsingMaterial === material.id"
                      @click="handleParseMaterial(material)"
                    >
                      解析知识点
                    </el-button>
                    <el-tag v-else type="success" size="small">
                      <el-icon><Check /></el-icon>
                      已完成
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 知识结构模块 -->
          <div v-show="currentTab === 'knowledge'" class="tab-content">
            <div class="content-header">
              <h2>知识结构</h2>
            </div>
            <el-divider />
            <KnowledgeTree
              :tree-data="courseStore.knowledgeTree"
              :loading="courseStore.loading"
              @confirm="handleKnowledgeConfirm"
              @update="handleUpdateTree"
            />
          </div>

          <!-- 脚本模块 -->
          <div v-show="currentTab === 'script'" class="tab-content script-tab">
            <div class="content-header">
              <h2>脚本编辑</h2>
              <el-button type="primary" @click="goToScriptPage" :icon="ArrowRight">
                打开完整编辑器
              </el-button>
            </div>
            <el-divider />
            <div class="script-preview" v-if="courseStore.script">
              <div class="script-summary">
                <h4>脚本概览</h4>
                <p>{{ getScriptSummary() }}</p>
                <div class="script-stats">
                  <el-statistic title="字符数" :value="courseStore.script.length" />
                  <el-statistic title="段落数" :value="getParagraphCount()" />
                </div>
              </div>
            </div>
            <el-empty v-else description="请先完成知识结构配置，脚本将自动生成">
              <el-button type="primary" @click="currentTab = 'knowledge'">
                去配置知识结构
              </el-button>
            </el-empty>
          </div>

          <!-- 智课形式模块 -->
          <div v-show="currentTab === 'style'" class="tab-content style-tab">
            <div class="content-header">
              <h2>智课形式配置</h2>
              <el-button type="primary" @click="goToStylePage" :icon="ArrowRight">
                打开配置页面
              </el-button>
            </div>
            <el-divider />
            <div class="config-preview" v-if="courseStore.script">
              <div class="config-summary">
                <h4>当前配置</h4>
                <div class="config-items">
                  <div class="config-item">
                    <span class="config-label">语速：</span>
                    <el-tag>{{ getConfigLabel('speed') }}</el-tag>
                  </div>
                  <div class="config-item">
                    <span class="config-label">语调：</span>
                    <el-tag type="success">{{ getConfigLabel('tone') }}</el-tag>
                  </div>
                  <div class="config-item">
                    <span class="config-label">声音：</span>
                    <el-tag type="warning">{{ getConfigLabel('voice') }}</el-tag>
                  </div>
                  <div class="config-item">
                    <span class="config-label">模板：</span>
                    <el-tag type="info">{{ getConfigLabel('template') }}</el-tag>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="请先完成脚本编辑">
              <el-button type="primary" @click="currentTab = 'script'">
                去编辑脚本
              </el-button>
            </el-empty>
          </div>

          <!-- 预览模块 -->
          <div v-show="currentTab === 'preview'" class="tab-content preview-tab">
            <div class="content-header">
              <h2>预览与提交</h2>
              <el-button type="primary" @click="goToPreviewPage" :icon="ArrowRight">
                打开预览页面
              </el-button>
            </div>
            <el-divider />
            <div v-if="courseStore.videoPreview" class="preview-summary">
              <div class="preview-info">
                <h4>视频信息</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">总时长：</span>
                    <span class="info-value">{{ courseStore.videoPreview.durationFormatted }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">章节数：</span>
                    <span class="info-value">{{ courseStore.videoPreview.chapters?.length || 0 }} 章</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">状态：</span>
                    <el-tag :type="courseStore.videoPreview.status === 'completed' ? 'success' : 'warning'">
                      {{ courseStore.videoPreview.status === 'completed' ? '已完成' : '生成中' }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="请先完成智课配置，视频将在配置后自动生成">
              <el-button type="primary" @click="currentTab = 'style'">
                去配置智课
              </el-button>
            </el-empty>
          </div>

          <!-- 统计模块 -->
          <div v-show="currentTab === 'statistics'" class="tab-content statistics-tab">
            <div class="content-header">
              <h2>统计看板</h2>
              <el-button type="primary" @click="goToStatisticsPage" :icon="ArrowRight">
                打开统计页面
              </el-button>
            </div>
            <el-divider />
            <div v-if="courseStore.dashboardData" class="stats-preview">
              <div class="stats-overview">
                <h4>快速概览</h4>
                <el-row :gutter="16">
                  <el-col :span="6">
                    <div class="mini-stat">
                      <div class="mini-stat-value">{{ courseStore.dashboardData.overview?.totalStudents || 0 }}</div>
                      <div class="mini-stat-label">总学生</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="mini-stat">
                      <div class="mini-stat-value">{{ courseStore.dashboardData.overview?.totalQuestions || 0 }}</div>
                      <div class="mini-stat-label">总提问</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="mini-stat">
                      <div class="mini-stat-value">{{ courseStore.dashboardData.overview?.avgProgress || 0 }}%</div>
                      <div class="mini-stat-label">平均进度</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="mini-stat">
                      <div class="mini-stat-value">{{ courseStore.dashboardData.overview?.completionRate || 0 }}%</div>
                      <div class="mini-stat-label">完成率</div>
                    </div>
                  </el-col>
                </el-row>
              </div>
            </div>
            <el-empty v-else description="请先提交课程，统计数据将在提交后显示">
              <el-button type="primary" @click="currentTab = 'preview'">
                去提交课程
              </el-button>
            </el-empty>
          </div>
        </el-card>
      </div>

      <!-- 右侧对话区 -->
      <div class="ai-chat-section" :class="{ 'collapsed': aiChatCollapsed }">
        <CollapsibleAiChat
          :context="currentTab"
          @response="handleAiResponse"
          @collapse="handleAiChatCollapse"
          ref="chatPanelRef"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Folder,
  Share,
  Document,
  MagicStick,
  VideoCamera,
  DataAnalysis,
  Upload,
  FolderOpened,
  Check,
  ArrowRight
} from '@element-plus/icons-vue'
import * as api from '@/api'
import KnowledgeTree from '@/components/Teacher/KnowledgeTree.vue'
import CollapsibleAiChat from '@/components/Teacher/CollapsibleAiChat.vue'

/* eslint-disable vue/multi-word-component-names */

const router = useRouter()
const courseStore = useCourseStore()

const currentTab = ref('materials')
const parsingMaterial = ref(null)
const chatPanelRef = ref(null)
const uploadRef = ref(null)
const uploadFileList = ref([])

// 计算属性
const knowledgeTree = computed(() => courseStore.knowledgeTree)
const script = computed(() => courseStore.script)
const hasMaterials = computed(() => courseStore.materials.length > 0)
const hasScript = computed(() => !!courseStore.script)
const hasConfig = computed(() => !!courseStore.courseConfig)
const hasSubmitted = computed(() => !!courseStore.videoPreview)
const aiChatCollapsed = ref(false)
const aiChatSpan = computed(() => aiChatCollapsed.value ? 1 : 6)

// 导航选择
const handleNavSelect = (index) => {
  currentTab.value = index
  courseStore.setCurrentTab(index)
}

// 文件类型图标映射
const getFileIcon = (type) => {
  return Document
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 处理文件选择（支持多文件上传）
const handleFileChange = async (file, fileList) => {
  const validTypes = [
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]

  if (!validTypes.includes(file.raw.type)) {
    ElMessage.warning('仅支持上传 PPT、PPTX、PDF、Word 格式的文件')
    return false
  }

  // 直接上传文件
  try {
    const result = await courseStore.uploadMaterial(file.raw)
    if (result) {
      ElMessage.success(`课件 "${file.name}" 上传成功`)
    }
  } catch (error) {
    ElMessage.error(`课件 "${file.name}" 上传失败`)
    return false
  }

  return true
}

// 上传文件处理
const uploadFiles = async () => {
  if (uploadFileList.value.length === 0) return

  for (const file of uploadFileList.value) {
    try {
      const result = await courseStore.uploadMaterial(file.raw)
      if (result) {
        ElMessage.success(`课件 "${result.data.fileName}" 上传成功`)
      }
    } catch (error) {
      ElMessage.error(`课件 "${file.name}" 上传失败`)
    }
  }

  uploadFileList.value = []
}

// 解析课件知识点（合并多个课件的知识点）
const handleParseMaterial = async (material) => {
  parsingMaterial.value = material.id

  try {
    const result = await api.getKnowledgeTree(courseStore.currentCourseId)

    if (result.success) {
      // 如果已有知识树，合并新知识点
      if (courseStore.knowledgeTree && courseStore.knowledgeTree.length > 0) {
        // 合并逻辑：添加新的章节或合并到现有章节
        const existingTree = courseStore.knowledgeTree
        const newTree = result.data.tree

        // 简单合并：追加新章节
        const mergedTree = [...existingTree, ...newTree]
        courseStore.knowledgeTree = mergedTree
      } else {
        courseStore.knowledgeTree = result.data.tree
      }

      // 更新材料状态
      const materialIndex = courseStore.materials.findIndex(m => m.id === material.id)
      if (materialIndex !== -1) {
        courseStore.materials[materialIndex].status = 'parsed'
      }

      ElMessage.success('知识点解析成功！已合并到知识结构中')

      if (chatPanelRef.value) {
        chatPanelRef.value.addSystemMessage(`课件 "${material.name}" 已成功解析。知识点已合并到知识结构中。`)
      }
    }
  } catch (error) {
    ElMessage.error('知识点解析失败，请重试')

    if (chatPanelRef.value) {
      chatPanelRef.value.addSystemMessage(`课件解析时发现部分内容可能不够清晰。您可以告诉我需要调整的内容，我会帮您完善知识点结构。`)
    }
  } finally {
    parsingMaterial.value = null
  }
}

// 更新知识树
const handleUpdateTree = (newData) => {
  courseStore.knowledgeTree = newData
}

// 知识点确认
const handleKnowledgeConfirm = async () => {
  try {
    const result = await courseStore.updateKnowledgeTree(courseStore.knowledgeTree)
    if (result) {
      ElMessage.success('知识点已保存')
      currentTab.value = 'script'
    }
  } catch (error) {
    ElMessage.error('保存失败，请重试')
  }
}

// AI响应处理
const handleAiResponse = (response) => {
  console.log('AI Response:', response)
}

// AI助手收起状态变化
const handleAiChatCollapse = (collapsed) => {
  aiChatCollapsed.value = collapsed
}

// 跳转到脚本编辑页面
const goToScriptPage = () => {
  router.push('/teacher/script')
}

// 跳转到智课配置页面
const goToStylePage = () => {
  router.push('/teacher/style')
}

// 跳转到预览页面
const goToPreviewPage = () => {
  router.push('/teacher/preview')
}

// 跳转到统计页面
const goToStatisticsPage = () => {
  router.push('/teacher/statistics')
}

// 获取脚本摘要
const getScriptSummary = () => {
  if (!courseStore.script) return ''
  const text = courseStore.script.replace(/<[^>]*>/g, '')
  return text.length > 100 ? text.substring(0, 100) + '...' : text
}

// 获取段落数
const getParagraphCount = () => {
  if (!courseStore.script) return 0
  return (courseStore.script.match(/<p>/g) || []).length
}

// 获取配置标签
const getConfigLabel = (key) => {
  const labels = {
    speed: { slow: '慢速', standard: '标准', fast: '快速' },
    tone: { formal: '正式', friendly: '亲切', passionate: '激昂' },
    voice: { male: '男声', female: '女声', child: '童声' },
    template: { default: '经典教学', modern: '现代科技', minimal: '简约清新', cartoon: '卡通趣味' }
  }
  return labels[key]?.[courseStore.courseConfig[key]] || courseStore.courseConfig[key]
}

// 初始化
onMounted(async () => {
  // 加载课程资料
  await courseStore.fetchMaterials()
})
</script>

<style scoped>
.workspace-container {
  width: 100%;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.workspace-content {
  flex: 1;
  display: flex;
  gap: 20px;
  position: relative;
}

/* 导航卡片 */
.nav-section {
  flex-shrink: 0;
  width: 180px;
}

.main-section {
  flex: 1;
  min-width: 0;
  transition: all 0.3s;
}

.nav-card {
  height: 100%;
  border-radius: 8px;
}

/* 导航卡片 */
.nav-card {
  height: 100%;
  border-radius: 8px;
}

.nav-header {
  padding: 16px 0;
  border-bottom: 1px solid #E4E7ED;
}

.nav-header h3 {
  margin: 0 0 0 16px;
  color: #1A5EB2;
  font-size: 18px;
  font-weight: 600;
}

.workspace-nav {
  border: none;
}

.workspace-nav .el-menu-item {
  height: 48px;
  line-height: 48px;
  margin: 4px 8px;
  border-radius: 6px;
}

.workspace-nav .el-menu-item.is-active {
  background-color: #E8F4FF;
  color: #1A5EB2;
}

/* 内容卡片 */
.content-card {
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}

.content-card.with-ai-chat {
  margin-right: 380px;
}

/* 当AI助手收起时，main-section需要留出空间避免被遮挡 */
.main-section.ai-collapsed {
  margin-right: 60px;
}

/* AI助手区域 */
.ai-chat-section {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 360px;
  transition: all 0.3s;
  z-index: 10;
}

.ai-chat-section.collapsed {
  width: 60px;
}

.tab-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
}

.content-header h2 {
  margin: 0;
  color: #1A5EB2;
  font-size: 20px;
  font-weight: 600;
}

/* 课程资料列表 */
.materials-list {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.material-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.material-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #FAFBFC;
  border: 1px solid #E4E7ED;
  border-radius: 8px;
  transition: all 0.2s;
}

.material-item:hover {
  border-color: #1A5EB2;
  box-shadow: 0 2px 8px rgba(26, 94, 178, 0.1);
}

.material-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #E8F4FF;
  border-radius: 8px;
  color: #1A5EB2;
}

.material-info {
  flex: 1;
}

.material-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.material-meta {
  display: flex;
  gap: 12px;
  font-size: 13px;
  color: #909399;
}

.material-actions {
  flex-shrink: 0;
}

/* 对话卡片 */
.chat-card {
  height: 100%;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.chat-card :deep(.el-card__body) {
  flex: 1;
  padding: 0;
  overflow: hidden;
}

/* 分割线样式 */
.el-divider {
  margin: 0;
}

/* 自定义滚动条 */
.materials-list::-webkit-scrollbar {
  width: 6px;
}

.materials-list::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 3px;
}

.materials-list::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}

/* 脚本预览样式 */
.script-tab,
.style-tab {
  padding: 20px;
}

.script-preview,
.config-preview {
  padding: 20px;
  background: #FAFBFC;
  border-radius: 8px;
}

.script-summary h4,
.config-summary h4 {
  margin: 0 0 16px 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.script-summary p {
  margin: 0 0 20px 0;
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.script-stats {
  display: flex;
  gap: 40px;
}

.config-items {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.config-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #FFFFFF;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
}

.config-label {
  font-size: 14px;
  color: #606266;
}

/* 预览和统计标签样式 */
.preview-tab,
.statistics-tab {
  padding: 20px;
}

.preview-summary,
.stats-preview {
  padding: 20px;
  background: #FAFBFC;
  border-radius: 8px;
}

.preview-info h4,
.stats-overview h4 {
  margin: 0 0 16px 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #FFFFFF;
  border-radius: 6px;
}

.info-label {
  font-size: 14px;
  color: #606266;
}

.info-value {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

/* 迷你统计卡片 */
.mini-stat {
  padding: 20px;
  background: #FFFFFF;
  border: 1px solid #E4E7ED;
  border-radius: 8px;
  text-align: center;
}

.mini-stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1A5EB2;
  line-height: 1.2;
}

.mini-stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 8px;
}
</style>

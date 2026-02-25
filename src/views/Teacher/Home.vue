<template>
  <div class="teacher-home-container">
    <!-- 头部 -->
    <div class="home-header">
      <h1>我的智课</h1>
      <el-button type="primary" size="large" :icon="Plus" @click="handleCreateCourse">
        添加智课
      </el-button>
    </div>

    <!-- 课程卡片列表 -->
    <div v-loading="loading" class="course-list">
      <div v-if="courseList.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无智课，点击右上角添加">
          <el-icon :size="120" color="#DCDFE6"><FolderOpened /></el-icon>
        </el-empty>
      </div>

      <div v-else class="course-cards">
        <el-card
          v-for="course in courseList"
          :key="course.id"
          shadow="hover"
          class="course-card"
          @click="handleViewCourse(course)"
        >
          <div class="card-cover">
            <img v-if="course.cover" :src="course.cover" :alt="course.title" />
            <div v-else class="cover-placeholder">
              <el-icon :size="60"><Document /></el-icon>
            </div>
            <div class="cover-status" :class="`status-${course.status}`">
              {{ getStatusText(course.status) }}
            </div>
          </div>

          <div class="card-content">
            <h3 class="card-title">{{ course.title }}</h3>
            <p class="card-description">{{ course.description }}</p>

            <div class="card-meta">
              <span class="meta-item">
                <el-icon><User /></el-icon>
                {{ course.studentCount || 0 }} 学生
              </span>
              <span class="meta-item">
                <el-icon><Clock /></el-icon>
                {{ formatDate(course.updatedAt) }}
              </span>
            </div>

            <div class="card-actions" @click.stop>
              <el-button type="primary" size="small" @click="handleViewCourse(course)">
                查看视频
              </el-button>
              <el-button size="small" @click="handleViewMaterials(course)">
                查看课件
              </el-button>
              <el-dropdown @command="(cmd) => handleCardAction(cmd, course)">
                <el-button size="small" :icon="More" circle />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit" :icon="Edit">
                      修改
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" :icon="Delete" divided>
                      删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 课程基本信息对话框 -->
    <el-dialog
      v-model="showCourseDialog"
      :title="editingCourse ? '编辑课程' : '添加智课'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="courseFormRef"
        :model="courseForm"
        :rules="courseRules"
        label-width="100px"
      >
        <el-form-item label="课程名称" prop="title">
          <el-input v-model="courseForm.title" placeholder="请输入课程名称" />
        </el-form-item>

        <el-form-item label="课程描述" prop="description">
          <el-input
            v-model="courseForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入课程描述"
          />
        </el-form-item>

        <el-form-item label="上传课件" prop="materials">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :file-list="materialFileList"
            :on-change="handleMaterialChange"
            :on-remove="handleMaterialRemove"
            multiple
            accept=".ppt,.pptx,.pdf,.doc,.docx"
            drag
          >
            <el-icon :size="50"><UploadFilled /></el-icon>
            <div class="upload-text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="upload-tip">
                支持上传多个课件文件（PPT、PPTX、PDF、Word格式）
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="封面图片">
          <el-upload
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleCoverChange"
            accept="image/*"
          >
            <div v-if="!courseForm.cover" class="cover-upload-area">
              <el-icon><Plus /></el-icon>
              <span>上传封面</span>
            </div>
            <img v-else :src="courseForm.cover" class="cover-preview" />
          </el-upload>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCourseDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCourse" :loading="saving">
          {{ editingCourse ? '保存' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 课件查看对话框 -->
    <el-dialog
      v-model="showMaterialsDialog"
      title="课程课件"
      width="700px"
    >
      <div class="materials-view">
        <div
          v-for="material in currentMaterials"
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
            </div>
          </div>
          <el-button type="primary" size="small" :icon="Download">
            下载
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  FolderOpened,
  Document,
  User,
  Clock,
  More,
  Edit,
  Delete,
  UploadFilled,
  Download
} from '@element-plus/icons-vue'
import * as api from '@/api'

const router = useRouter()

const loading = ref(false)
const courseList = ref([])
const showCourseDialog = ref(false)
const showMaterialsDialog = ref(false)
const editingCourse = ref(null)
const saving = ref(false)
const courseFormRef = ref(null)
const uploadRef = ref(null)
const materialList = ref([])
const materialFileList = ref([])
const currentMaterials = ref([])

const courseForm = ref({
  title: '',
  description: '',
  materials: [],
  cover: ''
})

const courseRules = {
  title: [
    { required: true, message: '请输入课程名称', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入课程描述', trigger: 'blur' }
  ]
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    processing: '制作中',
    completed: '已完成',
    published: '已发布'
  }
  return statusMap[status] || status
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}

// 获取文件图标
const getFileIcon = (type) => {
  return Document
}

// 获取课程列表
const fetchCourseList = async () => {
  loading.value = true
  try {
    const result = await api.getCourseList()
    if (result.success) {
      courseList.value = result.data.courses
    }
  } finally {
    loading.value = false
  }
}

// 创建课程
const handleCreateCourse = () => {
  editingCourse.value = null
  courseForm.value = {
    title: '',
    description: '',
    materials: [],
    cover: ''
  }
  materialList.value = []
  materialFileList.value = []
  showCourseDialog.value = true
}

// 编辑课程
const handleEditCourse = (course) => {
  editingCourse.value = course
  courseForm.value = {
    title: course.title,
    description: course.description,
    materials: course.materials || [],
    cover: course.cover || ''
  }
  materialList.value = course.materials || []
  materialFileList.value = (course.materials || []).map(m => ({
    name: m.name,
    url: m.url,
    status: 'success'
  }))
  showCourseDialog.value = true
}

// 查看课程
const handleViewCourse = (course) => {
  if (course.status === 'draft') {
    router.push(`/teacher/workspace?courseId=${course.id}`)
  } else {
    router.push(`/teacher/preview?courseId=${course.id}`)
  }
}

// 查看课件
const handleViewMaterials = async (course) => {
  try {
    const result = await api.getCourseMaterials(course.id)
    if (result.success) {
      currentMaterials.value = result.data.materials
      showMaterialsDialog.value = true
    }
  } catch (error) {
    ElMessage.error('获取课件列表失败')
  }
}

// 卡片操作
const handleCardAction = (command, course) => {
  if (command === 'edit') {
    handleEditCourse(course)
  } else if (command === 'delete') {
    handleDeleteCourse(course)
  }
}

// 删除课程
const handleDeleteCourse = async (course) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除课程"${course.title}"吗？${course.status === 'completed' || course.status === 'published' ? '删除后将同时从学生端移除该课程。' : ''}`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // TODO: 调用删除API
    ElMessage.success('课程已删除')
    await fetchCourseList()
  } catch {
    // 用户取消
  }
}

// 课件变更
const handleMaterialChange = (file, fileList) => {
  materialFileList.value = fileList
  // 同时更新materialList用于后端提交
  materialList.value = fileList.map(f => ({
    name: f.name,
    size: f.size,
    type: f.name.split('.').pop(),
    file: f.raw,
    status: 'pending'
  }))
}

// 课件移除
const handleMaterialRemove = (file, fileList) => {
  materialFileList.value = fileList
  materialList.value = fileList.map(f => ({
    name: f.name,
    size: f.size,
    type: f.name.split('.').pop(),
    file: f.raw,
    status: 'pending'
  }))
}

// 封面变更
const handleCoverChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    courseForm.value.cover = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

// 保存课程
const handleSaveCourse = async () => {
  try {
    await courseFormRef.value.validate()

    if (materialList.value.length === 0) {
      ElMessage.warning('请至少上传一个课件')
      return
    }

    saving.value = true

    // TODO: 调用保存API
    await new Promise(resolve => setTimeout(resolve, 1000))

    ElMessage.success(editingCourse.value ? '课程已更新' : '课程已创建，即将进入知识结构配置')

    showCourseDialog.value = false

    if (!editingCourse.value) {
      // 新建课程后跳转到工作空间
      setTimeout(() => {
        router.push('/teacher/workspace')
      }, 500)
    } else {
      await fetchCourseList()
    }
  } catch (error) {
    // 验证失败
  } finally {
    saving.value = false
  }
}

// 对话框关闭
const handleDialogClose = () => {
  courseFormRef.value?.resetFields()
  materialList.value = []
  materialFileList.value = []
}

onMounted(() => {
  fetchCourseList()
})
</script>

<style scoped>
.teacher-home-container {
  width: 100%;
  min-height: calc(100vh - 120px);
  padding: 20px;
}

.home-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.home-header h1 {
  margin: 0;
  color: #1A5EB2;
  font-size: 28px;
  font-weight: 600;
}

.course-list {
  min-height: 400px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.course-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.course-card {
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(26, 94, 178, 0.15);
}

.course-card :deep(.el-card__body) {
  padding: 0;
}

.card-cover {
  position: relative;
  width: 100%;
  height: 160px;
  overflow: hidden;
  border-radius: 12px 12px 0 0;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #E8F4FF 0%, #F0F7FF 100%);
  color: #1A5EB2;
}

.cover-status {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: #ffffff;
}

.status-draft {
  background: #909399;
}

.status-processing {
  background: #E6A23C;
}

.status-completed,
.status-published {
  background: #67C23A;
}

.card-content {
  padding: 16px;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-description {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.card-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #909399;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #E4E7ED;
}

/* 表单样式 */
.cover-upload-area {
  width: 120px;
  height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2px dashed #DCDFE6;
  border-radius: 8px;
  color: #909399;
  cursor: pointer;
  transition: all 0.3s;
}

.cover-upload-area:hover {
  border-color: #1A5EB2;
  color: #1A5EB2;
}

.cover-preview {
  width: 120px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.upload-text {
  font-size: 14px;
  color: #606266;
}

.upload-text em {
  color: #1A5EB2;
  font-style: normal;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

/* 课件查看 */
.materials-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.material-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #E4E7ED;
  border-radius: 8px;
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
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.material-meta {
  font-size: 12px;
  color: #909399;
  display: flex;
  gap: 12px;
}
</style>

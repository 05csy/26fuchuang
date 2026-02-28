<template>
  <div class="course-create-page">
    <!-- 页面标题区 -->
    <div class="page-header">
      <el-button @click="goBack" circle class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
      <h2>{{ isEditMode ? '编辑课件' : '添加智课' }}</h2>
    </div>

    <!-- 步骤进度 -->
    <div class="steps-wrapper">
      <el-steps :active="0" finish-status="success" class="steps-nav" simple>
        <el-step title="上传资料" />
        <el-step title="知识结构" />
        <el-step title="编辑脚本" />
        <el-step title="生成视频" />
      </el-steps>
    </div>

    <!-- 表单内容 -->
    <el-card class="form-card" shadow="never">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="course-form"
        v-loading="loading"
      >
        <!-- 基本信息 -->
        <el-form-item label="智课名称" prop="title" class="form-item-large">
          <el-input
            v-model="formData.title"
            placeholder="请输入智课名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <!-- 课程简介 -->
        <el-form-item label="课程简介" prop="description" class="form-item-large">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入课程简介，介绍课程的主要内容和特点..."
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <!-- 封面上传 -->
        <el-form-item label="课程封面" prop="cover" class="form-item-large">
              <div class="cover-upload-wrapper">
                <div v-if="!formData.cover" class="cover-upload-box" @click="triggerCoverUpload">
                  <el-icon class="upload-icon"><Plus /></el-icon>
                  <span>上传封面</span>
                  <input
                    ref="coverUploadRef"
                    type="file"
                    accept="image/*"
                    style="display: none"
                    @change="handleCoverUpload"
                  />
                </div>
                <div v-else class="cover-preview-box">
                  <img :src="formData.cover" alt="封面" />
                  <el-button
                    :icon="Delete"
                    type="danger"
                    circle
                    size="small"
                    class="delete-btn"
                    @click="removeCover"
                  />
                </div>
              </div>
            </el-form-item>

        <!-- 文件上传 -->
        <el-form-item label="课程资料" class="form-item-large">
          <!-- 已有文件列表（编辑模式） -->
          <div v-if="isEditMode && existingFiles.length > 0" class="existing-files">
            <div class="existing-files-title">已有文件：</div>
            <div class="existing-files-list">
              <div v-for="file in existingFiles" :key="file.id" class="existing-file-item">
                <el-icon><Document /></el-icon>
                <span class="file-name">{{ file.name }}</span>
                <el-button type="danger" text size="small" @click="handleDeleteExistingFile(file.id)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </div>
            </div>
          </div>
          <!-- 上传新文件 -->
          <el-upload
            ref="uploadRef"
            v-model:file-list="fileList"
            :auto-upload="false"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :limit="10"
            multiple
            drag
            accept=".ppt,.pptx,.pdf,.doc,.docx"
            class="upload-area"
          >
            <el-icon class="upload-icon"><UploadFilled /></el-icon>
            <div class="upload-text">
              <p class="upload-tip">将文件拖到此处，或<em>点击上传</em></p>
              <p class="upload-desc">支持 PPT、PDF、Word，单个文件不超过 100MB，最多 10 个</p>
            </div>
          </el-upload>
        </el-form-item>

        <!-- 配置选项一行显示 -->
        <el-form-item label="视频配置" class="form-item-large">
          <div class="config-options">
            <div class="config-group">
              <span class="config-label">语速：</span>
              <el-radio-group v-model="formData.config.speed" size="small">
                <el-radio-button label="slow">慢速</el-radio-button>
                <el-radio-button label="standard">标准</el-radio-button>
                <el-radio-button label="fast">快速</el-radio-button>
              </el-radio-group>
            </div>
            <div class="config-group">
              <span class="config-label">语调：</span>
              <el-radio-group v-model="formData.config.tone" size="small">
                <el-radio-button label="formal">正式</el-radio-button>
                <el-radio-button label="friendly">亲切</el-radio-button>
                <el-radio-button label="passionate">激昂</el-radio-button>
              </el-radio-group>
            </div>
            <div class="config-group">
              <span class="config-label">配音：</span>
              <el-radio-group v-model="formData.config.voice" size="small">
                <el-radio-button label="male">男声</el-radio-button>
                <el-radio-button label="female">女声</el-radio-button>
              </el-radio-group>
            </div>
          </div>
        </el-form-item>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button @click="goBack">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ submitButtonText }}
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import api from '@/api'
import {
  ArrowLeft,
  Plus,
  Delete,
  UploadFilled,
  Document
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const courseStore = useCourseStore()

const formRef = ref(null)
const uploadRef = ref(null)
const coverUploadRef = ref(null)
const submitting = ref(false)
const loading = ref(false)

// 判断是否是编辑模式
const isEditMode = computed(() => !!route.params.id)
const courseId = computed(() => route.params.id)

// 提交按钮文字
const submitButtonText = computed(() => {
  return isEditMode.value ? '保存，继续制作' : '下一步：解析知识点'
})

// 表单数据
const formData = ref({
  title: '',
  description: '',
  cover: '',
  config: {
    speed: 'standard',
    tone: 'formal',
    voice: 'male'
  }
})

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入智课名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  description: [
    { max: 100, message: '课程简介不能超过 100 个字符', trigger: 'blur' }
  ],
  cover: [
    { required: true, message: '请上传课程封面', trigger: 'change' }
  ]
}

// 文件列表
const fileList = ref([])

// 已有文件列表（编辑模式）
const existingFiles = ref([])

// 触发封面上传
const triggerCoverUpload = () => {
  coverUploadRef.value.click()
}

// 处理封面上传
const handleCoverUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }

  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.warning('封面图片不能超过 5MB')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    formData.value.cover = e.target.result
  }
  reader.readAsDataURL(file)
}

// 移除封面
const removeCover = () => {
  formData.value.cover = ''
  if (coverUploadRef.value) {
    coverUploadRef.value.value = null
  }
}

// 文件选择变化
const handleFileChange = (file, files) => {
  const fileExtension = file.name.split('.').pop().toLowerCase()
  const validExtensions = ['ppt', 'pptx', 'pdf', 'doc', 'docx']

  if (!validExtensions.includes(fileExtension)) {
    ElMessage.warning(`文件 "${file.name}" 格式不支持`)
    return false
  }

  const maxSize = 100 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.warning(`文件 "${file.name}" 超过 100MB`)
    return false
  }

  return true
}

// 文件移除
const handleFileRemove = () => {
  // 自动处理
}

// 删除已有文件
const handleDeleteExistingFile = async (fileId) => {
  const result = await api.deleteSmartCourseFile(courseId.value, fileId)
  if (result.success) {
    // 从列表中移除
    const index = existingFiles.value.findIndex(f => f.id === fileId)
    if (index !== -1) {
      existingFiles.value.splice(index, 1)
    }
    ElMessage.success('文件已删除')
  } else {
    ElMessage.error(result.message || '删除失败')
  }
}

// 加载课程数据（编辑模式）
const loadCourseData = async () => {
  if (!isEditMode.value) return

  loading.value = true
  try {
    const result = await courseStore.fetchSmartCourseById(courseId.value)
    if (result.success && result.data) {
      const course = result.data
      formData.value.title = course.title || ''
      formData.value.description = course.description || ''
      formData.value.cover = course.cover || ''
      formData.value.config = course.videoConfig || {
        speed: 'standard',
        tone: 'formal',
        voice: 'male'
      }
      existingFiles.value = course.files || []
    }
  } catch (error) {
    ElMessage.error('加载课程数据失败')
  } finally {
    loading.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  // 检查是否有文件（新上传的或已有的）
  if (fileList.value.length === 0 && existingFiles.value.length === 0) {
    ElMessage.warning('请至少上传一个课件文件')
    return
  }

  submitting.value = true

  try {
    let result

    if (isEditMode.value) {
      // 编辑模式：更新课程
      result = await courseStore.updateSmartCourseData(courseId.value, {
        title: formData.value.title,
        description: formData.value.description,
        cover: formData.value.cover,
        videoConfig: formData.value.config
      })

      // 上传新文件
      if (fileList.value.length > 0) {
        await courseStore.uploadSmartCourseFiles(courseId.value, fileList.value.map(f => f.raw))
      }

      if (result.success) {
        ElMessage.success('保存成功')
        setTimeout(() => {
          // 跳转到知识结构编辑页面
          router.push(`/teacher/course/${courseId.value}/edit`)
        }, 500)
      }
    } else {
      // 创建模式
      result = await courseStore.createSmartCourse({
        title: formData.value.title,
        description: formData.value.description,
        cover: formData.value.cover,
        files: fileList.value.map(f => ({
          id: Date.now() + Math.random().toString(),
          name: f.name,
          type: f.name.split('.').pop(),
          size: f.size,
          uploadTime: new Date().toISOString()
        })),
        config: formData.value.config
      })

      if (result.success) {
        ElMessage.success('智课创建成功！正在解析知识点...')
        setTimeout(() => {
          router.push(`/teacher/course/${result.data.id}/edit`)
        }, 1000)
      }
    }
  } catch (error) {
    ElMessage.error(isEditMode.value ? '保存失败，请重试' : '创建失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 返回
const goBack = () => {
  router.push('/teacher/workspace')
}

// 页面加载时获取数据
onMounted(() => {
  loadCourseData()
})
</script>

<style scoped>
.course-create-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1A5EB2;
}

.back-btn {
  width: 36px;
  height: 36px;
}

.steps-wrapper {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.steps-nav {
  font-size: 13px;
}

.steps-nav :deep(.el-step__title) {
  font-size: 13px;
}

.form-card {
  border-radius: 8px;
}

.course-form {
  padding: 20px 0;
}

/* 大标签样式 */
.form-item-large :deep(.el-form-item__label) {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

/* 封面上传 */
.cover-upload-wrapper {
  display: flex;
  justify-content: flex-start;
}

.cover-upload-box {
  width: 160px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #f8f9fa;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cover-upload-box:hover {
  border-color: #1a5eb2;
  background: #f0f7ff;
}

.cover-upload-box .upload-icon {
  font-size: 24px;
  color: #909399;
}

.cover-upload-box span {
  font-size: 13px;
  color: #606266;
}

.cover-preview-box {
  position: relative;
  width: 160px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #e4e7ed;
}

.cover-preview-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #ffffff;
  border: 1px solid #f56c6c;
  z-index: 1;
}

.delete-btn:hover {
  background: #f56c6c;
  color: #ffffff;
}

/* 文件上传 */
.upload-area {
  width: 100%;
}

.upload-icon {
  font-size: 40px;
  color: #1A5EB2;
}

.upload-text {
  margin-top: 12px;
  text-align: center;
}

.upload-tip {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.upload-tip em {
  color: #1A5EB2;
  font-style: normal;
}

.upload-desc {
  margin: 4px 0 0 0;
  font-size: 12px;
  color: #909399;
}

/* 配置选项 */
.config-options {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.config-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.config-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

/* 操作按钮 */
.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid #f0f2f5;
}

/* 已有文件列表 */
.existing-files {
  margin-bottom: 16px;
}

.existing-files-title {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.existing-files-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.existing-file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #f5f7fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.existing-file-item .file-name {
  flex: 1;
  font-size: 14px;
  color: #303133;
}
</style>

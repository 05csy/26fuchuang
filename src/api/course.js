/**
 * 智课项目相关 API
 *
 * 本文件包含智课项目的 CRUD 操作：
 * - 获取智课列表
 * - 获取/创建/更新/删除智课
 * - 提交智课发布
 * - 上传文件
 * - 生成视频
 */

import {
  delay,
  generateId,
  COURSE_STATUS,
  mockSmartCourses,
  findCourseById,
  findCourseIndex,
  updateMockData
} from './mock'

// ==================== 智课项目 CRUD ====================

/**
 * 获取智课项目列表
 *
 * 返回所有智课项目的摘要信息，用于工作台展示
 *
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.courses: Array - 智课项目列表
 *   - data.total: number - 总数
 *
 * 后端接口示例：
 * GET /api/smart-courses
 */
export async function getSmartCourseList() {
  await delay()

  return {
    success: true,
    data: {
      courses: mockSmartCourses.map(course => ({
        id: course.id,
        title: course.title,
        cover: course.cover,
        description: course.description,
        status: course.status,
        filesCount: course.files?.length || 0,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt
      })),
      total: mockSmartCourses.length
    }
  }
}

/**
 * 根据ID获取智课项目详情
 *
 * 获取完整的智课项目数据，包括知识结构、脚本等
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data: Object - 智课项目详情
 *   - message: string - 错误信息
 *
 * 后端接口示例：
 * GET /api/smart-courses/:id
 */
export async function getSmartCourseById(courseId) {
  await delay()

  const course = findCourseById(courseId)

  if (!course) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 返回深拷贝，避免外部修改影响原始数据
  return {
    success: true,
    data: JSON.parse(JSON.stringify(course))
  }
}

/**
 * 创建新的智课项目
 *
 * 创建后状态为 draft（草稿）
 *
 * @param {Object} courseData - 智课项目数据
 * @param {string} courseData.title - 智课标题（必填）
 * @param {string} courseData.cover - 封面图片URL（必填）
 * @param {Array} courseData.files - 上传的文件列表（可选）
 * @param {Object} courseData.config - 视频配置（可选）
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *   - data: Object - 创建的智课项目
 *
 * 后端接口示例：
 * POST /api/smart-courses
 * Body: { title, cover, files, config }
 */
export async function createSmartCourse(courseData) {
  await delay()

  const newCourse = {
    id: generateId(),
    title: courseData.title || '未命名智课',
    cover: courseData.cover || 'https://via.placeholder.com/300x200/E4E7ED/606266?text=未命名',
    description: courseData.description || '',
    files: courseData.files || [],
    knowledgeTree: null,
    richScript: '',
    videoUrl: '',
    status: COURSE_STATUS.DRAFT,
    config: courseData.config || {
      speed: 'standard',
      tone: 'formal',
      voice: 'male'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  // 添加到列表开头（最新的显示在前面）
  mockSmartCourses.unshift(newCourse)

  return {
    success: true,
    message: '智课项目创建成功',
    data: { ...newCourse }
  }
}

/**
 * 更新智课项目
 *
 * 部分更新，只更新传入的字段
 *
 * @param {string} courseId - 智课项目ID
 * @param {Object} updates - 更新数据
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *   - data: Object - 更新后的智课项目
 *
 * 后端接口示例：
 * PUT /api/smart-courses/:id
 * Body: { title, knowledgeTree, richScript, ... }
 */
export async function updateSmartCourse(courseId, updates) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 合并更新数据
  mockSmartCourses[index] = {
    ...mockSmartCourses[index],
    ...updates,
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    message: '智课项目更新成功',
    data: { ...mockSmartCourses[index] }
  }
}

/**
 * 删除智课项目
 *
 * 删除后学生端将同步消失
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *
 * 后端接口示例：
 * DELETE /api/smart-courses/:id
 */
export async function deleteSmartCourse(courseId) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 从列表中移除
  mockSmartCourses.splice(index, 1)

  return {
    success: true,
    message: '智课项目已删除',
    data: {
      courseId,
      deletedAt: new Date().toISOString()
    }
  }
}

// ==================== 状态流转相关 ====================

/**
 * 提交智课发布
 *
 * 将智课状态从 draft/video_generating 改为 completed
 * 只有 completed 状态的智课才会显示给学生
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *   - data.submittedAt: string - 提交时间
 *
 * 后端接口示例：
 * POST /api/smart-courses/:id/submit
 */
export async function submitSmartCourse(courseId) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const course = mockSmartCourses[index]

  // 检查是否可以提交
  if (!course.videoUrl) {
    return {
      success: false,
      message: '请先生成视频',
      data: null
    }
  }

  // 更新状态
  mockSmartCourses[index] = {
    ...course,
    status: COURSE_STATUS.COMPLETED,
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    message: '智课已发布成功',
    data: {
      ...mockSmartCourses[index]
    }
  }
}

/**
 * 更新智课状态
 *
 * 用于在制作流程中推进状态
 *
 * @param {string} courseId - 智课项目ID
 * @param {string} newStatus - 新状态
 * @returns {Promise<Object>}
 *
 * 后端接口示例：
 * PUT /api/smart-courses/:id/status
 * Body: { status: 'knowledge_editing' }
 */
export async function updateCourseStatus(courseId, newStatus) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  mockSmartCourses[index].status = newStatus
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '状态更新成功',
    data: {
      id: courseId,
      status: newStatus,
      updatedAt: mockSmartCourses[index].updatedAt
    }
  }
}

// ==================== 文件上传 ====================

/**
 * 上传智课项目文件
 *
 * 支持多文件上传，上传后文件会添加到项目的 files 数组中
 *
 * @param {string} courseId - 智课项目ID
 * @param {Array<File>} files - 文件数组
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.files: Array - 新上传的文件信息
 *   - data.totalFiles: number - 项目总文件数
 *
 * 后端接口示例：
 * POST /api/smart-courses/:id/files
 * Content-Type: multipart/form-data
 */
export async function uploadSmartCourseFiles(courseId, files) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 构建文件信息
  const newFiles = files.map(file => ({
    id: generateId(),
    name: file.name,
    type: file.name.split('.').pop().toLowerCase(),
    size: file.size,
    uploadTime: new Date().toISOString()
  }))

  // 添加到项目
  mockSmartCourses[index].files = [
    ...(mockSmartCourses[index].files || []),
    ...newFiles
  ]
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: `成功上传 ${newFiles.length} 个文件`,
    data: {
      courseId,
      files: newFiles,
      totalFiles: mockSmartCourses[index].files.length
    }
  }
}

// ==================== 视频生成 ====================

/**
 * 根据脚本生成视频
 *
 * 这是智课制作流程的最后一步
 * 生成完成后状态会变为 video_generating，实际视频URL会通过轮询或WebSocket获取
 *
 * @param {string} courseId - 智课项目ID
 * @param {Object} config - 视频生成配置
 * @param {string} config.speed - 语速 ('slow' | 'standard' | 'fast')
 * @param {string} config.tone - 语调 ('formal' | 'friendly' | 'passionate')
 * @param {string} config.voice - 配音 ('male' | 'female')
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.videoUrl: string - 生成的视频URL
 *   - data.duration: number - 视频时长（秒）
 *
 * 后端接口示例：
 * POST /api/smart-courses/:id/generate-video
 * Body: { speed, tone, voice }
 */
export async function generateVideo(courseId, config) {
  await delay(2000) // 模拟较长的生成时间

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const course = mockSmartCourses[index]

  // 检查是否有脚本
  if (!course.richScript) {
    return {
      success: false,
      message: '请先编辑脚本',
      data: null
    }
  }

  // 更新视频URL和状态
  const videoUrl = `https://example.com/mock/videos/${courseId}.mp4`
  mockSmartCourses[index].videoUrl = videoUrl
  mockSmartCourses[index].config = { ...course.config, ...config }
  mockSmartCourses[index].status = COURSE_STATUS.VIDEO_GENERATING
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  // 模拟异步生成完成（实际项目中应该通过WebSocket或轮询）
  setTimeout(() => {
    const idx = findCourseIndex(courseId)
    if (idx !== -1) {
      mockSmartCourses[idx].status = COURSE_STATUS.COMPLETED
    }
  }, 1000)

  return {
    success: true,
    message: '视频生成成功',
    data: {
      courseId,
      videoUrl,
      duration: 1845,
      durationFormatted: '30:45',
      status: COURSE_STATUS.VIDEO_GENERATING,
      generatedAt: new Date().toISOString()
    }
  }
}

// 导出
export default {
  getSmartCourseList,
  getSmartCourseById,
  createSmartCourse,
  updateSmartCourse,
  deleteSmartCourse,
  submitSmartCourse,
  updateCourseStatus,
  uploadSmartCourseFiles,
  generateVideo
}

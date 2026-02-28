/**
 * ==================== 智课教育平台 - 统一 Mock API 层 ====================
 *
 * 本文件包含所有前端与后端交互的接口模拟
 * 使用 Promise 和 setTimeout 模拟异步请求和网络延迟
 *
 * 主要模块：
 * 1. 智课项目相关 API（核心业务）
 * 2. 文件管理 API
 * 3. 知识点管理 API
 * 4. 脚本管理 API
 * 5. 视频管理 API
 * 6. 统计看板 API
 * 7. AI 问答 API
 * 8. 学生学习相关 API
 */

// ==================== 常量定义 ====================

/**
 * 模拟网络延迟（毫秒）
 * 后端对接时可移除
 */
const MOCK_DELAY = 500

/**
 * 智课项目状态枚举
 * @description 定义智课项目在整个制作流程中的各种状态
 */
export const COURSE_STATUS = {
  /** 草稿状态 - 刚创建，未开始制作 */
  DRAFT: 'draft',
  /** 资料已上传 - 等待解析知识点 */
  UPLOADED: 'uploaded',
  /** 知识结构编辑中 */
  KNOWLEDGE_EDITING: 'knowledge_editing',
  /** 脚本编辑中 */
  SCRIPT_EDITING: 'script_editing',
  /** 已完成 - 视频已生成，可以发布 */
  COMPLETED: 'completed',
  /** 已发布 - 已发布给学生 */
  PUBLISHED: 'published'
}

/**
 * 智课制作步骤枚举
 * @description 定义智课制作的标准流程步骤，用于步骤导航和状态判断
 */
export const COURSE_STEPS = {
  /** 步骤1：上传资料 */
  UPLOAD: 0,
  /** 步骤2：编辑知识结构 */
  KNOWLEDGE: 1,
  /** 步骤3：编辑脚本 */
  SCRIPT: 2,
  /** 步骤4：生成视频 */
  VIDEO: 3
}

/**
 * 步骤状态枚举
 * @description 定义每个步骤的完成状态
 */
export const STEP_STATUS = {
  /** 等待中 - 前置步骤未完成 */
  WAITING: 'waiting',
  /** 进行中 */
  PROCESSING: 'processing',
  /** 已完成 */
  COMPLETED: 'completed'
}

/**
 * 节点类型枚举
 * @description 知识点树中的节点类型
 */
export const NODE_TYPES = {
  /** 章节 - 最上层节点 */
  CHAPTER: 'chapter',
  /** 知识点 - 中层节点 */
  KNOWLEDGE: 'knowledge',
  /** 要点 - 底层节点 */
  POINT: 'point',
  /** 示例 - 辅助说明节点 */
  EXAMPLE: 'example'
}

/**
 * 根据课程状态获取当前步骤
 * @param {string} status - 课程状态
 * @returns {number} 当前步骤索引
 */
export function getCurrentStepByStatus(status) {
  const statusStepMap = {
    [COURSE_STATUS.DRAFT]: COURSE_STEPS.UPLOAD,
    [COURSE_STATUS.UPLOADED]: COURSE_STEPS.KNOWLEDGE,
    [COURSE_STATUS.KNOWLEDGE_EDITING]: COURSE_STEPS.KNOWLEDGE,
    [COURSE_STATUS.SCRIPT_EDITING]: COURSE_STEPS.SCRIPT,
    [COURSE_STATUS.COMPLETED]: COURSE_STEPS.VIDEO,
    [COURSE_STATUS.PUBLISHED]: COURSE_STEPS.VIDEO
  }
  return statusStepMap[status] ?? COURSE_STEPS.UPLOAD
}

/**
 * 获取下一步建议操作
 * @param {string} status - 课程状态
 * @returns {string} 下一步操作描述
 */
export function getNextAction(status) {
  const actionMap = {
    [COURSE_STATUS.DRAFT]: '上传课程资料',
    [COURSE_STATUS.UPLOADED]: '编辑知识结构',
    [COURSE_STATUS.KNOWLEDGE_EDITING]: '继续编辑知识结构',
    [COURSE_STATUS.SCRIPT_EDITING]: '编辑课程脚本',
    [COURSE_STATUS.COMPLETED]: '查看或发布课程'
  }
  return actionMap[status] ?? '开始制作'
}

// ==================== 工具函数 ====================

/**
 * 模拟延迟工具函数
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise<void>}
 */
const delay = (ms = MOCK_DELAY) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2)

// ==================== 智课项目数据存储 ====================

/**
 * 模拟智课项目数据存储
 * @description 后端对接时替换为真实数据库
 */
let mockSmartCourses = [
  {
    id: 'smart_001',
    title: '深度学习基础入门',
    cover: '',
    description: '本课程系统介绍深度学习的核心概念和原理，包括神经网络基础、卷积神经网络(CNN)、循环神经网络(RNN)等内容。通过理论讲解与实践案例相结合，帮助学员快速掌握深度学习的关键技术，为后续深入学习打下坚实基础。',
    files: [
      { id: 'file_001', name: '神经网络基础.pptx', type: 'pptx', size: 2458624, uploadTime: '2025-02-15T10:20:00Z' },
      { id: 'file_002', name: '卷积神经网络详解.pdf', type: 'pdf', size: 1567890, uploadTime: '2025-02-15T10:25:00Z' }
    ],
    knowledgeTree: [
      {
        id: 'chapter_1',
        label: '第一章：神经网络基础',
        type: 'chapter',
        expanded: true,
        children: [
          {
            id: 'knowledge_1_1',
            label: '1.1 神经元模型',
            type: 'knowledge',
            expanded: true,
            children: [
              { id: 'point_1_1_1', label: 'M-P神经元模型', type: 'point', expanded: true, children: [] },
              { id: 'point_1_1_2', label: '激活函数的作用', type: 'point', expanded: true, children: [] }
            ]
          }
        ]
      }
    ],
    richScript: '',
    videoUrl: '',
    status: COURSE_STATUS.PUBLISHED,
    submittedAt: '2025-02-21T10:00:00Z',
    videoConfig: {
      speed: 'standard',
      tone: 'formal',
      voice: 'male'
    },
    stepCompletedAt: {
      upload: '2025-02-15T10:25:00Z',
      knowledge: '2025-02-16T14:30:00Z',
      script: '2025-02-18T16:00:00Z',
      video: '2025-02-20T10:00:00Z'
    },
    chapters: [
      {
        id: 'chapter_1',
        title: '第一章：神经网络基础',
        description: '介绍神经网络的基本概念和工作原理',
        startTime: 0,
        endTime: 180
      },
      {
        id: 'chapter_2',
        title: '第二章：卷积神经网络',
        description: '卷积层、池化层详解',
        startTime: 180,
        endTime: 420
      },
      {
        id: 'chapter_3',
        title: '第三章：循环神经网络',
        description: 'RNN原理与LSTM',
        startTime: 420,
        endTime: 580
      }
    ],
    createdAt: '2025-02-10T08:00:00Z',
    updatedAt: '2025-02-21T10:00:00Z'
  },
  {
    id: 'smart_002',
    title: 'Python数据分析实战',
    cover: '',
    description: '本课程专注于使用Python进行数据分析的实战技能培养，重点讲解Pandas和NumPy两大核心库的使用方法。课程从数据清洗、数据变换到数据可视化，全方位覆盖数据分析的完整流程，适合有Python基础的学员进阶学习。',
    files: [
      { id: 'file_003', name: 'Pandas基础教程.pptx', type: 'pptx', size: 3124567, uploadTime: '2025-02-18T14:30:00Z' }
    ],
    knowledgeTree: null,
    richScript: '',
    videoUrl: '',
    chapters: [
      {
        id: 'chapter_1',
        title: '第一章：NumPy基础',
        description: 'NumPy数组与基础操作',
        startTime: 0,
        endTime: 120
      },
      {
        id: 'chapter_2',
        title: '第二章：Pandas入门',
        description: 'DataFrame与Series操作',
        startTime: 120,
        endTime: 300
      }
    ],
    status: COURSE_STATUS.DRAFT,
    videoConfig: {
      speed: 'standard',
      tone: 'friendly',
      voice: 'female'
    },
    stepCompletedAt: {},
    createdAt: '2025-02-18T08:00:00Z',
    updatedAt: '2025-02-18T14:30:00Z'
  }
]

// ==================== 智课项目 API ====================

/**
 * 获取智课项目列表（教师端）
 * @returns {Promise<Object>} 返回智课项目列表
 *
 * @example
 * const result = await getSmartCourseList()
 * if (result.success) {
 *   console.log(result.data.courses)
 * }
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
        currentStep: getCurrentStepByStatus(course.status),
        nextAction: getNextAction(course.status),
        filesCount: course.files.length,
        hasVideo: !!course.videoUrl,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt
      })),
      total: mockSmartCourses.length
    }
  }
}

/**
 * 根据ID获取智课项目详情
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>} 返回智课项目详情
 *
 * @example
 * const result = await getSmartCourseById('smart_001')
 * if (result.success) {
 *   const course = result.data
 *   console.log(course.title, course.status)
 * }
 */
export async function getSmartCourseById(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)
  if (!course) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }
  return {
    success: true,
    data: {
      ...course,
      currentStep: getCurrentStepByStatus(course.status)
    }
  }
}

/**
 * 创建新的智课项目
 * @param {Object} courseData - 智课项目数据
 * @param {string} courseData.title - 智课标题
 * @param {string} [courseData.cover] - 封面图片URL
 * @param {Array} [courseData.files] - 上传的文件列表
 * @param {Object} [courseData.config] - 视频配置
 * @returns {Promise<Object>} 返回创建的智课项目
 *
 * @example
 * const result = await createSmartCourse({
 *   title: '深度学习入门',
 *   files: [{ name: '课件.pptx', size: 1024000 }]
 * })
 */
export async function createSmartCourse(courseData) {
  await delay()

  // 创建新项目
  const newCourse = {
    id: generateId(),
    title: courseData.title || '未命名智课',
    cover: courseData.cover || '',
    description: courseData.description || '',
    files: courseData.files || [],
    knowledgeTree: null,
    richScript: '',
    videoUrl: '',
    status: courseData.files?.length > 0 ? COURSE_STATUS.UPLOADED : COURSE_STATUS.DRAFT,
    videoConfig: courseData.config || {
      speed: 'standard',
      tone: 'formal',
      voice: 'male'
    },
    stepCompletedAt: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  mockSmartCourses.unshift(newCourse)

  return {
    success: true,
    message: '智课项目创建成功',
    data: { ...newCourse }
  }
}

/**
 * 更新智课项目基本信息
 * @param {string} courseId - 智课项目ID
 * @param {Object} updates - 更新数据
 * @returns {Promise<Object>} 返回更新结果
 *
 * @example
 * // 更新标题
 * await updateSmartCourse('smart_001', { title: '新标题' })
 */
export async function updateSmartCourse(courseId, updates) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 不允许直接更新的字段
  const protectedFields = ['id', 'createdAt']
  const filteredUpdates = { ...updates }
  protectedFields.forEach(field => delete filteredUpdates[field])

  mockSmartCourses[index] = {
    ...mockSmartCourses[index],
    ...filteredUpdates,
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    message: '智课项目更新成功',
    data: { ...mockSmartCourses[index] }
  }
}

/**
 * 更新智课项目状态
 * @param {string} courseId - 智课项目ID
 * @param {string} newStatus - 新状态（使用 COURSE_STATUS 枚举）
 * @param {string} [stepName] - 完成的步骤名称（用于记录完成时间）
 * @returns {Promise<Object>} 返回更新结果
 *
 * @example
 * // 完成知识结构编辑，进入脚本编辑阶段
 * await updateCourseStatus('smart_001', COURSE_STATUS.SCRIPT_EDITING, 'knowledge')
 */
export async function updateCourseStatus(courseId, newStatus, stepName) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const updates = {
    status: newStatus,
    updatedAt: new Date().toISOString()
  }

  // 记录步骤完成时间
  if (stepName) {
    updates.stepCompletedAt = {
      ...mockSmartCourses[index].stepCompletedAt,
      [stepName]: new Date().toISOString()
    }
  }

  // 如果撤回发布（从 published 变为 completed），清除 submittedAt
  if (newStatus === 'completed') {
    updates.submittedAt = null
  }

  mockSmartCourses[index] = {
    ...mockSmartCourses[index],
    ...updates
  }

  return {
    success: true,
    message: '状态更新成功',
    data: {
      id: courseId,
      status: newStatus,
      currentStep: getCurrentStepByStatus(newStatus),
      stepCompletedAt: updates.stepCompletedAt,
      submittedAt: mockSmartCourses[index].submittedAt
    }
  }
}

/**
 * 删除智课项目
 * @description 教师端删除后，学生端同步消失
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>} 返回删除结果
 */
export async function deleteSmartCourse(courseId) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  mockSmartCourses.splice(index, 1)

  return {
    success: true,
    message: '智课项目已删除',
    data: { courseId, deletedAt: new Date().toISOString() }
  }
}

/**
 * 提交智课（发布给学生）
 * @description 将智课状态改为已完成，学生端可见
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>} 返回提交结果
 */
export async function submitSmartCourse(courseId) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const course = mockSmartCourses[index]

  // Mock环境：视频URL由后端提供
  if (!course.videoUrl) {
    mockSmartCourses[index].videoUrl = ''
  }

  mockSmartCourses[index] = {
    ...mockSmartCourses[index],
    status: COURSE_STATUS.PUBLISHED,
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    message: '智课已发布成功',
    data: { ...mockSmartCourses[index] }
  }
}

// ==================== 文件管理 API ====================

/**
 * 上传智课项目文件
 * @param {string} courseId - 智课项目ID
 * @param {Array<File>} files - 文件数组
 * @returns {Promise<Object>} 返回上传结果
 *
 * @example
 * const input = document.querySelector('input[type="file"]')
 * const result = await uploadSmartCourseFiles('smart_001', input.files)
 */
export async function uploadSmartCourseFiles(courseId, files) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const newFiles = Array.from(files).map(file => ({
    id: generateId(),
    name: file.name,
    type: file.name.split('.').pop().toLowerCase(),
    size: file.size,
    uploadTime: new Date().toISOString()
  }))

  mockSmartCourses[index].files = [...mockSmartCourses[index].files, ...newFiles]

  // 上传文件后更新状态：从 draft/上传 状态变为知识结构编辑状态
  if (mockSmartCourses[index].status === COURSE_STATUS.DRAFT ||
      mockSmartCourses[index].status === COURSE_STATUS.UPLOADED) {
    mockSmartCourses[index].status = COURSE_STATUS.KNOWLEDGE_EDITING
  }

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

/**
 * 删除已上传的文件
 * @param {string} courseId - 智课项目ID
 * @param {string} fileId - 文件ID
 * @returns {Promise<Object>} 返回删除结果
 */
export async function deleteSmartCourseFile(courseId, fileId) {
  await delay()
  const courseIndex = mockSmartCourses.findIndex(c => c.id === courseId)

  if (courseIndex === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const fileIndex = mockSmartCourses[courseIndex].files.findIndex(f => f.id === fileId)

  if (fileIndex === -1) {
    return {
      success: false,
      message: '文件不存在',
      data: null
    }
  }

  mockSmartCourses[courseIndex].files.splice(fileIndex, 1)
  mockSmartCourses[courseIndex].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '文件已删除',
    data: { courseId, fileId }
  }
}

// ==================== 知识点管理 API ====================

/**
 * 获取知识点树数据
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回树形结构数据
 */
export async function getKnowledgeTree(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  return {
    success: true,
    data: {
      courseId,
      tree: course?.knowledgeTree || null,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * AI 解析知识点树
 * @description 根据上传的文件内容，AI自动生成知识点结构
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回生成的知识点树
 */
export async function parseKnowledgeTree(courseId) {
  await delay(1500) // 模拟AI解析耗时

  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 生成示例知识点树
  const knowledgeTree = [
    {
      id: 'chapter_1',
      label: '第一章：基础知识',
      type: 'chapter',
      expanded: true,
      children: [
        {
          id: 'knowledge_1_1',
          label: '1.1 核心概念',
          type: 'knowledge',
          expanded: true,
          children: [
            { id: 'point_1_1_1', label: '基本定义', type: 'point', expanded: true, children: [] },
            { id: 'point_1_1_2', label: '主要特点', type: 'point', expanded: true, children: [] }
          ]
        }
      ]
    }
  ]

  mockSmartCourses[index].knowledgeTree = knowledgeTree
  mockSmartCourses[index].status = COURSE_STATUS.KNOWLEDGE_EDITING
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '知识点解析成功',
    data: {
      courseId,
      tree: knowledgeTree,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 更新知识点树
 * @param {string} courseId - 课程ID
 * @param {Array} treeData - 新的树数据
 * @returns {Promise<Object>} 返回成功状态
 */
export async function updateKnowledgeTree(courseId, treeData) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  mockSmartCourses[index].knowledgeTree = treeData
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '知识点树更新成功',
    data: {
      courseId,
      updatedAt: new Date().toISOString(),
      nodeCount: JSON.stringify(treeData).length
    }
  }
}

/**
 * 确认知识结构，进入脚本编辑阶段
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回确认结果
 */
export async function confirmKnowledgeTree(courseId) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  if (!mockSmartCourses[index].knowledgeTree) {
    return {
      success: false,
      message: '请先编辑知识结构',
      data: null
    }
  }

  mockSmartCourses[index].status = COURSE_STATUS.SCRIPT_EDITING
  mockSmartCourses[index].stepCompletedAt = {
    ...mockSmartCourses[index].stepCompletedAt,
    knowledge: new Date().toISOString()
  }
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '知识结构已确认，可以开始编辑脚本',
    data: {
      courseId,
      status: COURSE_STATUS.SCRIPT_EDITING,
      nextStep: COURSE_STEPS.SCRIPT
    }
  }
}

// ==================== 脚本管理 API ====================

/**
 * 获取课程脚本
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回脚本内容
 */
export async function getScript(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  return {
    success: true,
    data: {
      courseId,
      script: course?.richScript || '',
      lastModified: course?.updatedAt || new Date().toISOString()
    }
  }
}

/**
 * AI 生成课程脚本
 * @description 根据知识点结构，AI自动生成讲解脚本
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回生成的脚本
 */
export async function generateScriptByAi(courseId) {
  await delay(2000) // 模拟AI生成耗时

  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const script = `<h2>课程脚本</h2>
<h3>第一章：基础知识</h3>
<h4>1.1 核心概念</h4>
<p>大家好，欢迎学习本课程。今天我们来讲解核心概念。</p>
<p><strong>基本定义</strong>：这是本节的重点内容，需要大家认真理解。</p>
<p><strong>主要特点</strong>：让我们深入了解其主要特点和应用场景。</p>
<hr>
<p><em>本脚本由智课AI自动生成，您可以在此基础上进行编辑和修改</em></p>`

  mockSmartCourses[index].richScript = script
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '脚本生成成功',
    data: {
      courseId,
      script,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 更新脚本
 * @param {string} courseId - 课程ID
 * @param {string} script - 新的脚本内容
 * @returns {Promise<Object>} 返回成功状态
 */
export async function updateScript(courseId, script) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  mockSmartCourses[index].richScript = script
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '脚本更新成功',
    data: {
      courseId,
      updatedAt: new Date().toISOString()
    }
  }
}

/**
 * 确认脚本，生成视频
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回确认结果
 */
export async function confirmScript(courseId) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  if (!mockSmartCourses[index].richScript) {
    return {
      success: false,
      message: '请先编辑课程脚本',
      data: null
    }
  }

  mockSmartCourses[index].status = COURSE_STATUS.COMPLETED
  mockSmartCourses[index].videoUrl = '' // 视频URL由后端返回
  mockSmartCourses[index].stepCompletedAt = {
    ...mockSmartCourses[index].stepCompletedAt,
    script: new Date().toISOString()
  }
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '脚本已确认，视频生成成功',
    data: {
      courseId,
      status: COURSE_STATUS.COMPLETED
    }
  }
}

// ==================== 视频管理 API ====================

/**
 * 生成视频
 * @description 根据脚本和配置生成课程视频
 * @param {string} courseId - 智课项目ID
 * @param {Object} config - 视频生成配置
 * @returns {Promise<Object>} 返回生成结果
 */
export async function generateVideoFromScript(courseId, config) {
  await delay(3000) // 模拟视频生成耗时

  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const videoUrl = '' // 后端会返回真实视频URL
  mockSmartCourses[index].videoConfig = { ...mockSmartCourses[index].videoConfig, ...config }
  mockSmartCourses[index].status = COURSE_STATUS.COMPLETED
  mockSmartCourses[index].stepCompletedAt = {
    ...mockSmartCourses[index].stepCompletedAt,
    video: new Date().toISOString()
  }
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '视频生成成功',
    data: {
      courseId,
      videoUrl,
      duration: 1845,
      durationFormatted: '30:45',
      status: COURSE_STATUS.COMPLETED,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 获取智课视频预览信息
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回视频预览信息
 */
export async function getVideoPreview(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  if (!course || !course.videoUrl) {
    return {
      success: false,
      message: '视频不存在或未生成',
      data: null
    }
  }

  return {
    success: true,
    data: {
      courseId,
      videoUrl: course.videoUrl,
      thumbnailUrl: course.cover,
      duration: 1845,
      durationFormatted: '30:45',
      status: 'completed',
      chapters: course.chapters || [],
      createdAt: new Date().toISOString()
    }
  }
}

// ==================== 课程目录 API ====================

/**
 * 获取教师端课程目录（包含所有章节，包括未发布的）
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回课程目录数据
 */
export async function getTeacherCourseChapters(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  if (!course) {
    return {
      success: false,
      message: '课程不存在',
      data: null
    }
  }

  // 如果课程没有目录数据，返回空数组
  if (!course.chapters || course.chapters.length === 0) {
    return {
      success: true,
      data: {
        courseId,
        chapters: []
      }
    }
  }

  return {
    success: true,
    data: {
      courseId,
      chapters: course.chapters
    }
  }
}

/**
 * 获取学生端课程目录（只包含已发布课程的章节）
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回课程目录数据
 */
export async function getStudentCourseChapters(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  if (!course) {
    return {
      success: false,
      message: '课程不存在',
      data: null
    }
  }

  // 只有已发布的课程才有目录
  if (course.status !== COURSE_STATUS.PUBLISHED) {
    return {
      success: false,
      message: '课程尚未发布',
      data: null
    }
  }

  // 如果课程没有目录数据，返回空数组
  if (!course.chapters || course.chapters.length === 0) {
    return {
      success: true,
      data: {
        courseId,
        chapters: []
      }
    }
  }

  return {
    success: true,
    data: {
      courseId,
      chapters: course.chapters
    }
  }
}

/**
 * 更新视频配置
 * @param {string} courseId - 课程ID
 * @param {Object} config - 配置对象
 * @returns {Promise<Object>} 返回更新结果
 */
export async function updateVideoConfig(courseId, config) {
  await delay()
  const index = mockSmartCourses.findIndex(c => c.id === courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  mockSmartCourses[index].videoConfig = {
    ...mockSmartCourses[index].videoConfig,
    ...config
  }
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '配置更新成功',
    data: {
      courseId,
      config: mockSmartCourses[index].videoConfig
    }
  }
}

// ==================== 统计看板 API ====================

/**
 * 获取教师端整体统计看板数据（所有课程汇总）
 * @returns {Promise<Object>} 返回统计数据
 */
export async function getAllCoursesDashboard() {
  await delay()
  return {
    success: true,
    data: {
      // 整体概览
      overview: {
        totalCourses: mockSmartCourses.length,
        publishedCourses: mockSmartCourses.filter(c => c.status === COURSE_STATUS.COMPLETED).length,
        totalStudents: 1256,
        activeStudents: 892,
        totalQuestions: 3248,
        avgCompletionRate: 62.5
      },
      // 各课程数据
      courses: mockSmartCourses.map(course => ({
        id: course.id,
        title: course.title,
        cover: course.cover,
        status: course.status,
        students: Math.floor(Math.random() * 500) + 50,
        questions: Math.floor(Math.random() * 500),
        avgProgress: Math.floor(Math.random() * 40) + 60
      })),
      // 问题趋势（所有课程汇总）
      questionTrend: {
        dates: ['2-20', '2-21', '2-22', '2-23', '2-24', '2-25', '2-26'],
        values: [145, 182, 168, 201, 256, 298, 242]
      },
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 获取单个课程的统计看板数据
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回统计数据
 */
export async function getDashboardData(courseId) {
  await delay()
  const course = mockSmartCourses.find(c => c.id === courseId)

  if (!course) {
    return {
      success: false,
      message: '课程不存在',
      data: null
    }
  }

  // 只有已发布的课程才有学情统计数据
  if (course.status !== COURSE_STATUS.PUBLISHED) {
    return {
      success: true,
      data: {
        courseId,
        courseTitle: course.title,
        // 新发布的课程，暂无数据
        wordCloud: [],
        questionTrend: {
          dates: [],
          values: []
        },
        knowledgeHeatmap: [],
        overview: {
          totalStudents: 0,
          activeStudents: 0,
          totalQuestions: 0,
          avgProgress: 0,
          completionRate: 0
        },
        hasData: false,
        message: '课程暂无学习数据',
        generatedAt: new Date().toISOString()
      }
    }
  }

  // 已发布的课程返回模拟统计数据
  return {
    success: true,
    data: {
      courseId,
      courseTitle: course.title,
      // 词云数据
      wordCloud: [
        { word: '神经网络', weight: 100 },
        { word: '梯度下降', weight: 95 },
        { word: '卷积', weight: 90 },
        { word: '激活函数', weight: 85 },
        { word: '反向传播', weight: 82 },
        { word: '损失函数', weight: 75 },
        { word: '优化器', weight: 70 }
      ],
      // 问题趋势
      questionTrend: {
        dates: ['2-20', '2-21', '2-22', '2-23', '2-24', '2-25', '2-26'],
        values: [45, 62, 58, 71, 89, 95, 82]
      },
      // 知识点热度
      knowledgeHeatmap: [
        { knowledgeId: 'k_1', name: '神经元模型', heat: 95, questions: 128 },
        { knowledgeId: 'k_2', name: '前向传播', heat: 72, questions: 85 },
        { knowledgeId: 'k_3', name: '激活函数', heat: 88, questions: 156 },
        { knowledgeId: 'k_4', name: '反向传播', heat: 65, questions: 72 }
      ],
      // 概览
      overview: {
        totalStudents: 328,
        activeStudents: 285,
        totalQuestions: 826,
        avgProgress: 68.5,
        completionRate: 45.2
      },
      hasData: true,
      generatedAt: new Date().toISOString()
    }
  }
}

// ==================== AI 问答 API ====================

/**
 * 模拟AI问答
 * @param {string} question - 用户问题
 * @param {string} [context] - 上下文信息
 * @returns {Promise<Object>} 返回回答
 */
export async function askAiQuestion(question, context = '') {
  await delay(800)

  let answer = ''
  let exercise = null

  const lowerQuestion = question.toLowerCase()

  if (lowerQuestion.includes('例子') || lowerQuestion.includes('example')) {
    answer = '好的，我来为您补充一个例子。\n\n**示例**：这是一个很好的学习案例，可以帮助您更好地理解这个概念。'
  } else if (lowerQuestion.includes('不清楚') || lowerQuestion.includes('不明白')) {
    answer = '我来用更简单的方式解释这个概念。\n\n核心要点是：这个概念描述了一个重要的原理，理解它对后续学习很关键。'
    exercise = {
      question: '【巩固练习】以下关于该知识点的描述，正确的是：',
      options: ['A. 选项A', 'B. 选项B', 'C. 选项C', 'D. 选项D'],
      correctAnswer: 'C',
      explanation: '正确答案是C。这是一个重要概念。'
    }
  } else {
    answer = `感谢您的问题："${question}"\n\n根据当前课程的上下文，这是一个很好的问题。${context ? '\n\n相关上下文：' + context : ''}`
  }

  return {
    success: true,
    data: {
      answer,
      exercise,
      timestamp: new Date().toISOString()
    }
  }
}

// ==================== 学生学习相关 API ====================

/**
 * 获取学生学习进度
 * @param {string} userId - 用户ID
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回学习进度数据
 */
export async function getStudentProgress(userId, courseId) {
  await delay()
  return {
    success: true,
    data: {
      userId,
      courseId,
      overallProgress: 68.5,
      remainingTime: 582,
      remainingTimeFormatted: '09:42',
      totalDuration: 1845,
      totalDurationFormatted: '30:45',
      completedChapters: ['chapter_1'],
      currentChapter: 'chapter_2',
      knowledgeMastery: [
        { knowledgeId: 'k_1', name: '神经元模型', status: 'mastered', confidence: 95 },
        { knowledgeId: 'k_2', name: '前向传播', status: 'learning', confidence: 72 }
      ],
      stats: {
        totalWatchTime: 1263,
        watchTimeFormatted: '21:03',
        questionsAsked: 12,
        notesCount: 5,
        lastStudyTime: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    }
  }
}

/**
 * 获取学生历史提问记录
 * @param {string} userId - 用户ID
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回提问历史
 */
export async function getQaHistory(userId, courseId) {
  await delay()
  return {
    success: true,
    data: {
      userId,
      courseId,
      history: [
        {
          id: 'qa_001',
          question: '什么是神经网络？',
          answer: '神经网络是一种模仿生物神经系统的计算模型...',
          timestamp: new Date().toISOString(),
          chapterId: 'chapter_1'
        }
      ],
      total: 1,
      updatedAt: new Date().toISOString()
    }
  }
}

/**
 * 添加笔记
 * @param {string} userId - 用户ID
 * @param {string} courseId - 课程ID
 * @param {Object} note - 笔记内容
 * @returns {Promise<Object>} 返回添加结果
 */
export async function addNote(userId, courseId, note) {
  await delay()
  return {
    success: true,
    message: '笔记添加成功',
    data: {
      noteId: generateId(),
      userId,
      courseId,
      content: note.content,
      timestamp: new Date().toISOString(),
      chapterId: note.chapterId || null,
      videoTime: note.videoTime || 0
    }
  }
}

/**
 * 根据知识点关键词获取练习题
 * @param {string} keyword - 知识点关键词
 * @returns {Promise<Object>} 返回练习题
 */
export async function getExercises(keyword) {
  await delay()
  return {
    success: true,
    data: {
      keyword,
      exercise: {
        question: '【练习题】以下关于该知识点的描述，正确的是：',
        options: ['A. 选项A描述', 'B. 选项B描述', 'C. 选项C描述', 'D. 选项D描述'],
        correctAnswer: 'C',
        explanation: '正确答案是C。详细解释...'
      },
      timestamp: new Date().toISOString()
    }
  }
}

// ==================== 旧版兼容 API（逐步废弃）===================

/**
 * 上传课件文件
 * @deprecated 请使用 uploadSmartCourseFiles
 */
export async function uploadFile(file) {
  return uploadSmartCourseFiles('default', [file])
}

/**
 * 获取课程列表
 * @deprecated 请使用 getSmartCourseList
 */
export async function getCourseList() {
  return getSmartCourseList()
}

/**
 * 获取课程资料列表
 * @deprecated 请通过 getSmartCourseById 获取文件列表
 */
export async function getCourseMaterials(courseId) {
  const result = await getSmartCourseById(courseId)
  if (!result.success) return result

  return {
    success: true,
    data: {
      courseId,
      materials: result.data.files,
      total: result.data.files.length
    }
  }
}

/**
 * 提交智课模板配置
 * @deprecated 请使用 updateVideoConfig
 */
export async function submitCourseConfig(courseId, config) {
  return updateVideoConfig(courseId, config)
}

// ==================== 导出 ====================

export default {
  // 常量
  COURSE_STATUS,
  COURSE_STEPS,
  STEP_STATUS,
  NODE_TYPES,
  getCurrentStepByStatus,
  getNextAction,

  // 智课项目 API
  getSmartCourseList,
  getSmartCourseById,
  createSmartCourse,
  updateSmartCourse,
  updateCourseStatus,
  deleteSmartCourse,
  submitSmartCourse,

  // 文件管理 API
  uploadSmartCourseFiles,
  deleteSmartCourseFile,

  // 知识点管理 API
  getKnowledgeTree,
  parseKnowledgeTree,
  updateKnowledgeTree,
  confirmKnowledgeTree,

  // 脚本管理 API
  getScript,
  generateScriptByAi,
  updateScript,
  confirmScript,

  // 视频管理 API
  generateVideoFromScript,
  getVideoPreview,
  updateVideoConfig,

  // 课程目录 API
  getTeacherCourseChapters,
  getStudentCourseChapters,

  // 统计看板 API
  getAllCoursesDashboard,
  getDashboardData,

  // AI 问答 API
  askAiQuestion,

  // 学生学习 API
  getStudentProgress,
  getQaHistory,
  addNote,
  getExercises,

  // 旧版兼容（逐步废弃）
  uploadFile,
  getCourseList,
  getCourseMaterials,
  submitCourseConfig
}

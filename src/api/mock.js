/**
 * Mock 数据和工具函数
 *
 * 本文件包含：
 * 1. 模拟网络延迟工具
 * 2. ID生成工具
 * 3. 智课项目状态枚举
 * 4. 模拟数据存储
 */

// ==================== 工具函数 ====================

/**
 * 模拟网络延迟（毫秒）
 * 后端接入时，此配置可移除
 */
const MOCK_DELAY = 500

/**
 * 模拟延迟工具函数
 * @param {number} ms - 延迟毫秒数，默认使用 MOCK_DELAY
 * @returns {Promise<void>}
 */
export const delay = (ms = MOCK_DELAY) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 生成唯一ID
 * 使用时间戳 + 随机字符串确保唯一性
 * @returns {string} 唯一ID
 */
export const generateId = () => {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 11)
  return `${timestamp}_${random}`
}

// ==================== 智课状态枚举 ====================

/**
 * 智课项目状态枚举
 *
 * 状态流转：
 * draft → knowledge_editing → script_editing → video_generating → completed
 *
 * 各状态说明：
 * - draft: 草稿，刚创建，已上传资料
 * - knowledge_editing: 知识结构编辑中
 * - script_editing: 脚本编辑中
 * - video_generating: 视频生成中
 * - completed: 已完成，可发布给学生
 */
export const COURSE_STATUS = {
  DRAFT: 'draft',                           // 草稿
  KNOWLEDGE_EDITING: 'knowledge_editing',   // 知识结构编辑中
  SCRIPT_EDITING: 'script_editing',         // 脚本编辑中
  VIDEO_GENERATING: 'video_generating',     // 视频生成中
  COMPLETED: 'completed'                    // 已完成
}

/**
 * 获取状态显示文本
 * @param {string} status - 状态值
 * @returns {string} 状态显示文本
 */
export const getStatusText = (status) => {
  const statusMap = {
    [COURSE_STATUS.DRAFT]: '草稿',
    [COURSE_STATUS.KNOWLEDGE_EDITING]: '知识结构编辑中',
    [COURSE_STATUS.SCRIPT_EDITING]: '脚本编辑中',
    [COURSE_STATUS.VIDEO_GENERATING]: '视频生成中',
    [COURSE_STATUS.COMPLETED]: '已完成'
  }
  return statusMap[status] || '未知状态'
}

/**
 * 获取状态对应的步骤索引
 * @param {string} status - 状态值
 * @returns {number} 步骤索引 (0-3)
 */
export const getStatusStep = (status) => {
  const stepMap = {
    [COURSE_STATUS.DRAFT]: 0,
    [COURSE_STATUS.KNOWLEDGE_EDITING]: 1,
    [COURSE_STATUS.SCRIPT_EDITING]: 2,
    [COURSE_STATUS.VIDEO_GENERATING]: 3,
    [COURSE_STATUS.COMPLETED]: 3
  }
  return stepMap[status] ?? 0
}

// ==================== 智课项目数据存储 ====================

/**
 * 模拟智课项目数据库
 *
 * 数据结构说明：
 * {
 *   id: string,              // 智课项目ID
 *   title: string,           // 智课标题
 *   cover: string,           // 封面图片URL
 *   description: string,     // 描述
 *   files: Array,            // 上传的文件列表
 *   knowledgeTree: Object,   // 知识结构树
 *   richScript: string,      // 富文本脚本内容
 *   videoUrl: string,        // 生成的视频URL
 *   status: string,          // 当前状态
 *   config: Object,          // 视频配置（语速、语调、配音）
 *   createdAt: string,       // 创建时间
 *   updatedAt: string,       // 更新时间
 *   submittedAt: string      // 提交时间（可选）
 * }
 */
export let mockSmartCourses = [
  {
    id: 'smart_001',
    title: '深度学习基础入门',
    cover: 'https://via.placeholder.com/300x200/5B8DEF/FFFFFF?text=深度学习',
    description: '介绍神经网络、卷积网络、循环网络等核心概念',
    files: [
      {
        id: 'file_001',
        name: '神经网络基础.pptx',
        type: 'pptx',
        size: 2458624,
        uploadTime: '2025-02-15T10:20:00Z'
      },
      {
        id: 'file_002',
        name: '卷积神经网络详解.pdf',
        type: 'pdf',
        size: 1567890,
        uploadTime: '2025-02-15T10:25:00Z'
      }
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
    richScript: '<h2>深度学习基础入门</h2><p>大家好，今天我们要学习...</p>',
    videoUrl: 'https://example.com/mock/videos/smart_001.mp4',
    status: COURSE_STATUS.COMPLETED,
    config: {
      speed: 'standard',
      tone: 'formal',
      voice: 'male'
    },
    createdAt: '2025-02-10T08:00:00Z',
    updatedAt: '2025-02-20T16:30:00Z',
    submittedAt: '2025-02-20T16:30:00Z'
  },
  {
    id: 'smart_002',
    title: 'Python数据分析实战',
    cover: 'https://via.placeholder.com/300x200/52C41A/FFFFFF?text=Python数据分析',
    description: '使用Pandas和NumPy进行数据处理与分析',
    files: [
      {
        id: 'file_003',
        name: 'Pandas基础教程.pptx',
        type: 'pptx',
        size: 3124567,
        uploadTime: '2025-02-18T14:30:00Z'
      }
    ],
    knowledgeTree: null,
    richScript: '',
    videoUrl: '',
    status: COURSE_STATUS.DRAFT,
    config: {
      speed: 'standard',
      tone: 'friendly',
      voice: 'female'
    },
    createdAt: '2025-02-18T08:00:00Z',
    updatedAt: '2025-02-18T14:30:00Z'
  }
]

/**
 * 更新模拟数据（用于测试）
 * @param {Array} newData - 新的数据数组
 */
export const updateMockData = (newData) => {
  mockSmartCourses = newData
}

/**
 * 根据ID查找智课项目
 * @param {string} courseId - 智课项目ID
 * @returns {Object|null} 智课项目对象或null
 */
export const findCourseById = (courseId) => {
  return mockSmartCourses.find(c => c.id === courseId) || null
}

/**
 * 根据ID查找智课项目索引
 * @param {string} courseId - 智课项目ID
 * @returns {number} 索引，-1表示未找到
 */
export const findCourseIndex = (courseId) => {
  return mockSmartCourses.findIndex(c => c.id === courseId)
}

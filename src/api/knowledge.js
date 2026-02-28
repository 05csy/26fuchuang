/**
 * 知识结构相关 API
 *
 * 本文件包含知识结构的操作：
 * - 获取知识点树
 * - 更新知识点树
 * - AI生成知识点树
 */

import { delay, generateId, findCourseIndex, mockSmartCourses } from './mock'

/**
 * 默认知识结构模板
 * 用于新创建的智课项目
 */
const DEFAULT_KNOWLEDGE_TREE = [
  {
    id: 'chapter_1',
    label: '第一章：请输入章节名称',
    type: 'chapter',
    expanded: true,
    children: [
      {
        id: 'knowledge_1_1',
        label: '1.1 知识点名称',
        type: 'knowledge',
        expanded: true,
        children: [
          { id: 'point_1_1_1', label: '要点1', type: 'point', expanded: true, children: [] },
          { id: 'point_1_1_2', label: '要点2', type: 'point', expanded: true, children: [] }
        ]
      }
    ]
  }
]

// ==================== 知识点树操作 ====================

/**
 * 获取知识点树
 *
 * 获取指定智课项目的知识点结构树
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.tree: Array - 知识点树数据
 *
 * 后端接口示例：
 * GET /api/smart-courses/:id/knowledge-tree
 */
export async function getKnowledgeTree(courseId) {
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

  return {
    success: true,
    data: {
      courseId,
      tree: course.knowledgeTree || null,
      updatedAt: course.updatedAt
    }
  }
}

/**
 * 更新知识点树
 *
 * 保存编辑后的知识点结构
 *
 * @param {string} courseId - 智课项目ID
 * @param {Array} treeData - 新的知识点树数据
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *
 * 后端接口示例：
 * PUT /api/smart-courses/:id/knowledge-tree
 * Body: { tree: [...] }
 */
export async function updateKnowledgeTree(courseId, treeData) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 更新知识点树
  mockSmartCourses[index].knowledgeTree = treeData
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  // 计算节点数量
  const countNodes = (nodes) => {
    let count = 0
    nodes.forEach(node => {
      count++
      if (node.children && node.children.length > 0) {
        count += countNodes(node.children)
      }
    })
    return count
  }

  const nodeCount = treeData ? countNodes(treeData) : 0

  return {
    success: true,
    message: '知识点结构保存成功',
    data: {
      courseId,
      nodeCount,
      updatedAt: mockSmartCourses[index].updatedAt
    }
  }
}

/**
 * AI生成知识点树
 *
 * 根据上传的文件内容，AI自动生成知识点结构
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.tree: Array - 生成的知识点树
 *
 * 后端接口示例：
 * POST /api/smart-courses/:id/generate-knowledge
 */
export async function generateKnowledgeTree(courseId) {
  await delay(1500) // AI生成需要更长时间

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const course = mockSmartCourses[index]

  // 检查是否有上传文件
  if (!course.files || course.files.length === 0) {
    return {
      success: false,
      message: '请先上传课程资料',
      data: null
    }
  }

  // 模拟AI生成的知识点树
  const generatedTree = [
    {
      id: generateId(),
      label: '第一章：基础概念',
      type: 'chapter',
      expanded: true,
      children: [
        {
          id: generateId(),
          label: '1.1 核心定义',
          type: 'knowledge',
          expanded: true,
          children: [
            { id: generateId(), label: '基本概念解释', type: 'point', expanded: true, children: [] },
            { id: generateId(), label: '关键术语', type: 'point', expanded: true, children: [] },
            { id: generateId(), label: '示例说明', type: 'example', expanded: true, children: [] }
          ]
        },
        {
          id: generateId(),
          label: '1.2 发展历程',
          type: 'knowledge',
          expanded: true,
          children: [
            { id: generateId(), label: '起源与背景', type: 'point', expanded: true, children: [] },
            { id: generateId(), label: '重要里程碑', type: 'point', expanded: true, children: [] }
          ]
        }
      ]
    },
    {
      id: generateId(),
      label: '第二章：核心原理',
      type: 'chapter',
      expanded: true,
      children: [
        {
          id: generateId(),
          label: '2.1 工作机制',
          type: 'knowledge',
          expanded: true,
          children: [
            { id: generateId(), label: '原理说明', type: 'point', expanded: true, children: [] },
            { id: generateId(), label: '流程图解', type: 'example', expanded: true, children: [] }
          ]
        },
        {
          id: generateId(),
          label: '2.2 关键技术',
          type: 'knowledge',
          expanded: true,
          children: [
            { id: generateId(), label: '技术要点1', type: 'point', expanded: true, children: [] },
            { id: generateId(), label: '技术要点2', type: 'point', expanded: true, children: [] }
          ]
        }
      ]
    }
  ]

  // 保存生成的知识点树
  mockSmartCourses[index].knowledgeTree = generatedTree
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '知识点结构生成成功',
    data: {
      courseId,
      tree: generatedTree,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 获取默认知识点模板
 *
 * 返回一个空的知识点结构模板，供用户手动创建使用
 *
 * @returns {Object}
 */
export function getDefaultKnowledgeTemplate() {
  return JSON.parse(JSON.stringify(DEFAULT_KNOWLEDGE_TREE))
}

// 导出
export default {
  getKnowledgeTree,
  updateKnowledgeTree,
  generateKnowledgeTree,
  getDefaultKnowledgeTemplate
}

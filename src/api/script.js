/**
 * 脚本相关 API
 *
 * 本文件包含脚本的操作：
 * - 获取脚本
 * - 更新脚本
 * - AI生成/重新生成脚本
 */

import { delay, findCourseIndex, mockSmartCourses } from './mock'

/**
 * 默认脚本模板
 */
const DEFAULT_SCRIPT = `<h2>课程标题</h2>
<p>大家好，欢迎学习本课程。</p>
<h3>第一章</h3>
<p>本章将介绍...</p>
<p><em>本脚本由智课AI生成，您可以在此基础上编辑修改</em></p>`

// ==================== 脚本操作 ====================

/**
 * 获取脚本内容
 *
 * 获取指定智课项目的脚本内容（富文本格式）
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.script: string - 脚本内容（HTML格式）
 *   - data.title: string - 课程标题
 *   - data.wordCount: number - 字数统计
 *
 * 后端接口示例：
 * GET /api/smart-courses/:id/script
 */
export async function getScript(courseId) {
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
      title: course.title,
      script: course.richScript || DEFAULT_SCRIPT,
      wordCount: course.richScript ? course.richScript.length : 0,
      lastModified: course.updatedAt
    }
  }
}

/**
 * 更新脚本内容
 *
 * 保存编辑后的脚本
 *
 * @param {string} courseId - 智课项目ID
 * @param {string} script - 新的脚本内容（HTML格式）
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - message: string - 提示信息
 *
 * 后端接口示例：
 * PUT /api/smart-courses/:id/script
 * Body: { script: '<html>...' }
 */
export async function updateScript(courseId, script) {
  await delay()

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  // 更新脚本
  mockSmartCourses[index].richScript = script
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '脚本保存成功',
    data: {
      courseId,
      wordCount: script.length,
      updatedAt: mockSmartCourses[index].updatedAt
    }
  }
}

/**
 * AI生成脚本
 *
 * 根据知识点结构自动生成课程脚本
 *
 * @param {string} courseId - 智课项目ID
 * @returns {Promise<Object>}
 *   - success: boolean - 是否成功
 *   - data.script: string - 生成的脚本内容
 *
 * 后端接口示例：
 * POST /api/smart-courses/:id/generate-script
 */
export async function generateScript(courseId) {
  await delay(2000) // AI生成需要更长时间

  const index = findCourseIndex(courseId)

  if (index === -1) {
    return {
      success: false,
      message: '智课项目不存在',
      data: null
    }
  }

  const course = mockSmartCourses[index]

  // 检查是否有知识点结构
  if (!course.knowledgeTree || course.knowledgeTree.length === 0) {
    return {
      success: false,
      message: '请先编辑知识结构',
      data: null
    }
  }

  // 根据知识点树生成脚本
  const generatedScript = generateScriptFromTree(course.title, course.knowledgeTree)

  // 保存生成的脚本
  mockSmartCourses[index].richScript = generatedScript
  mockSmartCourses[index].updatedAt = new Date().toISOString()

  return {
    success: true,
    message: '脚本生成成功',
    data: {
      courseId,
      script: generatedScript,
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 根据知识点树生成脚本内容（辅助函数）
 *
 * @param {string} title - 课程标题
 * @param {Array} tree - 知识点树
 * @returns {string} 生成的HTML脚本
 */
function generateScriptFromTree(title, tree) {
  let script = `<h2>${title}</h2>\n`
  script += `<p>大家好，欢迎学习《${title}》。本课程将为您系统讲解相关知识点。</p>\n`

  // 遍历章节
  tree.forEach((chapter, chapterIndex) => {
    script += `<h3>${chapter.label}</h3>\n`
    script += `<p>本章将介绍${chapter.label.replace(/第.章：/, '')}的相关内容。</p>\n`

    // 遍历知识点
    if (chapter.children && chapter.children.length > 0) {
      chapter.children.forEach((knowledge) => {
        script += `<h4>${knowledge.label}</h4>\n`
        script += `<p>让我们来学习${knowledge.label.replace(/^\d+\.\d+\s*/, '')}。</p>\n`

        // 遍历要点
        if (knowledge.children && knowledge.children.length > 0) {
          knowledge.children.forEach((item) => {
            if (item.type === 'point') {
              script += `<p><strong>${item.label}</strong>：这是关于${item.label}的详细说明。</p>\n`
            } else if (item.type === 'example') {
              script += `<p><em>示例：${item.label}</em></p>\n`
            }
          })
        }
        script += '<br/>\n'
      })
    }

    // 章节小结
    script += `<p>以上就是${chapter.label.replace(/第.章：/, '')}的主要内容，让我们进入下一章的学习。</p>\n`
  })

  // 结尾
  script += `<hr/>\n`
  script += `<p>恭喜您完成了《${title}》的学习！希望本课程对您有所帮助。</p>\n`
  script += `<p><em>本脚本由智课AI自动生成，您可以在此基础上进行编辑和修改</em></p>`

  return script
}

// 导出
export default {
  getScript,
  updateScript,
  generateScript
}

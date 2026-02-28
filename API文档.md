# 智课教育平台 - 前端 API 接口文档

## 目录

- [概述](#概述)
- [常量定义](#常量定义)
- [智课项目 API](#智课项目-api)
- [文件管理 API](#文件管理-api)
- [知识点管理 API](#知识点管理-api)
- [脚本管理 API](#脚本管理-api)
- [视频管理 API](#视频管理-api)
- [统计看板 API](#统计看板-api)
- [AI 问答 API](#ai-问答-api)
- [学生学习 API](#学生学习-api)

---

## 概述

本文档描述智课教育平台前端与后端交互的 API 接口。所有接口返回格式遵循统一规范。

### 统一响应格式

```typescript
// 成功响应
{
  success: true,
  data: any,
  message?: string
}

// 失败响应
{
  success: false,
  message: string,
  data: null
}
```

### API 导入方式

```javascript
// 导入所有 API
import * as api from '@/api'

// 导入特定 API
import { getSmartCourseList, createSmartCourse } from '@/api'

// 导入常量
import { COURSE_STATUS, COURSE_STEPS } from '@/api'
```

---

## 常量定义

### COURSE_STATUS - 课程状态枚举

```javascript
export const COURSE_STATUS = {
  DRAFT: 'draft',                  // 草稿状态 - 刚创建，未开始制作
  UPLOADED: 'uploaded',            // 资料已上传 - 等待解析知识点
  KNOWLEDGE_EDITING: 'knowledge_editing',  // 知识结构编辑中
  SCRIPT_EDITING: 'script_editing',        // 脚本编辑中
  VIDEO_GENERATING: 'video_generating',    // 视频生成中
  COMPLETED: 'completed'           // 已完成 - 可以发布给学生
}
```

### COURSE_STEPS - 制作步骤枚举

```javascript
export const COURSE_STEPS = {
  UPLOAD: 0,      // 步骤1：上传资料
  KNOWLEDGE: 1,   // 步骤2：编辑知识结构
  SCRIPT: 2,      // 步骤3：编辑脚本
  VIDEO: 3        // 步骤4：生成视频
}
```

### STEP_STATUS - 步骤状态枚举

```javascript
export const STEP_STATUS = {
  WAITING: 'waiting',      // 等待中 - 前置步骤未完成
  PROCESSING: 'processing', // 进行中
  COMPLETED: 'completed'    // 已完成
}
```

### NODE_TYPES - 节点类型枚举

```javascript
export const NODE_TYPES = {
  CHAPTER: 'chapter',    // 章节 - 最上层节点
  KNOWLEDGE: 'knowledge', // 知识点 - 中层节点
  POINT: 'point',        // 要点 - 底层节点
  EXAMPLE: 'example'     // 示例 - 辅助说明节点
}
```

---

## 智课项目 API

### 1. 获取智课项目列表

**接口**: `getSmartCourseList()`

**方法**: `GET`

**描述**: 获取当前教师的所有智课项目列表

**请求参数**: 无

**返回数据**:
```typescript
{
  success: true,
  data: {
    courses: [
      {
        id: string,              // 课程ID
        title: string,           // 课程标题
        cover: string,           // 封面图片URL
        description: string,     // 课程描述
        status: COURSE_STATUS,   // 课程状态
        currentStep: number,     // 当前步骤索引 (0-3)
        nextAction: string,      // 下一步操作描述
        filesCount: number,      // 上传文件数量
        hasVideo: boolean,       // 是否有视频
        createdAt: string,       // 创建时间 ISO格式
        updatedAt: string        // 更新时间 ISO格式
      }
    ],
    total: number               // 总数
  }
}
```

**使用示例**:
```javascript
const result = await api.getSmartCourseList()
if (result.success) {
  console.log(result.data.courses)
}
```

---

### 2. 获取智课项目详情

**接口**: `getSmartCourseById(courseId)`

**方法**: `GET`

**描述**: 根据ID获取智课项目完整详情

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    id: string,
    title: string,
    cover: string,
    description: string,
    files: Array<{             // 文件列表
      id: string,
      name: string,
      type: string,            // 文件扩展名
      size: number,            // 文件大小（字节）
      uploadTime: string       // 上传时间
    }>,
    knowledgeTree: Array | null, // 知识点树结构
    richScript: string,          // 富文本脚本内容
    videoUrl: string,            // 视频URL
    status: COURSE_STATUS,
    currentStep: number,
    videoConfig: {               // 视频配置
      speed: 'slow' | 'standard' | 'fast',
      tone: 'formal' | 'friendly' | 'passionate',
      voice: 'male' | 'female'
    },
    stepCompletedAt: {           // 各步骤完成时间
      upload?: string,
      knowledge?: string,
      script?: string,
      video?: string
    },
    createdAt: string,
    updatedAt: string
  }
}
```

---

### 3. 创建智课项目

**接口**: `createSmartCourse(courseData)`

**方法**: `POST`

**描述**: 创建新的智课项目

**请求参数**:
```typescript
{
  title: string,              // 必填，课程标题
  cover?: string,             // 可选，封面图片URL
  description?: string,       // 可选，课程描述
  files?: Array<{             // 可选，上传的文件列表
    id: string,
    name: string,
    type: string,
    size: number,
    uploadTime: string
  }>,
  config?: {                  // 可选，视频配置
    speed: 'slow' | 'standard' | 'fast',
    tone: 'formal' | 'friendly' | 'passionate',
    voice: 'male' | 'female'
  }
}
```

**返回数据**:
```typescript
{
  success: true,
  message: '智课项目创建成功',
  data: {
    // 完整的课程对象
  }
}
```

---

### 4. 更新智课项目

**接口**: `updateSmartCourse(courseId, updates)`

**方法**: `PUT`

**描述**: 更新智课项目基本信息

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |
| updates | object | 是 | 更新数据（不能更新 id, createdAt） |

**返回数据**:
```typescript
{
  success: true,
  message: '智课项目更新成功',
  data: { /* 更新后的课程对象 */ }
}
```

---

### 5. 更新课程状态

**接口**: `updateCourseStatus(courseId, newStatus, stepName)`

**方法**: `PUT`

**描述**: 更新智课项目状态

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |
| newStatus | COURSE_STATUS | 是 | 新状态 |
| stepName | string | 否 | 完成的步骤名称（upload/knowledge/script/video）|

**返回数据**:
```typescript
{
  success: true,
  message: '状态更新成功',
  data: {
    id: string,
    status: string,
    currentStep: number,
    stepCompletedAt: object
  }
}
```

---

### 6. 删除智课项目

**接口**: `deleteSmartCourse(courseId)`

**方法**: `DELETE`

**描述**: 删除智课项目（教师端删除后，学生端同步消失）

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |

**返回数据**:
```typescript
{
  success: true,
  message: '智课项目已删除',
  data: {
    courseId: string,
    deletedAt: string
  }
}
```

---

### 7. 提交智课（发布）

**接口**: `submitSmartCourse(courseId)`

**方法**: `POST`

**描述**: 将智课状态改为已完成，学生端可见

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |

**返回数据**:
```typescript
{
  success: true,
  message: '智课已发布成功',
  data: { /* 完整的课程对象 */ }
}
```

---

## 文件管理 API

### 1. 上传智课项目文件

**接口**: `uploadSmartCourseFiles(courseId, files)`

**方法**: `POST`

**描述**: 上传智课项目的课件文件

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |
| files | File[] | 是 | 文件数组 |

**返回数据**:
```typescript
{
  success: true,
  message: '成功上传 2 个文件',
  data: {
    courseId: string,
    files: [
      {
        id: string,
        name: string,
        type: string,
        size: number,
        uploadTime: string
      }
    ],
    totalFiles: number
  }
}
```

---

### 2. 删除已上传文件

**接口**: `deleteSmartCourseFile(courseId, fileId)`

**方法**: `DELETE`

**描述**: 删除已上传的课件文件

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |
| fileId | string | 是 | 文件ID |

**返回数据**:
```typescript
{
  success: true,
  message: '文件已删除',
  data: {
    courseId: string,
    fileId: string
  }
}
```

---

## 知识点管理 API

### 1. 获取知识点树

**接口**: `getKnowledgeTree(courseId)`

**方法**: `GET`

**描述**: 获取课程的知识点树结构

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    courseId: string,
    tree: [
      {
        id: string,
        label: string,        // 节点名称
        type: NODE_TYPES,     // 节点类型
        expanded: boolean,    // 是否展开
        children: Array       // 子节点
      }
    ],
    generatedAt: string
  }
}
```

---

### 2. AI 解析知识点树

**接口**: `parseKnowledgeTree(courseId)`

**方法**: `POST`

**描述**: 根据上传的文件内容，AI自动生成知识点结构

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  message: '知识点解析成功',
  data: {
    courseId: string,
    tree: [ /* 知识点树结构 */ ],
    generatedAt: string
  }
}
```

---

### 3. 更新知识点树

**接口**: `updateKnowledgeTree(courseId, treeData)`

**方法**: `PUT`

**描述**: 更新课程的知识点树结构

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |
| treeData | Array | 是 | 新的树数据 |

**返回数据**:
```typescript
{
  success: true,
  message: '知识点树更新成功',
  data: {
    courseId: string,
    updatedAt: string,
    nodeCount: number
  }
}
```

---

### 4. 确认知识结构

**接口**: `confirmKnowledgeTree(courseId)`

**方法**: `POST`

**描述**: 确认知识结构，进入脚本编辑阶段

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  message: '知识结构已确认，可以开始编辑脚本',
  data: {
    courseId: string,
    status: 'script_editing',
    nextStep: 2
  }
}
```

---

## 脚本管理 API

### 1. 获取课程脚本

**接口**: `getScript(courseId)`

**方法**: `GET`

**描述**: 获取课程的富文本脚本内容

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    courseId: string,
    script: string,           // 富文本HTML内容
    lastModified: string
  }
}
```

---

### 2. AI 生成课程脚本

**接口**: `generateScriptByAi(courseId)`

**方法**: `POST`

**描述**: 根据知识点结构，AI自动生成讲解脚本

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  message: '脚本生成成功',
  data: {
    courseId: string,
    script: string,           // 生成的富文本脚本
    generatedAt: string
  }
}
```

---

### 3. 更新脚本

**接口**: `updateScript(courseId, script)`

**方法**: `PUT`

**描述**: 更新课程的脚本内容

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |
| script | string | 是 | 脚本内容（富文本HTML）|

**返回数据**:
```typescript
{
  success: true,
  message: '脚本更新成功',
  data: {
    courseId: string,
    updatedAt: string
  }
}
```

---

### 4. 确认脚本

**接口**: `confirmScript(courseId)`

**方法**: `POST`

**描述**: 确认脚本，进入视频生成阶段

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  message: '脚本已确认，开始生成视频',
  data: {
    courseId: string,
    status: 'video_generating',
    nextStep: 3
  }
}
```

---

## 视频管理 API

### 1. 生成视频

**接口**: `generateVideoFromScript(courseId, config)`

**方法**: `POST`

**描述**: 根据脚本和配置生成课程视频

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 智课项目ID |
| config | object | 否 | 视频生成配置 |

```typescript
config?: {
  speed?: 'slow' | 'standard' | 'fast',
  tone?: 'formal' | 'friendly' | 'passionate',
  voice?: 'male' | 'female'
}
```

**返回数据**:
```typescript
{
  success: true,
  message: '视频生成成功',
  data: {
    courseId: string,
    videoUrl: string,
    duration: number,            // 视频时长（秒）
    durationFormatted: string,   // 格式化时长 "30:45"
    status: 'completed',
    generatedAt: string
  }
}
```

---

### 2. 获取视频预览信息

**接口**: `getVideoPreview(courseId)`

**方法**: `GET`

**描述**: 获取智课视频预览信息

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    courseId: string,
    videoUrl: string,
    thumbnailUrl: string,
    duration: number,
    durationFormatted: string,
    status: 'completed',
    chapters: [
      {
        id: string,
        title: string,
        startTime: number,      // 开始时间（秒）
        endTime: number,        // 结束时间（秒）
        durationFormatted: string
      }
    ],
    createdAt: string
  }
}
```

---

### 3. 更新视频配置

**接口**: `updateVideoConfig(courseId, config)`

**方法**: `PUT`

**描述**: 更新视频生成配置

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |
| config | object | 是 | 配置对象 |

**返回数据**:
```typescript
{
  success: true,
  message: '配置更新成功',
  data: {
    courseId: string,
    config: {
      speed: string,
      tone: string,
      voice: string
    }
  }
}
```

---

## 统计看板 API

### 1. 获取教师端统计看板数据

**接口**: `getDashboardData(courseId)`

**方法**: `GET`

**描述**: 获取教师端统计看板数据

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    courseId: string,
    wordCloud: [
      { word: string, weight: number }
    ],
    questionTrend: {
      dates: string[],
      values: number[],
      categories: string[]
    },
    knowledgeHeatmap: [
      {
        knowledgeId: string,
        name: string,
        heat: number,
        questions: number
      }
    ],
    overview: {
      totalStudents: number,
      activeStudents: number,
      totalQuestions: number,
      avgProgress: number,
      completionRate: number
    },
    generatedAt: string
  }
}
```

---

## AI 问答 API

### 1. AI 问答

**接口**: `askAiQuestion(question, context)`

**方法**: `POST`

**描述**: 模拟AI问答

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| question | string | 是 | 用户问题 |
| context | string | 否 | 上下文信息 |

**返回数据**:
```typescript
{
  success: true,
  data: {
    answer: string,
    exercise?: {
      question: string,
      options: string[],
      correctAnswer: string,
      explanation: string
    },
    timestamp: string
  }
}
```

---

## 学生学习 API

### 1. 获取学生学习进度

**接口**: `getStudentProgress(userId, courseId)`

**方法**: `GET`

**描述**: 获取学生学习进度数据

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 是 | 用户ID |
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    userId: string,
    courseId: string,
    overallProgress: number,           // 总体进度百分比
    remainingTime: number,             // 剩余时间（秒）
    remainingTimeFormatted: string,
    totalDuration: number,
    totalDurationFormatted: string,
    completedChapters: string[],
    currentChapter: string,
    knowledgeMastery: [
      {
        knowledgeId: string,
        name: string,
        status: 'mastered' | 'learning',
        confidence: number
      }
    ],
    stats: {
      totalWatchTime: number,
      watchTimeFormatted: string,
      questionsAsked: number,
      notesCount: number,
      lastStudyTime: string
    },
    updatedAt: string
  }
}
```

---

### 2. 获取学生历史提问记录

**接口**: `getQaHistory(userId, courseId)`

**方法**: `GET`

**描述**: 获取学生历史提问记录

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 是 | 用户ID |
| courseId | string | 是 | 课程ID |

**返回数据**:
```typescript
{
  success: true,
  data: {
    userId: string,
    courseId: string,
    history: [
      {
        id: string,
        question: string,
        answer: string,
        timestamp: string,
        chapterId: string
      }
    ],
    total: number,
    updatedAt: string
  }
}
```

---

### 3. 添加笔记

**接口**: `addNote(userId, courseId, note)`

**方法**: `POST`

**描述**: 添加学习笔记

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 是 | 用户ID |
| courseId | string | 是 | 课程ID |
| note | object | 是 | 笔记内容 |

```typescript
note: {
  content: string,      // 笔记内容
  chapterId?: string,   // 可选，章节ID
  videoTime?: number    // 可选，视频时间点（秒）
}
```

**返回数据**:
```typescript
{
  success: true,
  message: '笔记添加成功',
  data: {
    noteId: string,
    userId: string,
    courseId: string,
    content: string,
    timestamp: string,
    chapterId: string | null,
    videoTime: number
  }
}
```

---

### 4. 获取练习题

**接口**: `getExercises(keyword)`

**方法**: `GET`

**描述**: 根据知识点关键词获取练习题

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | string | 是 | 知识点关键词 |

**返回数据**:
```typescript
{
  success: true,
  data: {
    keyword: string,
    exercise: {
      question: string,
      options: string[],
      correctAnswer: string,
      explanation: string
    },
    timestamp: string
  }
}
```

---

## Pinia Store 方法

`useCourseStore` 提供以下方法供组件调用：

### 状态

| 状态 | 类型 | 说明 |
|------|------|------|
| smartCourses | Array | 智课项目列表 |
| currentSmartCourseId | string | 当前编辑的智课项目ID |
| currentSmartCourse | Object | 当前编辑的智课项目详情 |
| loading | boolean | 加载状态 |

### 计算属性

| 属性 | 类型 | 说明 |
|------|------|------|
| currentStep | number | 当前课程对应的步骤索引 (0-3) |
| statusText | string | 当前课程状态的描述 |
| canEditKnowledge | boolean | 是否可以进入知识结构编辑 |
| canEditScript | boolean | 是否可以进入脚本编辑 |
| canGenerateVideo | boolean | 是否可以生成视频 |

### 方法

```javascript
import { useCourseStore } from '@/stores/course'

const courseStore = useCourseStore()

// 获取列表
await courseStore.fetchSmartCourseList()

// 获取详情
await courseStore.fetchSmartCourseById(courseId)

// 创建课程
await courseStore.createSmartCourse(courseData)

// 更新课程
await courseStore.updateSmartCourseData(courseId, updates)

// 更新状态
await courseStore.updateCourseStatus(courseId, newStatus, stepName)

// 删除课程
await courseStore.deleteSmartCourse(courseId)

// 设置当前课程
courseStore.setCurrentSmartCourse(courseId)

// 清空当前课程
courseStore.clearCurrentSmartCourse()

// AI 解析知识点
await courseStore.parseKnowledgeTree(courseId)

// 更新知识点树
await courseStore.updateKnowledgeTree(treeData)

// 确认知识点
await courseStore.confirmKnowledgeTree()

// AI 生成脚本
await courseStore.generateScriptByAi()

// 更新脚本
await courseStore.updateRichScript(script)

// 确认脚本
await courseStore.confirmScript()

// 生成视频
await courseStore.generateVideo(config)

// 提交课程
await courseStore.submitSmartCourse()

// 格式化文件大小
courseStore.formatFileSize(bytes)
```

---

## 更新日志

| 日期 | 版本 | 说明 |
|------|------|------|
| 2026-02-26 | 1.0.0 | 初始版本，整理完整API文档 |

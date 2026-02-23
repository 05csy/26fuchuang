# 智课教育平台 - 后端 API 接口对接文档

> 本文档基于 `src/api/index.js` 自动生成，描述了智课教育平台前端与后端交互的所有接口规范。

---

## 目录

1. [文件管理](#文件管理)
2. [知识点管理](#知识点管理)
3. [脚本管理](#脚本管理)
4. [智课配置](#智课配置)
5. [视频管理](#视频管理)
6. [统计看板](#统计看板)
7. [AI 问答](#ai-问答)
8. [学生进度](#学生进度)
9. [提问与笔记](#提问与笔记)
10. [练习题](#练习题)
11. [课程管理](#课程管理)

---

## 文件管理

### 1. 上传课件文件

**接口地址**：`POST /api/upload/file`

**功能描述**：教师上传课件文件（支持 PPT、PPTX、PDF、Word 格式）

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | File | 是 | 上传的文件对象 |

**返回数据结构**：

```json
{
  "success": true,
  "message": "课件上传成功",
  "data": {
    "fileId": "k3j2h4k1j2h3g4f5",
    "fileName": "深度学习第一章.pptx",
    "fileSize": 2048000,
    "fileType": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "uploadTime": "2025-02-23T10:30:00.000Z",
    "url": "/mock/files/example.pptx"
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| fileId | String | 文件唯一标识 |
| fileName | String | 文件名 |
| fileSize | Number | 文件大小（字节） |
| fileType | String | 文件 MIME 类型 |
| uploadTime | String | 上传时间（ISO 8601） |
| url | String | 文件访问路径 |

---

## 知识点管理

### 2. 获取知识点树

**接口地址**：`GET /api/knowledge/tree`

**功能描述**：获取指定课程的知识点树结构

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courseId": "course_001",
    "tree": [
      {
        "id": "chapter_1",
        "label": "第一章：神经网络基础",
        "type": "chapter",
        "icon": "FolderOpened",
        "children": [
          {
            "id": "knowledge_1_1",
            "label": "1.1 神经元模型",
            "type": "knowledge",
            "icon": "Document",
            "children": [
              {
                "id": "point_1_1_1",
                "label": "M-P神经元模型",
                "type": "point",
                "icon": "CircleCheck"
              }
            ]
          }
        ]
      }
    ],
    "generatedAt": "2025-02-23T10:30:00.000Z"
  }
}
```

**节点类型说明**：

| type | 说明 | icon |
|------|------|------|
| chapter | 章节 | FolderOpened |
| knowledge | 知识点 | Document |
| point | 关键点 | CircleCheck |
| example | 示例 | Star |

---

### 3. 更新知识点树

**接口地址**：`PUT /api/knowledge/tree`

**功能描述**：更新课程的知识点树结构

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |
| treeData | Object | 是 | 新的知识点树数据 |

**返回数据结构**：

```json
{
  "success": true,
  "message": "知识点树更新成功",
  "data": {
    "courseId": "course_001",
    "updatedAt": "2025-02-23T10:30:00.000Z",
    "nodeCount": 1523
  }
}
```

---

## 脚本管理

### 4. 获取课程脚本

**接口地址**：`GET /api/script`

**功能描述**：获取指定课程的脚本内容（Markdown 格式）

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courseId": "course_001",
    "script": "# 深度学习基础课程\n\n## 第一章：神经网络基础\n\n### 1.1 神经元模型\n\n大家好...",
    "lastModified": "2025-02-23T10:30:00.000Z",
    "wordCount": 1523
  }
}
```

---

### 5. 更新脚本

**接口地址**：`PUT /api/script`

**功能描述**：更新课程脚本内容

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |
| script | String | 是 | 新的脚本内容（Markdown 格式） |

**返回数据结构**：

```json
{
  "success": true,
  "message": "脚本更新成功",
  "data": {
    "courseId": "course_001",
    "updatedAt": "2025-02-23T10:30:00.000Z",
    "wordCount": 1650
  }
}
```

---

## 智课配置

### 6. 提交智课模板配置

**接口地址**：`POST /api/config/submit`

**功能描述**：提交智课视频的配置参数（语速、语调、声音、模板等）

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |
| config | Object | 是 | 配置对象 |

**config 对象结构**：

```json
{
  "speed": "standard",
  "tone": "formal",
  "voice": "male",
  "template": "default"
}
```

**配置参数说明**：

| 字段 | 类型 | 可选值 | 说明 |
|------|------|--------|------|
| speed | String | slow / standard / fast | 语速 |
| tone | String | formal / friendly / passionate | 语调 |
| voice | String | male / female / child | 声音类型 |
| template | String | default / modern / minimal / cartoon | 视频模板 |

**返回数据结构**：

```json
{
  "success": true,
  "message": "智课配置提交成功",
  "data": {
    "configId": "h5k2j4h6k8j1h2g3",
    "courseId": "course_001",
    "config": {...},
    "submittedAt": "2025-02-23T10:30:00.000Z",
    "status": "processing"
  }
}
```

---

## 视频管理

### 7. 获取视频预览信息

**接口地址**：`GET /api/video/preview`

**功能描述**：获取智课视频的预览信息，包括视频地址、时长、章节打点等

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courseId": "course_001",
    "videoUrl": "https://example.com/videos/course_001.mp4",
    "thumbnailUrl": "https://example.com/thumbnails/course_001.jpg",
    "duration": 1845,
    "durationFormatted": "30:45",
    "status": "completed",
    "chapters": [
      {
        "id": "chapter_1",
        "title": "第一章：神经网络基础",
        "startTime": 0,
        "endTime": 620,
        "durationFormatted": "10:20"
      }
    ],
    "keyframes": [
      {
        "time": 0,
        "title": "课程开始"
      }
    ],
    "createdAt": "2025-02-23T10:30:00.000Z"
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| duration | Number | 视频总时长（秒） |
| durationFormatted | String | 格式化时长（MM:SS 或 HH:MM:SS） |
| status | String | 视频状态：processing / completed / failed |
| chapters | Array | 章节列表，包含章节打点信息 |
| keyframes | Array | 关键帧列表 |

---

## 统计看板

### 8. 获取统计看板数据

**接口地址**：`GET /api/dashboard`

**功能描述**：获取教师端统计看板的所有数据

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courseId": "course_001",
    "wordCloud": [
      { "word": "神经网络", "weight": 100 },
      { "word": "梯度下降", "weight": 95 }
    ],
    "questionTrend": {
      "dates": ["2-17", "2-18", "2-19", "2-20", "2-21", "2-22", "2-23"],
      "values": [45, 62, 58, 71, 89, 95, 82],
      "categories": ["概念理解", "代码实现", "应用场景"]
    },
    "knowledgeHeatmap": [
      {
        "knowledgeId": "knowledge_1_1",
        "name": "神经元模型",
        "heat": 95,
        "questions": 128
      }
    ],
    "overview": {
      "totalStudents": 328,
      "activeStudents": 285,
      "totalQuestions": 826,
      "avgProgress": 68.5,
      "completionRate": 45.2
    },
    "generatedAt": "2025-02-23T10:30:00.000Z"
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| wordCloud | Array | 词云关键词数组，weight 为权重值 |
| questionTrend | Object | 问题趋势数据，包含日期、数值、分类 |
| knowledgeHeatmap | Array | 知识点热度分布，heat 为热度值(0-100) |
| overview | Object | 学习统计概览 |

---

## AI 问答

### 9. AI 问答接口

**接口地址**：`POST /api/ai/ask`

**功能描述**：学生或教师向 AI 提问，获取回答和可能的练习题推荐

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| question | String | 是 | 用户问题 |
| context | String | 否 | 上下文信息（如当前章节） |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "answer": "根据您的问题，神经元的激活函数...",
    "exercise": {
      "question": "以下关于激活函数的描述，正确的是：",
      "options": [
        "A. Sigmoid 函数输出范围是 (0, 1)",
        "B. ReLU 函数没有梯度消失问题",
        "C. Tanh 函数输出范围是 (-1, 1)",
        "D. 以上都正确"
      ],
      "correctAnswer": "D",
      "explanation": "正确答案是 D。Sigmoid 输出(0,1)，ReLU缓解梯度消失，Tanh输出(-1,1)，三种描述都正确。"
    },
    "timestamp": "2025-02-23T10:30:00.000Z"
  }
}
```

**注意**：`exercise` 字段为可选，仅在 AI 认为需要巩固练习时返回。

---

## 学生进度

### 10. 获取学生学习进度

**接口地址**：`GET /api/student/progress`

**功能描述**：获取学生在指定课程的学习进度和知识点掌握情况

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| userId | String | 是 | 用户ID |
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "userId": "student_001",
    "courseId": "course_001",
    "overallProgress": 68.5,
    "remainingTime": 582,
    "remainingTimeFormatted": "09:42",
    "totalDuration": 1845,
    "totalDurationFormatted": "30:45",
    "completedChapters": ["chapter_1", "chapter_2"],
    "currentChapter": "chapter_3",
    "knowledgeMastery": [
      {
        "knowledgeId": "knowledge_1_1",
        "name": "神经元模型",
        "status": "mastered",
        "confidence": 95
      }
    ],
    "stats": {
      "totalWatchTime": 1263,
      "watchTimeFormatted": "21:03",
      "questionsAsked": 12,
      "notesCount": 5,
      "lastStudyTime": "2025-02-23T10:30:00.000Z"
    },
    "updatedAt": "2025-02-23T10:30:00.000Z"
  }
}
```

**掌握状态说明**：

| status | 说明 |
|--------|------|
| mastered | 已掌握 |
| learning | 学习中 |
| not_started | 未开始 |

---

## 提问与笔记

### 11. 获取学生提问历史

**接口地址**：`GET /api/student/qa-history`

**功能描述**：获取学生在指定课程的历史提问记录

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| userId | String | 是 | 用户ID |
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "userId": "student_001",
    "courseId": "course_001",
    "history": [
      {
        "id": "qa_001",
        "question": "什么是M-P神经元模型？",
        "answer": "M-P神经元模型是麦卡洛克和皮茨在1943年提出的人工神经元模型...",
        "timestamp": "2025-02-22T14:23:15Z",
        "chapterId": "chapter_1"
      }
    ],
    "total": 4,
    "updatedAt": "2025-02-23T10:30:00.000Z"
  }
}
```

---

### 12. 添加笔记

**接口地址**：`POST /api/student/note`

**功能描述**：学生添加学习笔记

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| userId | String | 是 | 用户ID |
| courseId | String | 是 | 课程ID |
| note | Object | 是 | 笔记内容对象 |

**note 对象结构**：

```json
{
  "content": "这是我记录的笔记内容",
  "timestamp": "2025-02-23T10:30:00.000Z",
  "chapterId": "chapter_1",
  "videoTime": 120
}
```

**返回数据结构**：

```json
{
  "success": true,
  "message": "笔记添加成功",
  "data": {
    "noteId": "n1k2j3h4g5f6d7s8",
    "userId": "student_001",
    "courseId": "course_001",
    "content": "这是我记录的笔记内容",
    "timestamp": "2025-02-23T10:30:00.000Z",
    "chapterId": "chapter_1",
    "videoTime": 120
  }
}
```

---

## 练习题

### 13. 根据关键词获取练习题

**接口地址**：`GET /api/exercises`

**功能描述**：根据知识点关键词获取相关练习题（用于重复提问推送）

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| keyword | String | 是 | 知识点关键词 |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "keyword": "神经网络",
    "exercise": {
      "question": "【练习题】以下关于神经网络的描述，错误的是：",
      "options": [
        "A. 每个神经元都有对应的权重",
        "B. 需要经过激活函数处理",
        "C. 只能处理二值输入",
        "D. 是人工神经网络的基本单元"
      ],
      "correctAnswer": "C",
      "explanation": "正确答案是C。人工神经网络可以处理连续值输入，不限于二值输入。"
    },
    "timestamp": "2025-02-23T10:30:00.000Z"
  }
}
```

---

## 课程管理

### 14. 获取课程列表（教师端）

**接口地址**：`GET /api/course/list`

**功能描述**：获取教师创建的所有课程列表

**请求参数**：无

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courses": [
      {
        "id": "course_001",
        "title": "深度学习基础",
        "description": "介绍神经网络、卷积网络、循环网络等核心概念",
        "cover": "/mock/covers/course_001.jpg",
        "status": "published",
        "studentCount": 328,
        "createdAt": "2025-01-15T08:00:00Z",
        "updatedAt": "2025-02-20T10:30:00Z"
      }
    ],
    "total": 2
  }
}
```

---

### 15. 获取课程资料列表（教师端）

**接口地址**：`GET /api/course/materials`

**功能描述**：获取指定课程已上传的课件资料列表

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| courseId | String | 是 | 课程ID |

**返回数据结构**：

```json
{
  "success": true,
  "data": {
    "courseId": "course_001",
    "materials": [
      {
        "id": "material_001",
        "name": "第一章课件.pptx",
        "type": "pptx",
        "size": 2458624,
        "sizeFormatted": "2.34 MB",
        "uploadTime": "2025-02-15T10:20:00Z",
        "status": "parsed"
      }
    ],
    "total": 3
  }
}
```

**资料状态说明**：

| status | 说明 |
|--------|------|
| pending | 待解析 |
| parsed | 已解析 |

---

## 通用说明

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

### 通用返回格式

所有接口返回数据格式统一为：

```json
{
  "success": true/false,
  "message": "操作结果描述",
  "data": {...}
}
```

### 时间格式

所有时间字段使用 ISO 8601 格式：`YYYY-MM-DDTHH:mm:ss.sssZ`

### 分页参数

支持分页的接口应包含以下参数：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | Number | 否 | 页码，默认 1 |
| pageSize | Number | 否 | 每页数量，默认 20 |

分页返回数据应包含：

```json
{
  "total": 100,
  "page": 1,
  "pageSize": 20,
  "list": [...]
}
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 1001 | 参数缺失或无效 |
| 1002 | 文件格式不支持 |
| 1003 | 文件大小超限 |
| 2001 | 课程不存在 |
| 2002 | 权限不足 |
| 3001 | AI 服务不可用 |
| 3002 | 问题内容违规 |
| 4001 | 存储空间不足 |

---

## 联调注意事项

1. **文件上传**：建议使用 `multipart/form-data` 格式
2. **跨域处理**：后端需配置 CORS 允许前端域名
3. **认证方式**：所有请求需携带认证 Token（具体方式待定）
4. **接口超时**：建议设置 30 秒超时，AI 问答接口可设置 60 秒
5. **Mock 数据**：当前所有接口均为前端 Mock，后端开发时请参考本文档规范

---

**文档版本**：v1.0
**生成时间**：2025-02-23
**维护者**：前端开发团队

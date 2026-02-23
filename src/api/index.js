/**
 * 统一 Mock API 层
 * 使用 Promise 和 setTimeout 模拟异步请求和网络延迟
 */

// 模拟网络延迟（毫秒）
const MOCK_DELAY = 500

// 模拟延迟工具函数
const delay = (ms = MOCK_DELAY) => new Promise(resolve => setTimeout(resolve, ms))

// 生成唯一ID
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2)

/**
 * 模拟课件上传
 * @param {File} file - 上传的文件对象
 * @returns {Promise<Object>} 返回上传成功消息及文件ID
 */
export async function uploadFile(file) {
  await delay()
  return {
    success: true,
    message: '课件上传成功',
    data: {
      fileId: generateId(),
      fileName: file?.name || '示例课件.pptx',
      fileSize: file?.size || 2048000,
      fileType: file?.type || 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      uploadTime: new Date().toISOString(),
      url: '/mock/files/example.pptx'
    }
  }
}

/**
 * 获取知识点树数据
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回树形结构数据
 */
export async function getKnowledgeTree(courseId) {
  await delay()
  return {
    success: true,
    data: {
      courseId: courseId || 'course_001',
      tree: [
        {
          id: 'chapter_1',
          label: '第一章：神经网络基础',
          type: 'chapter',
          icon: 'FolderOpened',
          children: [
            {
              id: 'knowledge_1_1',
              label: '1.1 神经元模型',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_1_1_1',
                  label: 'M-P神经元模型',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_1_1_2',
                  label: '激活函数的作用',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'example_1_1_1',
                  label: '示例：感知机的实现',
                  type: 'example',
                  icon: 'Star'
                }
              ]
            },
            {
              id: 'knowledge_1_2',
              label: '1.2 前向传播',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_1_2_1',
                  label: '矩阵表示法',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_1_2_2',
                  label: '层级结构说明',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            },
            {
              id: 'knowledge_1_3',
              label: '1.3 反向传播',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_1_3_1',
                  label: '梯度计算原理',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_1_3_2',
                  label: '链式法则应用',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'example_1_3_1',
                  label: '示例：手写梯度推导',
                  type: 'example',
                  icon: 'Star'
                }
              ]
            }
          ]
        },
        {
          id: 'chapter_2',
          label: '第二章：卷积神经网络',
          type: 'chapter',
          icon: 'FolderOpened',
          children: [
            {
              id: 'knowledge_2_1',
              label: '2.1 卷积层',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_2_1_1',
                  label: '卷积核的概念',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_2_1_2',
                  label: '特征图计算',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_2_1_3',
                  label: '步长与填充',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            },
            {
              id: 'knowledge_2_2',
              label: '2.2 池化层',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_2_2_1',
                  label: '最大池化',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_2_2_2',
                  label: '平均池化',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            },
            {
              id: 'knowledge_2_3',
              label: '2.3 经典网络架构',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_2_3_1',
                  label: 'LeNet-5',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_2_3_2',
                  label: 'AlexNet',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_2_3_3',
                  label: 'VGG网络',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            }
          ]
        },
        {
          id: 'chapter_3',
          label: '第三章：循环神经网络',
          type: 'chapter',
          icon: 'FolderOpened',
          children: [
            {
              id: 'knowledge_3_1',
              label: '3.1 RNN基本原理',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_3_1_1',
                  label: '时序数据处理',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_3_1_2',
                  label: '隐藏状态传递',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            },
            {
              id: 'knowledge_3_2',
              label: '3.2 LSTM与GRU',
              type: 'knowledge',
              icon: 'Document',
              children: [
                {
                  id: 'point_3_2_1',
                  label: '梯度消失问题',
                  type: 'point',
                  icon: 'CircleCheck'
                },
                {
                  id: 'point_3_2_2',
                  label: '门控机制',
                  type: 'point',
                  icon: 'CircleCheck'
                }
              ]
            }
          ]
        }
      ],
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 更新知识点树
 * @param {string} courseId - 课程ID
 * @param {Object} treeData - 新的树数据
 * @returns {Promise<Object>} 返回成功状态
 */
export async function updateKnowledgeTree(courseId, treeData) {
  await delay()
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
 * 获取课程脚本
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回脚本内容（Markdown格式）
 */
export async function getScript(courseId) {
  await delay()
  return {
    success: true,
    data: {
      courseId: courseId || 'course_001',
      script: `# 深度学习基础课程

## 第一章：神经网络基础

### 1.1 神经元模型

大家好，今天我们要学习的是神经网络的基础知识。

首先，我们来了解一下什么是神经元。人工神经网络的基本单元就是人工神经元，它的设计灵感来源于生物神经元。

**M-P神经元模型**是最经典的人工神经元模型，由麦卡洛克和皮茨在1943年提出。这个模型接收多个输入信号，每个输入信号都有一个对应的权重。

激活函数的作用是引入非线性因素，使神经网络能够学习复杂的模式。常用的激活函数包括Sigmoid、ReLU、TanH等。

> 示例代码：
> \`\`\`python
> def sigmoid(x):
>     return 1 / (1 + np.exp(-x))
> \`\`\`

### 1.2 前向传播

前向传播是神经网络进行预测的过程。输入数据经过一层一层的神经元处理，最终得到输出结果。

用矩阵表示法可以大大简化计算过程。假设输入向量是X，权重矩阵是W，偏置是b，那么输出就是：Y = f(WX + b)

### 1.3 反向传播

反向传播是神经网络训练的核心算法。它通过计算损失函数对每个权重的梯度，来更新网络参数。

梯度计算基于链式法则，从输出层向输入层逐层反向传播梯度信息。

---

## 第二章：卷积神经网络

### 2.1 卷积层

卷积神经网络是处理图像数据的强大工具。卷积层通过卷积核在输入上滑动来提取特征。

卷积核是一个小的矩阵，每个位置都会计算输入与卷积核的卷积结果，形成特征图。

### 2.2 池化层

池化层用于降低特征图的维度，减少计算量，同时提取更抽象的特征。

最大池化取区域内的最大值，平均池化取区域内的平均值。

### 2.3 经典网络架构

让我们回顾一下几个经典的卷积神经网络架构：

- LeNet-5：最早的成功应用，用于手写数字识别
- AlexNet：2012年ImageNet竞赛冠军，开启了深度学习时代
- VGG网络：使用小卷积核堆叠，结构简单规整

---

## 第三章：循环神经网络

### 3.1 RNN基本原理

循环神经网络专门用于处理时序数据，如自然语言、语音、视频等。

RNN的核心思想是引入隐藏状态，将上一时刻的信息传递到当前时刻。

### 3.2 LSTM与GRU

传统RNN存在梯度消失问题，LSTM和GRU通过门控机制解决了这个问题。

门控机制包括遗忘门、输入门和输出门，可以控制信息的保留和传递。

---

*本课程脚本由智课AI自动生成*`,
      lastModified: new Date().toISOString(),
      wordCount: 1523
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
  return {
    success: true,
    message: '脚本更新成功',
    data: {
      courseId,
      updatedAt: new Date().toISOString(),
      wordCount: script.length
    }
  }
}

/**
 * 提交智课模板配置
 * @param {string} courseId - 课程ID
 * @param {Object} config - 配置对象
 * @returns {Promise<Object>} 返回配置ID
 */
export async function submitCourseConfig(courseId, config) {
  await delay()
  return {
    success: true,
    message: '智课配置提交成功',
    data: {
      configId: generateId(),
      courseId,
      config,
      submittedAt: new Date().toISOString(),
      status: 'processing'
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
  return {
    success: true,
    data: {
      courseId: courseId || 'course_001',
      videoUrl: 'https://example.com/mock/video/course_001.mp4',
      thumbnailUrl: 'https://example.com/mock/thumbnail/course_001.jpg',
      duration: 1845, // 秒，约30分钟
      durationFormatted: '30:45',
      status: 'completed',
      chapters: [
        {
          id: 'chapter_1',
          title: '第一章：神经网络基础',
          startTime: 0,
          endTime: 620,
          durationFormatted: '10:20'
        },
        {
          id: 'chapter_2',
          title: '第二章：卷积神经网络',
          startTime: 620,
          endTime: 1280,
          durationFormatted: '11:00'
        },
        {
          id: 'chapter_3',
          title: '第三章：循环神经网络',
          startTime: 1280,
          endTime: 1845,
          durationFormatted: '9:25'
        }
      ],
      keyframes: [
        { time: 0, title: '课程开始' },
        { time: 180, title: '神经元模型' },
        { time: 620, title: '卷积网络' },
        { time: 1280, title: '循环网络' }
      ],
      createdAt: new Date().toISOString()
    }
  }
}

/**
 * 获取教师端统计看板数据
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回统计数据
 */
export async function getDashboardData(courseId) {
  await delay()
  return {
    success: true,
    data: {
      courseId: courseId || 'course_001',
      // 词云关键词
      wordCloud: [
        { word: '神经网络', weight: 100 },
        { word: '梯度下降', weight: 95 },
        { word: '卷积', weight: 90 },
        { word: '激活函数', weight: 85 },
        { word: '反向传播', weight: 82 },
        { word: 'LSTM', weight: 78 },
        { word: '损失函数', weight: 75 },
        { word: '过拟合', weight: 70 },
        { word: '正则化', weight: 65 },
        { word: '学习率', weight: 60 },
        { word: '池化', weight: 55 },
        { word: '特征提取', weight: 50 },
        { word: '全连接层', weight: 48 },
        { word: 'Dropout', weight: 45 },
        { word: 'BatchNorm', weight: 42 }
      ],
      // 问题趋势数据（最近7天）
      questionTrend: {
        dates: ['2-17', '2-18', '2-19', '2-20', '2-21', '2-22', '2-23'],
        values: [45, 62, 58, 71, 89, 95, 82],
        categories: ['概念理解', '代码实现', '应用场景']
      },
      // 知识点热度分布
      knowledgeHeatmap: [
        { knowledgeId: 'knowledge_1_1', name: '神经元模型', heat: 95, questions: 128 },
        { knowledgeId: 'knowledge_1_2', name: '前向传播', heat: 72, questions: 85 },
        { knowledgeId: 'knowledge_1_3', name: '反向传播', heat: 88, questions: 112 },
        { knowledgeId: 'knowledge_2_1', name: '卷积层', heat: 91, questions: 118 },
        { knowledgeId: 'knowledge_2_2', name: '池化层', heat: 65, questions: 72 },
        { knowledgeId: 'knowledge_2_3', name: '经典架构', heat: 78, questions: 96 },
        { knowledgeId: 'knowledge_3_1', name: 'RNN原理', heat: 83, questions: 105 },
        { knowledgeId: 'knowledge_3_2', name: 'LSTM', heat: 86, questions: 110 }
      ],
      // 学习统计概览
      overview: {
        totalStudents: 328,
        activeStudents: 285,
        totalQuestions: 826,
        avgProgress: 68.5,
        completionRate: 45.2
      },
      generatedAt: new Date().toISOString()
    }
  }
}

/**
 * 模拟AI问答
 * @param {string} question - 用户问题
 * @param {string} context - 上下文信息
 * @returns {Promise<Object>} 返回回答文本
 */
export async function askAiQuestion(question, _context = '') {
  await delay(800)

  // 根据问题关键词返回不同的模拟回答
  let answer = ''
  let exercise = null

  const lowerQuestion = question.toLowerCase()
  // Context can be used for AI context awareness
  void _context

  if (lowerQuestion.includes('例子') || lowerQuestion.includes('example')) {
    answer = '好的，我来为您补充一个生活中的例子。\n\n**生活中的例子**：想象一下你在学习骑自行车。刚开始时，你的大脑会不断调整肌肉的控制——这就是一种"学习"过程。当你摔倒时，大脑会调整策略，下次就会更加稳定。这就像神经网络中的"反向传播"——根据错误不断调整参数。\n\n希望这个例子能帮助您更好地理解！'
  } else if (lowerQuestion.includes('语速') || lowerQuestion.includes('快') || lowerQuestion.includes('慢')) {
    answer = '收到，我将为您调整视频的语速设置。建议在讲解复杂概念时使用"标准"或"慢速"语速，让学习者有足够时间消化知识点。我已将相关章节的语速标记为需要调整，您可以在预览中确认效果。'
  } else if (lowerQuestion.includes('补充') || lowerQuestion.includes('添加') || lowerQuestion.includes('增加')) {
    answer = '了解，您希望补充相关内容。请告诉我具体想补充哪方面的内容？比如：\n\n- 理论解释\n- 代码示例\n- 实际应用案例\n- 练习题\n\n这样我可以更有针对性地帮您完善课程内容。'
  } else if (lowerQuestion.includes('不清楚') || lowerQuestion.includes('不明白')) {
    answer = '我理解您的困惑。让我用更简单的方式来解释这个知识点：\n\n**核心概念**：可以把神经网络想象成一个多层过滤器。数据从输入层进入，经过每一层的"过滤"和"处理"，最终在输出层得到结果。\n\n每一层都在提取不同级别的特征：浅层提取简单特征（如边缘、颜色），深层提取复杂特征（如形状、物体）。\n\n这样理解是否更清晰了呢？'
    // 当用户表示不清楚时，推送练习题
    exercise = {
      question: '【巩固练习】以下关于神经网络特征的描述，哪项是正确的？',
      options: [
        'A. 所有层提取的特征级别相同',
        'B. 浅层提取复杂特征，深层提取简单特征',
        'C. 浅层提取简单特征，深层提取复杂特征',
        'D. 神经网络不需要多层结构'
      ],
      correctAnswer: 'C',
      explanation: '正确答案是C。神经网络采用层次化结构，浅层网络提取边缘、颜色等简单特征，随着网络层数加深，逐步提取形状、物体等更抽象、更复杂的特征。这种层级特征提取是深度学习的核心优势之一。'
    }
  } else {
    answer = `感谢您的问题："${question}"\n\n根据当前课程的上下文，我理解您可能想了解相关知识点的更多细节。这是一个很好的问题！\n\n我已记录您的反馈，可以在脚本编辑时为您补充相关内容。您是否希望我：\n\n1. 在脚本中添加详细解释\n2. 提供具体的代码示例\n3. 补充实际应用场景\n\n请告诉我您的需求，我会及时帮您调整。`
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
      userId: userId || 'student_001',
      courseId: courseId || 'course_001',
      // 整体进度
      overallProgress: 68.5, // 百分比
      remainingTime: 582, // 剩余秒数，约9分42秒
      remainingTimeFormatted: '09:42',
      totalDuration: 1845, // 总秒数
      totalDurationFormatted: '30:45',
      // 已完成章节
      completedChapters: ['chapter_1', 'chapter_2'],
      currentChapter: 'chapter_3',
      // 知识点掌握状态
      knowledgeMastery: [
        { knowledgeId: 'knowledge_1_1', name: '神经元模型', status: 'mastered', confidence: 95 },
        { knowledgeId: 'knowledge_1_2', name: '前向传播', status: 'mastered', confidence: 88 },
        { knowledgeId: 'knowledge_1_3', name: '反向传播', status: 'mastered', confidence: 82 },
        { knowledgeId: 'knowledge_2_1', name: '卷积层', status: 'mastered', confidence: 90 },
        { knowledgeId: 'knowledge_2_2', name: '池化层', status: 'learning', confidence: 72 },
        { knowledgeId: 'knowledge_2_3', name: '经典架构', status: 'learning', confidence: 65 },
        { knowledgeId: 'knowledge_3_1', name: 'RNN原理', status: 'learning', confidence: 55 },
        { knowledgeId: 'knowledge_3_2', name: 'LSTM', status: 'not_started', confidence: 0 }
      ],
      // 学习统计数据
      stats: {
        totalWatchTime: 1263, // 已观看秒数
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
      userId: userId || 'student_001',
      courseId: courseId || 'course_001',
      history: [
        {
          id: 'qa_001',
          question: '什么是M-P神经元模型？',
          answer: 'M-P神经元模型是麦卡洛克和皮茨在1943年提出的人工神经元模型。它接收多个输入信号，每个输入都有对应的权重，通过加权求和后经过激活函数得到输出。这是神经网络最基本的计算单元。',
          timestamp: '2025-02-22T14:23:15Z',
          chapterId: 'chapter_1'
        },
        {
          id: 'qa_002',
          question: '反向传播中的链式法则怎么理解？',
          answer: '链式法则是微积分中的基本法则，用于计算复合函数的导数。在神经网络中，损失函数是关于权重的复合函数，我们需要通过链式法则逐层反向计算梯度。简单来说，就是从输出层开始，逐层向输入层传递梯度信息。',
          timestamp: '2025-02-22T15:10:42Z',
          chapterId: 'chapter_1'
        },
        {
          id: 'qa_003',
          question: '卷积核和池化的区别是什么？',
          answer: '卷积核用于提取特征，通过在输入上滑动进行卷积运算，生成特征图。而池化用于降维和提取更抽象的特征，它不进行加权计算，而是对区域内的特征进行聚合（如取最大值或平均值）。',
          timestamp: '2025-02-23T09:45:30Z',
          chapterId: 'chapter_2'
        },
        {
          id: 'qa_004',
          question: 'LSTM的门控机制具体是如何工作的？',
          answer: 'LSTM有三个门控单元：遗忘门决定丢弃哪些信息，输入门决定存储哪些新信息，输出门决定输出哪些信息。这种设计让LSTM能够有效地控制信息的流动，解决传统RNN的梯度消失问题。',
          timestamp: '2025-02-23T10:22:18Z',
          chapterId: 'chapter_3'
        }
      ],
      total: 4,
      updatedAt: new Date().toISOString()
    }
  }
}

/**
 * 添加笔记
 * @param {string} userId - 用户ID
 * @param {string} courseId - 课程ID
 * @param {Object} note - 笔记内容 { content, timestamp, chapterId }
 * @returns {Promise<Object>} 返回添加结果
 */
export async function addNote(userId, courseId, note) {
  await delay()
  return {
    success: true,
    message: '笔记添加成功',
    data: {
      noteId: generateId(),
      userId: userId || 'student_001',
      courseId: courseId || 'course_001',
      content: note.content || '',
      timestamp: note.timestamp || new Date().toISOString(),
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

  // 根据不同关键词返回不同的练习题
  const exerciseMap = {
    '神经元': {
      question: '【练习题】以下关于M-P神经元模型的描述，错误的是：',
      options: [
        'A. 每个输入都有对应的权重',
        'B. 需要经过激活函数处理',
        'C. 只能处理二值输入',
        'D. 是人工神经网络的基本单元'
      ],
      correctAnswer: 'C',
      explanation: '正确答案是C。M-P神经元模型可以处理连续值输入，不限于二值输入。它接收多个加权输入，经过激活函数后输出，是人工神经网络的基本计算单元。'
    },
    '卷积': {
      question: '【练习题】关于卷积神经网络中的卷积操作，以下说法正确的是：',
      options: [
        'A. 卷积核的大小固定为3x3',
        'B. 卷积操作会改变输入的空间维度',
        'C. 卷积核的参数是通过学习得到的',
        'D. 卷积操作没有参数共享'
      ],
      correctAnswer: 'C',
      explanation: '正确答案是C。卷积神经网络的卷积核参数是通过反向传播算法学习得到的。卷积核大小可以设置（如3x3、5x5等），卷积操作会根据步长和填充设置改变空间维度，且卷积核在整张特征图上参数共享。'
    },
    'lstm': {
      question: '【练习题】LSTM网络引入门控机制的主要目的是：',
      options: [
        'A. 增加网络参数量',
        'B. 解决梯度消失问题',
        'C. 提高计算速度',
        'D. 减少网络层数'
      ],
      correctAnswer: 'B',
      explanation: '正确答案是B。LSTM（长短期记忆网络）通过引入门控机制（遗忘门、输入门、输出门）来控制信息的流动，有效解决了传统RNN在长序列训练中的梯度消失问题，能够更好地捕捉长期依赖关系。'
    }
  }

  const defaultExercise = {
    question: '【练习题】以下关于深度学习的描述，正确的是：',
    options: [
      'A. 深度学习只能用于图像处理',
      'B. 深度学习网络层数越多效果越好',
      'C. 深度学习需要大量数据训练',
      'D. 深度学习不需要特征工程'
    ],
    correctAnswer: 'C',
    explanation: '正确答案是C。深度学习虽然可以自动学习特征，但通常需要大量标注数据才能获得好的效果。深度学习不仅用于图像，还广泛应用于NLP、语音、推荐系统等多个领域。网络深度需要根据具体任务和数据进行选择，并非越深越好。'
  }

  // 查找匹配的练习题
  let exercise = defaultExercise
  for (const [key, value] of Object.entries(exerciseMap)) {
    if (keyword.toLowerCase().includes(key)) {
      exercise = value
      break
    }
  }

  return {
    success: true,
    data: {
      keyword,
      exercise,
      timestamp: new Date().toISOString()
    }
  }
}

/**
 * 获取课程列表（教师端）
 * @returns {Promise<Object>} 返回课程列表
 */
export async function getCourseList() {
  await delay()
  return {
    success: true,
    data: {
      courses: [
        {
          id: 'course_001',
          title: '深度学习基础',
          description: '介绍神经网络、卷积网络、循环网络等核心概念',
          cover: '/mock/covers/course_001.jpg',
          status: 'published',
          studentCount: 328,
          createdAt: '2025-01-15T08:00:00Z',
          updatedAt: '2025-02-20T10:30:00Z'
        },
        {
          id: 'course_002',
          title: 'Python数据分析',
          description: '使用Pandas和NumPy进行数据处理与分析',
          cover: '/mock/covers/course_002.jpg',
          status: 'draft',
          studentCount: 156,
          createdAt: '2025-01-20T08:00:00Z',
          updatedAt: '2025-02-18T15:20:00Z'
        }
      ],
      total: 2
    }
  }
}

/**
 * 获取课程资料列表（教师端）
 * @param {string} courseId - 课程ID
 * @returns {Promise<Object>} 返回资料列表
 */
export async function getCourseMaterials(courseId) {
  await delay()
  return {
    success: true,
    data: {
      courseId: courseId || 'course_001',
      materials: [
        {
          id: 'material_001',
          name: '第一章课件.pptx',
          type: 'pptx',
          size: 2458624,
          sizeFormatted: '2.34 MB',
          uploadTime: '2025-02-15T10:20:00Z',
          status: 'parsed'
        },
        {
          id: 'material_002',
          name: '第二章课件.pptx',
          type: 'pptx',
          size: 3124672,
          sizeFormatted: '2.98 MB',
          uploadTime: '2025-02-16T14:30:00Z',
          status: 'parsed'
        },
        {
          id: 'material_003',
          name: '课程补充资料.pdf',
          type: 'pdf',
          size: 1567890,
          sizeFormatted: '1.50 MB',
          uploadTime: '2025-02-17T09:15:00Z',
          status: 'pending'
        }
      ],
      total: 3
    }
  }
}

// 导出所有API函数
export default {
  uploadFile,
  getKnowledgeTree,
  updateKnowledgeTree,
  getScript,
  updateScript,
  submitCourseConfig,
  getVideoPreview,
  getDashboardData,
  askAiQuestion,
  getStudentProgress,
  getQaHistory,
  addNote,
  getExercises,
  getCourseList,
  getCourseMaterials
}

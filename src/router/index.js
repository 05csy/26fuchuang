import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/components/layout/Layout.vue'

// 教师端页面组件（占位组件）
const TeacherHome = () => import('@/views/Teacher/Home.vue')
const TeacherWorkspace = () => import('@/views/Teacher/Workspace.vue')
const TeacherKnowledge = () => import('@/views/Teacher/Knowledge.vue')
const TeacherScript = () => import('@/views/Teacher/Script.vue')
const TeacherStyle = () => import('@/views/Teacher/Style.vue')
const TeacherPreview = () => import('@/views/Teacher/Preview.vue')
const TeacherStatistics = () => import('@/views/Teacher/Statistics.vue')

// 学生端页面组件
const StudentCourses = () => import('@/views/Student/Courses.vue')
const StudentCourse = () => import('@/views/Student/Course.vue')

const routes = [
  {
    path: '/',
    redirect: '/teacher'
  },
  {
    path: '/teacher',
    component: Layout,
    redirect: '/teacher/home',
    children: [
      {
        path: 'home',
        name: 'TeacherHome',
        component: TeacherHome,
        meta: { title: '教师主页' }
      },
      {
        path: 'workspace',
        name: 'TeacherWorkspace',
        component: TeacherWorkspace,
        meta: { title: '教师工作空间' }
      },
      {
        path: 'knowledge',
        name: 'TeacherKnowledge',
        component: TeacherKnowledge,
        meta: { title: '知识结构' }
      },
      {
        path: 'script',
        name: 'TeacherScript',
        component: TeacherScript,
        meta: { title: '脚本编辑' }
      },
      {
        path: 'style',
        name: 'TeacherStyle',
        component: TeacherStyle,
        meta: { title: '智课形式配置' }
      },
      {
        path: 'preview',
        name: 'TeacherPreview',
        component: TeacherPreview,
        meta: { title: '预览与提交' }
      },
      {
        path: 'statistics',
        name: 'TeacherStatistics',
        component: TeacherStatistics,
        meta: { title: '统计看板' }
      }
    ]
  },
  {
    path: '/student',
    component: Layout,
    redirect: '/student/courses',
    children: [
      {
        path: 'courses',
        name: 'StudentCourses',
        component: StudentCourses,
        meta: { title: '课程列表' }
      },
      {
        path: 'course/:id?',
        name: 'StudentCourse',
        component: StudentCourse,
        meta: { title: '课程学习' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

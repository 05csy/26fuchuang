import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/components/layout/Layout.vue'

// 教师端页面组件
const TeacherWorkspace = () => import('@/views/Teacher/Workspace.vue')
const TeacherStatistics = () => import('@/views/Teacher/Statistics.vue')
const TeacherCourseStatistics = () => import('@/views/Teacher/CourseStatistics.vue')
const TeacherCourseCreate = () => import('@/views/Teacher/CourseCreate.vue')
const TeacherCourseEdit = () => import('@/views/Teacher/CourseEdit.vue')
const TeacherScriptEdit = () => import('@/views/Teacher/ScriptEdit.vue')
const TeacherCoursePlay = () => import('@/views/Teacher/CoursePlay.vue')

// 学生端页面组件
const StudentCourse = () => import('@/views/Student/Course.vue')

const routes = [
  {
    path: '/',
    redirect: '/teacher/workspace'
  },
  {
    path: '/teacher',
    component: Layout,
    redirect: '/teacher/workspace',
    children: [
      {
        path: 'workspace',
        name: 'TeacherWorkspace',
        component: TeacherWorkspace,
        meta: { title: '教师工作台' }
      },
      {
        path: 'statistics',
        name: 'TeacherStatistics',
        component: TeacherStatistics,
        meta: { title: '学情统计' }
      },
      {
        path: 'course/create',
        name: 'TeacherCourseCreate',
        component: TeacherCourseCreate,
        meta: { title: '添加智课' }
      },
      {
        path: 'course/:id/create',
        name: 'TeacherCourseCreateEdit',
        component: TeacherCourseCreate,
        meta: { title: '编辑课件' }
      },
      {
        path: 'course/:id/edit',
        name: 'TeacherCourseEdit',
        component: TeacherCourseEdit,
        meta: { title: '编辑智课' }
      },
      {
        path: 'course/:id/script',
        name: 'TeacherScriptEdit',
        component: TeacherScriptEdit,
        meta: { title: '编辑脚本' }
      },
      {
        path: 'course/:id/play',
        name: 'TeacherCoursePlay',
        component: TeacherCoursePlay,
        meta: { title: '播放视频' }
      },
      {
        path: 'course/:id/statistics',
        name: 'TeacherCourseStatistics',
        component: TeacherCourseStatistics,
        meta: { title: '课程学情' }
      }
    ]
  },
  {
    path: '/student',
    component: Layout,
    redirect: '/student/course',
    children: [
      {
        path: 'course',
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

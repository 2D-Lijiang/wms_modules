import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/wave/list'
    },
    {
      path: '/wave/list',
      name: 'WaveList',
      component: () => import('../views/wave/WaveList.vue'),
      meta: { title: '波次管理' }
    },
    {
      path: '/wave/detail/:id',
      name: 'WaveDetail',
      component: () => import('../views/wave/WaveDetail.vue'),
      meta: { title: '波次详情' }
    },
    {
      path: '/wave/create',
      name: 'WaveCreate',
      component: () => import('../views/wave/WaveCreate.vue'),
      meta: { title: '新建波次' }
    },
    {
      path: '/wave/rules',
      name: 'WaveRuleList',
      component: () => import('../views/wave/WaveRuleList.vue'),
      meta: { title: '波次规则管理' }
    },
    {
      path: '/wave/rule/create',
      name: 'WaveRuleCreate',
      component: () => import('../views/wave/WaveRuleForm.vue'),
      meta: { title: '新建波次规则' }
    },
    {
      path: '/wave/rule/edit/:id',
      name: 'WaveRuleEdit',
      component: () => import('../views/wave/WaveRuleForm.vue'),
      meta: { title: '编辑波次规则' }
    }
  ]
})

export default router
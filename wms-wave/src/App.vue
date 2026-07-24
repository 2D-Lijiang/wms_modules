<template>
  <div class="app-container">
    <el-container>
      <el-header class="app-header">
        <div class="header-left">
          <h1 class="system-title">WMS 仓储管理系统</h1>
          <span class="module-badge">波次管理模块</span>
        </div>
        <div class="header-right">
          <span class="user-info">管理员</span>
        </div>
      </el-header>
      <el-container>
        <el-aside class="app-sidebar" width="200px">
          <el-menu
            :default-active="activeMenu"
            router
            background-color="#304156"
            text-color="#bfcbd9"
            active-text-color="#409EFF"
          >
            <el-menu-item index="/wave/list">
              <el-icon><List /></el-icon>
              <span>波次列表</span>
            </el-menu-item>
            <el-menu-item index="/wave/create">
              <el-icon><Plus /></el-icon>
              <span>新建波次</span>
            </el-menu-item>
            <el-menu-item index="/wave/rules">
              <el-icon><Setting /></el-icon>
              <span>波次规则管理</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-main class="app-main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/wave/rules') || path.startsWith('/wave/rule')) return '/wave/rules'
  if (path.startsWith('/wave/detail') || path.startsWith('/wave/create')) return path
  return '/wave/list'
})
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
.app-container { height: 100vh; }
.app-header {
  background: #1f2d3d;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px !important;
}
.header-left { display: flex; align-items: center; gap: 16px; }
.system-title { color: #fff; font-size: 18px; font-weight: 600; }
.module-badge {
  background: #409EFF;
  color: #fff;
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 12px;
}
.header-right { color: #bfcbd9; font-size: 14px; }
.app-sidebar { background: #304156; min-height: calc(100vh - 56px); }
.el-menu { border-right: none; }
.app-main { background: #f0f2f5; padding: 20px; min-height: calc(100vh - 56px); }
</style>
<template>
  <div class="rule-list-page">
    <div class="page-header">
      <h2>波次规则管理</h2>
      <el-button type="primary" @click="$router.push('/wave/rule/create')">
        <el-icon><Plus /></el-icon> 新建波次规则
      </el-button>
    </div>

    <el-card class="table-card" shadow="never">
      <el-table :data="store.waveRules" stripe style="width:100%">
        <el-table-column prop="priority" label="优先级" width="80" align="center" />
        <el-table-column prop="ruleName" label="规则名称" width="180" />
        <el-table-column prop="ruleCode" label="规则编码" width="180" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isUrgent ? 'danger' : 'info'" size="small">{{ row.isUrgent ? '加急规则' : '常规规则' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="maxOrderCount" label="订单容量" width="90" align="center" />
        <el-table-column label="阈值时间" width="90" align="center">
          <template #default="{ row }">{{ row.thresholdMinutes }}分钟</template>
        </el-table-column>
        <el-table-column label="适用库区" min-width="180">
          <template #default="{ row }">
            <el-tag v-for="zid in row.zoneIds" :key="zid" size="small" style="margin-right:4px">{{ zoneName(zid) }}</el-tag>
            <span v-if="row.zoneIds.length === 0">全部</span>
          </template>
        </el-table-column>
        <el-table-column label="指定拣货员" width="120">
          <template #default="{ row }">
            <span v-if="row.pickerIds.length > 0">{{ row.pickerIds.map(id => pickerName(id)).join('、') }}</span>
            <span v-else>不限</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="$router.push(`/wave/rule/edit/${row.id}`)">修改</el-button>
            <el-button link type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button link :type="row.status === 1 ? 'warning' : 'success'" size="small" @click="handleToggle(row)">
              {{ row.status === 1 ? '停用' : '启用' }}
            </el-button>
            <el-button link type="danger" size="small" :disabled="row.status === 1" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 查看规则详情弹窗 -->
    <el-dialog v-model="viewVisible" title="波次规则详情" width="600px">
      <el-descriptions v-if="viewRule" :column="2" border size="small">
        <el-descriptions-item label="规则编码">{{ viewRule.ruleCode }}</el-descriptions-item>
        <el-descriptions-item label="规则名称">{{ viewRule.ruleName }}</el-descriptions-item>
        <el-descriptions-item label="优先级">{{ viewRule.priority }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ viewRule.isUrgent ? '加急规则' : '常规规则' }}</el-descriptions-item>
        <el-descriptions-item label="订单容量">{{ viewRule.maxOrderCount }}单</el-descriptions-item>
        <el-descriptions-item label="阈值时间">{{ viewRule.thresholdMinutes }}分钟</el-descriptions-item>
        <el-descriptions-item label="适用库区" :span="2">{{ viewRule.zoneIds.map(z => zoneName(z)).join('、') || '全部' }}</el-descriptions-item>
        <el-descriptions-item label="指定拣货员" :span="2">{{ viewRule.pickerIds.map(id => pickerName(id)).join('、') || '不限' }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ viewRule.status === 1 ? '启用' : '停用' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewRule.createTime }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ viewRule.createUser }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWaveStore } from '../../stores/wave'
import { zones, pickers } from '../../mock/data'
import type { WaveRule } from '../../mock/data'

const store = useWaveStore()
const viewVisible = ref(false)
const viewRule = ref<WaveRule | null>(null)

function zoneName(id: string) { return zones.find(z => z.id === id)?.name || id }
function pickerName(id: string) { return pickers.find(p => p.id === id)?.name || id }

function handleView(rule: WaveRule) {
  viewRule.value = rule
  viewVisible.value = true
}

function handleToggle(rule: WaveRule) {
  store.toggleRuleStatus(rule.id)
  ElMessage.success(rule.status === 1 ? '规则已停用' : '规则已启用')
}

function handleDelete(rule: WaveRule) {
  ElMessageBox.confirm(`确认删除规则 "${rule.ruleName}"？`, '删除确认', { type: 'warning' }).then(() => {
    store.deleteRule(rule.id)
    ElMessage.success('规则已删除')
  }).catch(() => {})
}
</script>

<style scoped>
.rule-list-page { max-width: 1400px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-header h2 { font-size: 20px; }
</style>
<template>
  <div class="wave-list-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>波次管理</h2>
      <el-button type="primary" @click="$router.push('/wave/create')">
        <el-icon><Plus /></el-icon> 新建波次
      </el-button>
    </div>

    <!-- 筛选区 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="波次号">
          <el-input v-model="filterForm.waveNo" placeholder="输入波次号" clearable style="width:180px" />
        </el-form-item>
        <el-form-item label="波次状态">
          <el-select v-model="filterForm.waveStatus" placeholder="全部" clearable style="width:150px">
            <el-option v-for="opt in store.statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker v-model="filterForm.createTime" type="daterange" range-separator="至"
            start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" style="width:260px" />
        </el-form-item>
        <el-form-item label="波次策略">
          <el-select v-model="filterForm.ruleName" placeholder="全部" clearable style="width:160px">
            <el-option v-for="r in store.waveRules" :key="r.id" :label="r.ruleName" :value="r.ruleName" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="输入订单号" clearable style="width:180px" />
        </el-form-item>
        <el-form-item label="SKU名称">
          <el-input v-model="filterForm.skuName" placeholder="输入SKU名称" clearable style="width:180px" />
        </el-form-item>
        <el-form-item label="库区">
          <el-select v-model="filterForm.zone" placeholder="全部" clearable style="width:150px">
            <el-option label="A区-01" value="A区-01" />
            <el-option label="A区-02" value="A区-02" />
            <el-option label="B区-01" value="B区-01" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 功能区 -->
    <div class="action-bar">
      <el-button type="success" :disabled="selectedIds.length === 0" @click="handleExport">
        <el-icon><Download /></el-icon> 导出波次单
      </el-button>
      <el-button type="warning" :disabled="!canPrint" @click="handleBatchPrint">
        <el-icon><Printer /></el-icon> 打印波次单
      </el-button>
      <el-button type="danger" :disabled="!canCancel" @click="handleBatchCancel">
        <el-icon><Close /></el-icon> 取消波次
      </el-button>
    </div>

    <!-- 列表区 -->
    <el-card class="table-card" shadow="never">
      <el-table :data="filteredWaves" stripe style="width:100%" @selection-change="handleSelectionChange" v-loading="loading">
        <el-table-column type="selection" width="45" />
        <el-table-column prop="waveNo" label="波次号" width="180">
          <template #default="{ row }">
            <el-link type="primary" @click="$router.push(`/wave/detail/${row.id}`)">{{ row.waveNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="waveStatus" label="波次状态" width="130">
          <template #default="{ row }">
            <el-tag :type="statusColor(row.waveStatus) as any" size="small">{{ statusLabel(row.waveStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column prop="ruleName" label="波次策略" width="150" />
        <el-table-column prop="supplierName" label="供应商" width="120" />
        <el-table-column label="拣货员" width="120">
          <template #default="{ row }">{{ row.pickerNames.join('、') || '-' }}</template>
        </el-table-column>
        <el-table-column label="库区" width="150">
          <template #default="{ row }">{{ row.zoneNames.join('、') }}</template>
        </el-table-column>
        <el-table-column prop="totalOrderCount" label="订单数" width="80" align="center" />
        <el-table-column prop="totalSkuCount" label="SKU种类" width="80" align="center" />
        <el-table-column label="总数量" width="80" align="center">
          <template #default="{ row }">{{ row.totalQuantity }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="120" align="right">
          <template #default="{ row }">¥{{ row.totalAmount.toLocaleString() }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="$router.push(`/wave/detail/${row.id}`)">详情</el-button>
            <el-button link type="warning" size="small" v-if="row.waveStatus === 'PENDING'" @click="handlePrint(row)">打印</el-button>
            <el-button link type="danger" size="small" v-if="row.waveStatus === 'PENDING' || row.waveStatus === 'PRINTED'" @click="handleCancel(row)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <span class="total-info">共 {{ filteredWaves.length }} 条记录</span>
      </div>
    </el-card>

    <!-- 取消波次对话框 -->
    <el-dialog v-model="cancelDialogVisible" title="取消波次" width="450px">
      <el-form :model="cancelForm">
        <el-form-item label="波次号">
          <span>{{ cancelForm.waveNo }}</span>
        </el-form-item>
        <el-form-item label="取消原因" required>
          <el-input v-model="cancelForm.reason" type="textarea" :rows="3" placeholder="请输入取消原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmCancel" :disabled="!cancelForm.reason">确认取消波次</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWaveStore } from '../../stores/wave'
import { waveStatusMap, waveStatusColors } from '../../mock/data'
import type { Wave } from '../../mock/data'

const store = useWaveStore()
const loading = ref(false)
const selectedIds = ref<number[]>([])

const filterForm = reactive({
  waveNo: '',
  waveStatus: '',
  createTime: [] as string[],
  ruleName: '',
  orderNo: '',
  skuName: '',
  zone: ''
})

const filteredWaves = computed(() => {
  let list = store.waves
  if (filterForm.waveNo) list = list.filter(w => w.waveNo.includes(filterForm.waveNo))
  if (filterForm.waveStatus) list = list.filter(w => w.waveStatus === filterForm.waveStatus)
  if (filterForm.createTime.length === 2) {
    list = list.filter(w => {
      const d = w.createTime.slice(0, 10)
      return d >= filterForm.createTime[0] && d <= filterForm.createTime[1]
    })
  }
  if (filterForm.ruleName) list = list.filter(w => w.ruleName === filterForm.ruleName)
  if (filterForm.orderNo) {
    list = list.filter(w => {
      const details = store.getDetailsByWaveId(w.id)
      return details.some(d => d.orderNo.includes(filterForm.orderNo))
    })
  }
  if (filterForm.skuName) {
    list = list.filter(w => {
      const details = store.getDetailsByWaveId(w.id)
      return details.some(d => d.skuName.includes(filterForm.skuName))
    })
  }
  if (filterForm.zone) {
    list = list.filter(w => w.zoneNames.some(z => z.includes(filterForm.zone)))
  }
  return list
})

const canPrint = computed(() => {
  if (selectedIds.value.length === 0) return false
  return selectedIds.value.every(id => {
    const w = store.getWaveById(id)
    return w && w.waveStatus === 'PENDING'
  })
})

const canCancel = computed(() => {
  if (selectedIds.value.length === 0) return false
  return selectedIds.value.every(id => {
    const w = store.getWaveById(id)
    return w && (w.waveStatus === 'PENDING' || w.waveStatus === 'PRINTED')
  })
})

function statusLabel(status: string) { return waveStatusMap[status] || status }
function statusColor(status: string) { return waveStatusColors[status] || 'info' }

function handleSelectionChange(rows: Wave[]) {
  selectedIds.value = rows.map(r => r.id)
}

function handleSearch() { /* computed 自动响应 */ }
function handleReset() {
  filterForm.waveNo = ''
  filterForm.waveStatus = ''
  filterForm.createTime = []
  filterForm.ruleName = ''
  filterForm.orderNo = ''
  filterForm.skuName = ''
  filterForm.zone = ''
}

function handlePrint(row: Wave) {
  ElMessageBox.confirm(`确认打印波次单 ${row.waveNo}？`, '确认打印', { type: 'info' }).then(() => {
    store.printWave(row.id)
    ElMessage.success('波次单打印成功')
  }).catch(() => {})
}

function handleBatchPrint() {
  ElMessageBox.confirm(`确认批量打印 ${selectedIds.value.length} 个波次？`, '批量打印', { type: 'info' }).then(() => {
    selectedIds.value.forEach(id => store.printWave(id))
    ElMessage.success('批量打印完成')
    selectedIds.value = []
  }).catch(() => {})
}

const cancelDialogVisible = ref(false)
const cancelForm = reactive({ waveId: 0, waveNo: '', reason: '' })

function handleCancel(row: Wave) {
  cancelForm.waveId = row.id
  cancelForm.waveNo = row.waveNo
  cancelForm.reason = ''
  cancelDialogVisible.value = true
}

function handleBatchCancel() {
  cancelForm.waveId = 0
  cancelForm.waveNo = `已选 ${selectedIds.value.length} 个波次`
  cancelForm.reason = ''
  cancelDialogVisible.value = true
}

function confirmCancel() {
  if (cancelForm.waveId) {
    store.cancelWave(cancelForm.waveId, cancelForm.reason)
  } else {
    selectedIds.value.forEach(id => store.cancelWave(id, cancelForm.reason))
  }
  ElMessage.success('波次已取消')
  cancelDialogVisible.value = false
  selectedIds.value = []
}

function handleExport() {
  const waves = selectedIds.value.map(id => store.getWaveById(id)).filter(Boolean) as Wave[]
  let csv = '波次号,状态,创建时间,策略,供应商,拣货员,库区,订单数,SKU种类,总数量,总金额\n'
  waves.forEach(w => {
    csv += `${w.waveNo},${statusLabel(w.waveStatus)},${w.createTime},${w.ruleName},${w.supplierName},${w.pickerNames.join('/')},${w.zoneNames.join('/')},${w.totalOrderCount},${w.totalSkuCount},${w.totalQuantity},${w.totalAmount}\n`
  })
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = '波次导出.csv'; a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}
</script>

<style scoped>
.wave-list-page { max-width: 1400px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-header h2 { font-size: 20px; color: #303133; }
.filter-card { margin-bottom: 16px; }
.filter-card .el-form-item { margin-bottom: 8px; }
.action-bar { display: flex; gap: 12px; margin-bottom: 16px; }
.table-card { overflow-x: auto; }
.pagination-wrap { margin-top: 16px; text-align: right; }
.total-info { color: #909399; font-size: 13px; }
</style>
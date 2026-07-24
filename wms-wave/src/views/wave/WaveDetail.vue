<template>
  <div class="wave-detail-page" v-loading="loading">
    <div class="page-header">
      <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回列表</el-button>
      <h2>波次详情 - {{ wave?.waveNo }}</h2>
      <div class="header-actions">
        <el-button type="warning" v-if="wave?.waveStatus === 'PENDING'" @click="handlePrint">打印波次单</el-button>
        <el-button type="danger" v-if="wave && (wave.waveStatus === 'PENDING' || wave.waveStatus === 'PRINTED')" @click="handleCancel">取消波次</el-button>
        <el-button type="danger" v-if="wave?.waveStatus === 'BLOCKED'" @click="handleUnblock">解除拦截</el-button>
      </div>
    </div>

    <!-- 基础信息 -->
    <el-card class="info-card" shadow="never">
      <template #header><span class="card-title">基础信息</span></template>
      <el-descriptions :column="4" border size="small">
        <el-descriptions-item label="波次号">{{ wave?.waveNo }}</el-descriptions-item>
        <el-descriptions-item label="波次状态">
          <el-tag :type="statusColor(wave?.waveStatus) as any" size="small">{{ statusLabel(wave?.waveStatus) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="波次策略">{{ wave?.ruleName }}</el-descriptions-item>
        <el-descriptions-item label="波次类型">
          <el-tag :type="wave?.waveType === 'URGENT' ? 'danger' : 'info'" size="small">{{ wave?.waveType === 'URGENT' ? '加急波次' : '常规波次' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ wave?.createTime }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ wave?.createUser }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ wave?.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="拣货员">{{ wave?.pickerNames?.join('、') || '-' }}</el-descriptions-item>
        <el-descriptions-item label="库区">{{ wave?.zoneNames?.join('、') }}</el-descriptions-item>
        <el-descriptions-item label="订单数">{{ wave?.totalOrderCount }}</el-descriptions-item>
        <el-descriptions-item label="SKU种类">{{ wave?.totalSkuCount }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ wave?.totalQuantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ wave?.totalAmount?.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="打印时间">{{ wave?.printTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ wave?.completeTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="取消时间">{{ wave?.cancelTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="取消原因">{{ wave?.cancelReason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ wave?.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 波次明细 -->
    <el-card class="detail-card" shadow="never">
      <template #header><span class="card-title">波次明细（{{ details.length }} 条）</span></template>
      <el-table :data="details" stripe style="width:100%">
        <el-table-column prop="orderNo" label="订单号" width="170" />
        <el-table-column prop="skuName" label="SKU名称" width="180" />
        <el-table-column prop="skuCode" label="SKU编码" width="130" />
        <el-table-column prop="locationCode" label="库位" width="130" />
        <el-table-column prop="zoneName" label="库区" width="100" />
        <el-table-column prop="planQuantity" label="需拣数量" width="90" align="center" />
        <el-table-column label="实拣数量" width="90" align="center">
          <template #default="{ row }">{{ row.actualQuantity ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="单价" width="90" align="right">
          <template #default="{ row }">¥{{ row.unitPrice }}</template>
        </el-table-column>
        <el-table-column label="小计" width="120" align="right">
          <template #default="{ row }">¥{{ (row.planQuantity * row.unitPrice).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="60" align="center" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="detailStatusColor(row.status)" size="small">{{ detailStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 取消波次对话框 -->
    <el-dialog v-model="cancelDialogVisible" title="取消波次" width="450px">
      <el-form-item label="取消原因" required>
        <el-input v-model="cancelReason" type="textarea" :rows="3" placeholder="请输入取消原因" />
      </el-form-item>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmCancel" :disabled="!cancelReason">确认取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWaveStore } from '../../stores/wave'
import { waveStatusMap, waveStatusColors, detailStatusMap } from '../../mock/data'

const route = useRoute()
const router = useRouter()
const store = useWaveStore()
const loading = ref(false)
const cancelDialogVisible = ref(false)
const cancelReason = ref('')

const waveId = computed(() => Number(route.params.id))
const wave = computed(() => store.getWaveById(waveId.value))
const details = computed(() => store.getDetailsByWaveId(waveId.value))

function statusLabel(s?: string) { return s ? waveStatusMap[s] || s : '-' }
function statusColor(s?: string) { return s ? waveStatusColors[s] || 'info' : 'info' }
function detailStatusLabel(s: string) { return detailStatusMap[s] || s }
function detailStatusColor(s: string) {
  const map: Record<string, string> = { WAITING: 'info', PICKING: 'warning', DONE: 'success', SHORTAGE: 'danger', DAMAGED: 'danger' }
  return map[s] || 'info'
}

onMounted(() => {
  if (!wave.value) {
    ElMessage.warning('波次不存在')
    router.replace('/wave/list')
  }
})

function handlePrint() {
  ElMessageBox.confirm('确认打印波次单？', '确认打印', { type: 'info' }).then(() => {
    store.printWave(waveId.value)
    ElMessage.success('波次单打印成功')
  }).catch(() => {})
}

function handleCancel() {
  cancelReason.value = ''
  cancelDialogVisible.value = true
}

function confirmCancel() {
  store.cancelWave(waveId.value, cancelReason.value)
  ElMessage.success('波次已取消')
  cancelDialogVisible.value = false
}

function handleUnblock() {
  ElMessageBox.confirm('确认解除拦截？', '解除拦截', { type: 'warning' }).then(() => {
    store.unblockWave(waveId.value)
    ElMessage.success('拦截已解除')
  }).catch(() => {})
}
</script>

<style scoped>
.wave-detail-page { max-width: 1400px; }
.page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
.page-header h2 { font-size: 20px; flex: 1; }
.header-actions { display: flex; gap: 8px; }
.info-card { margin-bottom: 16px; }
.detail-card { margin-bottom: 16px; }
.card-title { font-weight: 600; font-size: 15px; }
</style>
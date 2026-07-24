<template>
  <div class="wave-create-page">
    <div class="page-header">
      <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
      <h2>新建波次</h2>
    </div>

    <el-card class="config-card" shadow="never">
      <template #header><span class="card-title">波次策略选择</span></template>
      <el-form :model="form" label-width="100px">
        <el-form-item label="波次规则">
          <el-select v-model="form.ruleId" placeholder="选择波次规则（可选）" clearable style="width:300px" @change="onRuleChange">
            <el-option v-for="r in enabledRules" :key="r.id" :label="`${r.ruleName}（容量${r.maxOrderCount}单/${r.thresholdMinutes}分钟）`" :value="r.id" />
          </el-select>
          <el-button link type="primary" style="margin-left:12px" @click="$router.push('/wave/rule/create')">+ 新建规则</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="filter-card" shadow="never">
      <template #header><span class="card-title">订单筛选条件</span></template>
      <el-form :model="filterForm" inline>
        <el-form-item label="店铺/货主">
          <el-select v-model="filterForm.shops" multiple placeholder="全部" clearable style="width:180px">
            <el-option v-for="s in shops" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="平台">
          <el-select v-model="filterForm.platforms" multiple placeholder="全部" clearable style="width:180px">
            <el-option v-for="p in platforms" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="物流商">
          <el-select v-model="filterForm.logistics" multiple placeholder="全部" clearable style="width:180px">
            <el-option v-for="l in logistics" :key="l" :label="l" :value="l" />
          </el-select>
        </el-form-item>
        <el-form-item label="库区">
          <el-select v-model="filterForm.zoneCodes" multiple placeholder="全部" clearable style="width:180px">
            <el-option v-for="z in zones" :key="z.id" :label="z.name" :value="z.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="收货地址">
          <el-input v-model="filterForm.region" placeholder="省/市/区" clearable style="width:160px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">筛选</el-button>
          <el-button @click="handleResetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="param-card" shadow="never">
      <template #header><span class="card-title">波次参数</span></template>
      <el-form :model="form" inline label-width="100px">
        <el-form-item label="波次订单容量">
          <el-input-number v-model="form.maxOrderCount" :min="1" :max="200" />
          <span class="unit">单</span>
        </el-form-item>
        <el-form-item label="阈值时间">
          <el-input-number v-model="form.thresholdMinutes" :min="5" :max="480" :step="5" />
          <span class="unit">分钟</span>
        </el-form-item>
        <el-form-item label="拣货员">
          <el-select v-model="form.pickerIds" multiple placeholder="选择拣货员" style="width:200px">
            <el-option v-for="p in pickers" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="preview-card" shadow="never">
      <template #header>
        <div class="preview-header">
          <span class="card-title">订单预览</span>
          <span class="selected-count">已选 {{ selectedOrderIds.length }} 单 / 容量上限 {{ form.maxOrderCount }} 单</span>
        </div>
      </template>
      <el-table :data="filteredOrderPool" stripe style="width:100%" @selection-change="handleOrderSelect" ref="orderTableRef">
        <el-table-column type="selection" width="45" :selectable="checkSelectable" />
        <el-table-column prop="orderNo" label="订单号" width="170" />
        <el-table-column label="SKU" min-width="180">
          <template #default="{ row }">
            <span v-for="(sku, i) in row.skuList" :key="sku.skuId">
              {{ sku.skuName }}×{{ sku.quantity }}<span v-if="i < row.skuList.length - 1">、</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="60" align="center">
          <template #default="{ row }">{{ row.skuList.reduce((s: number, sku: any) => s + sku.quantity, 0) }}</template>
        </el-table-column>
        <el-table-column prop="shopName" label="店铺" width="90" />
        <el-table-column prop="platformName" label="平台" width="80" />
        <el-table-column prop="logisticsName" label="物流商" width="100" />
        <el-table-column prop="receiverRegion" label="收货地址" width="130" />
        <el-table-column label="期望发货" width="100">
          <template #default="{ row }">{{ row.expectedShipTime.slice(5, 16) }}</template>
        </el-table-column>
        <el-table-column label="加急" width="60" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.isUrgent" type="danger" size="small">加急</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="库区" width="100">
          <template #default="{ row }">
            <span v-for="(sku, i) in row.skuList" :key="sku.skuId">
              {{ sku.zoneName }}<span v-if="i < row.skuList.length - 1">、</span>
            </span>
          </template>
        </el-table-column>
      </el-table>
      <div class="preview-footer">
        <span class="total-info">匹配 {{ filteredOrderPool.length }} 个订单</span>
      </div>
    </el-card>

    <div class="submit-bar">
      <el-button @click="$router.back()">取消</el-button>
      <el-button type="primary" :disabled="selectedOrderIds.length === 0" @click="handleCreateWave" :loading="submitting">
        确认生成波次（{{ selectedOrderIds.length }}单）
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useWaveStore } from '../../stores/wave'
import { shops, platforms, logistics, zones, pickers } from '../../mock/data'

const router = useRouter()
const store = useWaveStore()
const submitting = ref(false)
const selectedOrderIds = ref<number[]>([])

const form = reactive({
  ruleId: null as number | null,
  maxOrderCount: 50,
  thresholdMinutes: 30,
  pickerIds: [] as string[]
})

const filterForm = reactive({
  shops: [] as string[],
  platforms: [] as string[],
  logistics: [] as string[],
  zoneCodes: [] as string[],
  region: ''
})

const enabledRules = computed(() => store.waveRules.filter(r => r.status === 1))

const filteredOrderPool = computed(() => {
  let list = store.orderPool
  if (filterForm.shops.length > 0) list = list.filter(o => filterForm.shops.includes(o.shopName))
  if (filterForm.platforms.length > 0) list = list.filter(o => filterForm.platforms.includes(o.platformName))
  if (filterForm.logistics.length > 0) list = list.filter(o => filterForm.logistics.includes(o.logisticsName))
  if (filterForm.zoneCodes.length > 0) {
    list = list.filter(o => o.skuList.some(sku => filterForm.zoneCodes.includes(sku.zoneCode)))
  }
  if (filterForm.region) list = list.filter(o => o.receiverRegion.includes(filterForm.region))
  return list
})

function onRuleChange(ruleId: number | null) {
  if (ruleId) {
    const rule = store.getRuleById(ruleId)
    if (rule) {
      form.maxOrderCount = rule.maxOrderCount
      form.thresholdMinutes = rule.thresholdMinutes
      form.pickerIds = [...rule.pickerIds]
      filterForm.zoneCodes = [...rule.zoneIds]
    }
  }
}

function checkSelectable(row: any) {
  return selectedOrderIds.value.length < form.maxOrderCount || selectedOrderIds.value.includes(row.id)
}

function handleOrderSelect(rows: any[]) {
  selectedOrderIds.value = rows.map((r: any) => r.id)
}

function handleFilter() { /* computed 自动响应 */ }
function handleResetFilter() {
  filterForm.shops = []
  filterForm.platforms = []
  filterForm.logistics = []
  filterForm.zoneCodes = []
  filterForm.region = ''
}

function handleCreateWave() {
  if (selectedOrderIds.value.length === 0) {
    ElMessage.warning('请至少选择一个订单')
    return
  }
  submitting.value = true

  const selectedOrders = store.orderPool.filter(o => selectedOrderIds.value.includes(o.id))
  const zoneIds = [...new Set(selectedOrders.flatMap(o => o.skuList.map(s => s.zoneCode)))]
  const zoneNames = [...new Set(selectedOrders.flatMap(o => o.skuList.map(s => s.zoneName)))]

  const rule = form.ruleId ? store.getRuleById(form.ruleId) : null

  const wave = store.createWave({
    ruleId: form.ruleId,
    ruleName: rule?.ruleName || '手动创建',
    zoneIds,
    zoneNames,
    supplierId: null,
    supplierName: '-',
    pickerIds: form.pickerIds,
    pickerNames: form.pickerIds.map(id => pickers.find(p => p.id === id)?.name || id),
    orderIds: selectedOrderIds.value
  })

  setTimeout(() => {
    submitting.value = false
    ElMessage.success(`波次 ${wave.waveNo} 创建成功，已锁定库存`)
    router.push(`/wave/detail/${wave.id}`)
  }, 500)
}
</script>

<style scoped>
.wave-create-page { max-width: 1400px; }
.page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
.page-header h2 { font-size: 20px; }
.card-title { font-weight: 600; font-size: 15px; }
.config-card, .filter-card, .param-card, .preview-card { margin-bottom: 16px; }
.unit { margin-left: 6px; color: #909399; font-size: 13px; }
.preview-header { display: flex; justify-content: space-between; align-items: center; }
.selected-count { color: #409EFF; font-weight: 600; font-size: 14px; }
.preview-footer { margin-top: 12px; text-align: right; }
.total-info { color: #909399; font-size: 13px; }
.submit-bar { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 0; }
</style>
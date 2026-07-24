<template>
  <div class="rule-form-page">
    <div class="page-header">
      <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
      <h2>{{ isEdit ? '编辑波次规则' : '新建波次规则' }}</h2>
    </div>

    <el-card class="form-card" shadow="never">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" style="max-width:800px">
        <el-divider content-position="left">基本信息</el-divider>
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="form.ruleName" placeholder="请输入规则名称" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number v-model="form.priority" :min="1" :max="99" />
          <span class="tip">数字越小优先级越高</span>
        </el-form-item>
        <el-form-item label="是否加急规则">
          <el-switch v-model="form.isUrgent" active-text="是" inactive-text="否" />
        </el-form-item>

        <el-divider content-position="left">订单筛选维度</el-divider>
        <el-form-item label="店铺/货主">
          <el-select v-model="form.filterShopIds" multiple placeholder="不限" clearable style="width:100%">
            <el-option v-for="s in shops" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="平台">
          <el-select v-model="form.filterPlatformIds" multiple placeholder="不限" clearable style="width:100%">
            <el-option v-for="p in platforms" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="物流商">
          <el-select v-model="form.filterLogisticsIds" multiple placeholder="不限" clearable style="width:100%">
            <el-option v-for="l in logistics" :key="l" :label="l" :value="l" />
          </el-select>
        </el-form-item>
        <el-form-item label="收货地址">
          <el-input v-model="form.filterReceiverRegion" placeholder="省/市/区，留空不限" clearable />
        </el-form-item>

        <el-divider content-position="left">资源分配</el-divider>
        <el-form-item label="适用库区" prop="zoneIds">
          <el-select v-model="form.zoneIds" multiple placeholder="请选择库区（必选）" style="width:100%">
            <el-option v-for="z in zones" :key="z.id" :label="z.name" :value="z.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="指定拣货员">
          <el-select v-model="form.pickerIds" multiple placeholder="不限" clearable style="width:100%">
            <el-option v-for="p in pickers" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>

        <el-divider content-position="left">波次触发参数</el-divider>
        <el-form-item label="波次订单容量" prop="maxOrderCount">
          <el-input-number v-model="form.maxOrderCount" :min="1" :max="200" />
          <span class="tip">单波次最多包含订单数</span>
        </el-form-item>
        <el-form-item label="阈值时间" prop="thresholdMinutes">
          <el-input-number v-model="form.thresholdMinutes" :min="5" :max="480" :step="5" />
          <span class="tip">最早订单等待超时自动触发创建（分钟）</span>
        </el-form-item>

        <el-divider content-position="left">状态</el-divider>
        <el-form-item label="启用状态">
          <el-switch v-model="form.statusBool" active-text="启用" inactive-text="停用" />
        </el-form-item>

        <el-divider />
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '保存修改' : '确认创建' }}
          </el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useWaveStore } from '../../stores/wave'
import { shops, platforms, logistics, zones, pickers } from '../../mock/data'

const route = useRoute()
const router = useRouter()
const store = useWaveStore()
const formRef = ref()
const submitting = ref(false)

const isEdit = computed(() => route.name === 'WaveRuleEdit')
const ruleId = computed(() => Number(route.params.id))

const form = reactive({
  ruleName: '',
  priority: 1,
  isUrgent: false,
  filterShopIds: [] as string[],
  filterPlatformIds: [] as string[],
  filterLogisticsIds: [] as string[],
  filterReceiverRegion: '',
  zoneIds: [] as string[],
  pickerIds: [] as string[],
  maxOrderCount: 50,
  thresholdMinutes: 30,
  statusBool: true
})

const rules = {
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  zoneIds: [{ required: true, message: '请选择至少一个库区', trigger: 'change' }],
  maxOrderCount: [{ required: true, message: '请设置订单容量', trigger: 'blur' }],
  thresholdMinutes: [{ required: true, message: '请设置阈值时间', trigger: 'blur' }]
}

onMounted(() => {
  if (isEdit.value) {
    const rule = store.getRuleById(ruleId.value)
    if (rule) {
      form.ruleName = rule.ruleName
      form.priority = rule.priority
      form.isUrgent = rule.isUrgent
      form.filterShopIds = [...rule.filterShopIds]
      form.filterPlatformIds = [...rule.filterPlatformIds]
      form.filterLogisticsIds = [...rule.filterLogisticsIds]
      form.filterReceiverRegion = rule.filterReceiverRegions[0] || ''
      form.zoneIds = [...rule.zoneIds]
      form.pickerIds = [...rule.pickerIds]
      form.maxOrderCount = rule.maxOrderCount
      form.thresholdMinutes = rule.thresholdMinutes
      form.statusBool = rule.status === 1
    } else {
      ElMessage.warning('规则不存在')
      router.replace('/wave/rules')
    }
  }
})

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true

  const data = {
    ruleName: form.ruleName,
    priority: form.priority,
    isUrgent: form.isUrgent,
    filterShopIds: form.filterShopIds,
    filterPlatformIds: form.filterPlatformIds,
    filterSkuIds: [],
    filterLogisticsIds: form.filterLogisticsIds,
    filterReceiverRegions: form.filterReceiverRegion ? [form.filterReceiverRegion] : [],
    zoneIds: form.zoneIds,
    supplierIds: [],
    pickerIds: form.pickerIds,
    maxOrderCount: form.maxOrderCount,
    thresholdMinutes: form.thresholdMinutes,
    status: form.statusBool ? 1 as const : 0 as const,
    createUser: '当前用户'
  }

  if (isEdit.value) {
    store.updateRule(ruleId.value, data)
    ElMessage.success('规则修改成功')
  } else {
    store.addRule(data)
    ElMessage.success('规则创建成功')
  }

  setTimeout(() => {
    submitting.value = false
    router.push('/wave/rules')
  }, 300)
}
</script>

<style scoped>
.rule-form-page { max-width: 900px; }
.page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
.page-header h2 { font-size: 20px; }
.tip { margin-left: 8px; color: #909399; font-size: 12px; }
</style>
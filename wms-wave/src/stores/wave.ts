import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Wave, WaveRule, WaveDetail, OrderInPool } from '../mock/data'
import {
  mockWaves, mockWaveRules, mockWaveDetails, mockOrderPool, waveStatusMap
} from '../mock/data'

let waveIdCounter = 6
let ruleIdCounter = 5
let detailIdCounter = 8

export const useWaveStore = defineStore('wave', () => {
  // ========== State ==========
  const waves = ref<Wave[]>([...mockWaves])
  const waveRules = ref<WaveRule[]>([...mockWaveRules])
  const waveDetails = ref<WaveDetail[]>([...mockWaveDetails])
  const orderPool = ref<OrderInPool[]>([...mockOrderPool])

  // ========== Getters ==========
  const getWaveById = (id: number) => waves.value.find(w => w.id === id)
  const getWaveByNo = (waveNo: string) => waves.value.find(w => w.waveNo === waveNo)
  const getRuleById = (id: number) => waveRules.value.find(r => r.id === id)
  const getDetailsByWaveId = (waveId: number) => waveDetails.value.filter(d => d.waveId === waveId)

  const statusOptions = computed(() =>
    Object.entries(waveStatusMap).map(([value, label]) => ({ value, label }))
  )

  // ========== 波次规则操作 ==========
  function addRule(rule: Omit<WaveRule, 'id' | 'ruleCode' | 'createTime'>) {
    const id = ruleIdCounter++
    const code = 'WR' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + String(id).padStart(4, '0')
    waveRules.value.push({
      ...rule,
      id,
      ruleCode: code,
      createTime: new Date().toLocaleString('zh-CN')
    })
  }

  function updateRule(id: number, data: Partial<WaveRule>) {
    const idx = waveRules.value.findIndex(r => r.id === id)
    if (idx > -1) {
      waveRules.value[idx] = { ...waveRules.value[idx], ...data }
    }
  }

  function toggleRuleStatus(id: number) {
    const rule = waveRules.value.find(r => r.id === id)
    if (rule) {
      rule.status = rule.status === 1 ? 0 : 1
    }
  }

  function deleteRule(id: number) {
    const idx = waveRules.value.findIndex(r => r.id === id)
    if (idx > -1) {
      waveRules.value.splice(idx, 1)
    }
  }

  // ========== 波次操作 ==========
  function generateWaveNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const count = waves.value.filter(w => w.createTime.includes(date)).length + 1
    return 'WAVE' + date + String(count).padStart(3, '0')
  }

  function createWave(params: {
    ruleId: number | null
    ruleName: string
    zoneIds: string[]
    zoneNames: string[]
    supplierId: number | null
    supplierName: string
    pickerIds: string[]
    pickerNames: string[]
    orderIds: number[]
  }): Wave {
    const id = waveIdCounter++
    const selectedOrders = orderPool.value.filter(o => params.orderIds.includes(o.id))
    const totalQty = selectedOrders.reduce((sum, o) => sum + o.skuList.reduce((s, sku) => s + sku.quantity, 0), 0)
    const totalAmt = selectedOrders.reduce((sum, o) => sum + o.skuList.reduce((s, sku) => s + sku.quantity * sku.unitPrice, 0), 0)
    const allSkus = new Set<number>()
    selectedOrders.forEach(o => o.skuList.forEach(sku => allSkus.add(sku.skuId)))

    const wave: Wave = {
      id,
      waveNo: generateWaveNo(),
      parentWaveId: null,
      waveType: params.ruleId === 2 ? 'URGENT' : 'NORMAL',
      ruleId: params.ruleId,
      ruleName: params.ruleName,
      waveStatus: 'PENDING',
      zoneIds: params.zoneIds,
      zoneNames: params.zoneNames,
      supplierId: params.supplierId,
      supplierName: params.supplierName,
      pickerIds: params.pickerIds,
      pickerNames: params.pickerNames,
      totalOrderCount: params.orderIds.length,
      totalSkuCount: allSkus.size,
      totalQuantity: totalQty,
      totalAmount: Math.round(totalAmt * 100) / 100,
      containerId: null,
      containerCode: '',
      printTime: null,
      completeTime: null,
      cancelTime: null,
      cancelReason: '',
      createTime: new Date().toLocaleString('zh-CN'),
      createUser: '当前用户',
      remark: ''
    }
    waves.value.unshift(wave)

    // 生成明细
    let sortOrder = 0
    selectedOrders.forEach(order => {
      order.skuList.forEach(sku => {
        detailIdCounter++
        waveDetails.value.push({
          id: detailIdCounter,
          waveId: wave.id,
          waveNo: wave.waveNo,
          orderId: order.id,
          orderNo: order.orderNo,
          skuId: sku.skuId,
          skuCode: sku.skuCode,
          skuName: sku.skuName,
          locationId: detailIdCounter,
          locationCode: sku.locationCode,
          zoneId: 1,
          zoneCode: sku.zoneCode,
          zoneName: sku.zoneName,
          planQuantity: sku.quantity,
          actualQuantity: null,
          unitPrice: sku.unitPrice,
          sortOrder: ++sortOrder,
          status: 'WAITING',
          createTime: new Date().toLocaleString('zh-CN')
        })
      })
    })

    // 从订单池移除已选订单
    orderPool.value = orderPool.value.filter(o => !params.orderIds.includes(o.id))

    return wave
  }

  function printWave(waveId: number) {
    const wave = waves.value.find(w => w.id === waveId)
    if (wave && wave.waveStatus === 'PENDING') {
      wave.waveStatus = 'PRINTED'
      wave.printTime = new Date().toLocaleString('zh-CN')
    }
  }

  function cancelWave(waveId: number, reason: string) {
    const wave = waves.value.find(w => w.id === waveId)
    if (wave && (wave.waveStatus === 'PENDING' || wave.waveStatus === 'PRINTED')) {
      wave.waveStatus = 'CANCELLED'
      wave.cancelTime = new Date().toLocaleString('zh-CN')
      wave.cancelReason = reason
    }
  }

  function blockWave(waveId: number, reason: string) {
    const wave = waves.value.find(w => w.id === waveId)
    if (wave) {
      wave.waveStatus = 'BLOCKED'
      wave.remark = reason
    }
  }

  function unblockWave(waveId: number) {
    const wave = waves.value.find(w => w.id === waveId)
    if (wave && wave.waveStatus === 'BLOCKED') {
      wave.waveStatus = 'PENDING'
      wave.remark = ''
    }
  }

  return {
    waves, waveRules, waveDetails, orderPool, statusOptions,
    getWaveById, getWaveByNo, getRuleById, getDetailsByWaveId,
    addRule, updateRule, toggleRuleStatus, deleteRule,
    createWave, printWave, cancelWave, blockWave, unblockWave
  }
})
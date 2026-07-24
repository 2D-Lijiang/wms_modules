// ============================================================
// 波次管理模块 Mock 数据
// ============================================================

// 波次规则
export interface WaveRule {
  id: number
  ruleCode: string
  ruleName: string
  priority: number
  maxOrderCount: number
  thresholdMinutes: number
  isUrgent: boolean
  status: 0 | 1  // 0=停用 1=启用
  filterShopIds: string[]
  filterPlatformIds: string[]
  filterSkuIds: string[]
  filterLogisticsIds: string[]
  filterReceiverRegions: string[]
  zoneIds: string[]
  supplierIds: string[]
  pickerIds: string[]
  createTime: string
  createUser: string
}

// 波次主表
export interface Wave {
  id: number
  waveNo: string
  parentWaveId: number | null
  waveType: 'URGENT' | 'NORMAL'
  ruleId: number | null
  ruleName: string
  waveStatus: 'PENDING' | 'PRINTED' | 'CANCELLED' | 'COMPLETED' | 'BLOCKED'
  zoneIds: string[]
  zoneNames: string[]
  supplierId: number | null
  supplierName: string
  pickerIds: string[]
  pickerNames: string[]
  totalOrderCount: number
  totalSkuCount: number
  totalQuantity: number
  totalAmount: number
  containerId: number | null
  containerCode: string
  printTime: string | null
  completeTime: string | null
  cancelTime: string | null
  cancelReason: string
  createTime: string
  createUser: string
  remark: string
}

// 波次明细
export interface WaveDetail {
  id: number
  waveId: number
  waveNo: string
  orderId: number
  orderNo: string
  skuId: number
  skuCode: string
  skuName: string
  locationId: number
  locationCode: string
  zoneId: number
  zoneCode: string
  zoneName: string
  planQuantity: number
  actualQuantity: number | null
  unitPrice: number
  sortOrder: number
  status: 'WAITING' | 'PICKING' | 'DONE' | 'SHORTAGE' | 'DAMAGED'
  createTime: string
}

// 订单池（待波次订单）
export interface OrderInPool {
  id: number
  orderNo: string
  shopName: string
  platformName: string
  logisticsName: string
  receiverRegion: string
  expectedShipTime: string
  isUrgent: boolean
  skuList: {
    skuId: number
    skuCode: string
    skuName: string
    quantity: number
    unitPrice: number
    locationCode: string
    zoneCode: string
    zoneName: string
  }[]
  createTime: string
}

// ==================== Mock 波次规则数据 ====================
export const mockWaveRules: WaveRule[] = [
  {
    id: 1, ruleCode: 'WR20260720001', ruleName: '常规波次-A区',
    priority: 1, maxOrderCount: 50, thresholdMinutes: 30,
    isUrgent: false, status: 1,
    filterShopIds: [], filterPlatformIds: [], filterSkuIds: [],
    filterLogisticsIds: [], filterReceiverRegions: [],
    zoneIds: ['Z001', 'Z002'], supplierIds: [], pickerIds: ['P001'],
    createTime: '2026-07-20 09:00:00', createUser: '王五'
  },
  {
    id: 2, ruleCode: 'WR20260720002', ruleName: '加急波次-全库区',
    priority: 2, maxOrderCount: 20, thresholdMinutes: 10,
    isUrgent: true, status: 1,
    filterShopIds: [], filterPlatformIds: [], filterSkuIds: [],
    filterLogisticsIds: [], filterReceiverRegions: [],
    zoneIds: ['Z001', 'Z002', 'Z003'], supplierIds: [], pickerIds: ['P002'],
    createTime: '2026-07-20 10:00:00', createUser: '王五'
  },
  {
    id: 3, ruleCode: 'WR20260720003', ruleName: '常规波次-B区',
    priority: 3, maxOrderCount: 40, thresholdMinutes: 45,
    isUrgent: false, status: 1,
    filterShopIds: [], filterPlatformIds: [], filterSkuIds: [],
    filterLogisticsIds: [], filterReceiverRegions: [],
    zoneIds: ['Z003'], supplierIds: [], pickerIds: ['P003'],
    createTime: '2026-07-20 11:00:00', createUser: '李四'
  },
  {
    id: 4, ruleCode: 'WR20260721001', ruleName: '供应商A专用波次',
    priority: 4, maxOrderCount: 30, thresholdMinutes: 60,
    isUrgent: false, status: 0,
    filterShopIds: [], filterPlatformIds: [], filterSkuIds: [],
    filterLogisticsIds: [], filterReceiverRegions: [],
    zoneIds: ['Z001'], supplierIds: ['S001'], pickerIds: [],
    createTime: '2026-07-21 08:00:00', createUser: '李四'
  }
]

// ==================== Mock 波次主表数据 ====================
export const mockWaves: Wave[] = [
  {
    id: 1, waveNo: 'WAVE20260723001', parentWaveId: null,
    waveType: 'NORMAL', ruleId: 1, ruleName: '常规波次-A区',
    waveStatus: 'PENDING',
    zoneIds: ['Z001', 'Z002'], zoneNames: ['A区-01', 'A区-02'],
    supplierId: null, supplierName: '-',
    pickerIds: ['P001'], pickerNames: ['张三'],
    totalOrderCount: 35, totalSkuCount: 12, totalQuantity: 350, totalAmount: 12500,
    containerId: null, containerCode: '',
    printTime: null, completeTime: null, cancelTime: null, cancelReason: '',
    createTime: '2026-07-23 09:00:00', createUser: '王五', remark: ''
  },
  {
    id: 2, waveNo: 'WAVE20260723002', parentWaveId: null,
    waveType: 'URGENT', ruleId: 2, ruleName: '加急波次-全库区',
    waveStatus: 'PRINTED',
    zoneIds: ['Z001'], zoneNames: ['A区-01'],
    supplierId: null, supplierName: '-',
    pickerIds: ['P002'], pickerNames: ['李四'],
    totalOrderCount: 18, totalSkuCount: 8, totalQuantity: 180, totalAmount: 8900,
    containerId: 1, containerCode: 'CTN-001',
    printTime: '2026-07-23 09:15:00', completeTime: null, cancelTime: null, cancelReason: '',
    createTime: '2026-07-23 08:30:00', createUser: '系统自动', remark: ''
  },
  {
    id: 3, waveNo: 'WAVE20260723003', parentWaveId: null,
    waveType: 'NORMAL', ruleId: 3, ruleName: '常规波次-B区',
    waveStatus: 'COMPLETED',
    zoneIds: ['Z003'], zoneNames: ['B区-01'],
    supplierId: null, supplierName: '-',
    pickerIds: ['P003'], pickerNames: ['赵六'],
    totalOrderCount: 40, totalSkuCount: 15, totalQuantity: 400, totalAmount: 15600,
    containerId: 2, containerCode: 'CTN-002',
    printTime: '2026-07-23 07:00:00', completeTime: '2026-07-23 08:00:00', cancelTime: null, cancelReason: '',
    createTime: '2026-07-23 06:30:00', createUser: '系统自动', remark: ''
  },
  {
    id: 4, waveNo: 'WAVE20260722001', parentWaveId: null,
    waveType: 'NORMAL', ruleId: 1, ruleName: '常规波次-A区',
    waveStatus: 'CANCELLED',
    zoneIds: ['Z001'], zoneNames: ['A区-01'],
    supplierId: null, supplierName: '-',
    pickerIds: ['P001'], pickerNames: ['张三'],
    totalOrderCount: 25, totalSkuCount: 10, totalQuantity: 250, totalAmount: 7800,
    containerId: null, containerCode: '',
    printTime: null, completeTime: null,
    cancelTime: '2026-07-22 15:00:00', cancelReason: '客户批量取消订单',
    createTime: '2026-07-22 14:00:00', createUser: '王五', remark: ''
  },
  {
    id: 5, waveNo: 'WAVE20260723004', parentWaveId: null,
    waveType: 'NORMAL', ruleId: 1, ruleName: '常规波次-A区',
    waveStatus: 'BLOCKED',
    zoneIds: ['Z002'], zoneNames: ['A区-02'],
    supplierId: 1, supplierName: '供应商A',
    pickerIds: ['P001'], pickerNames: ['张三'],
    totalOrderCount: 22, totalSkuCount: 9, totalQuantity: 220, totalAmount: 9200,
    containerId: null, containerCode: '',
    printTime: '2026-07-23 10:00:00', completeTime: null, cancelTime: null, cancelReason: '',
    createTime: '2026-07-23 09:30:00', createUser: '王五', remark: '部分SKU缺货，已拦截'
  }
]

// ==================== Mock 波次明细数据 ====================
export const mockWaveDetails: WaveDetail[] = [
  { id: 1, waveId: 1, waveNo: 'WAVE20260723001', orderId: 1, orderNo: 'ORD20260723001', skuId: 1, skuCode: 'SKU001', skuName: 'iPhone 15 手机壳', locationId: 1, locationCode: 'A-01-01-01', zoneId: 1, zoneCode: 'Z001', zoneName: 'A区-01', planQuantity: 10, actualQuantity: null, unitPrice: 29.9, sortOrder: 1, status: 'WAITING', createTime: '2026-07-23 09:00:00' },
  { id: 2, waveId: 1, waveNo: 'WAVE20260723001', orderId: 1, orderNo: 'ORD20260723001', skuId: 2, skuCode: 'SKU002', skuName: 'USB-C 数据线', locationId: 1, locationCode: 'A-01-01-01', zoneId: 1, zoneCode: 'Z001', zoneName: 'A区-01', planQuantity: 5, actualQuantity: null, unitPrice: 19.9, sortOrder: 2, status: 'WAITING', createTime: '2026-07-23 09:00:00' },
  { id: 3, waveId: 1, waveNo: 'WAVE20260723001', orderId: 2, orderNo: 'ORD20260723002', skuId: 3, skuCode: 'SKU003', skuName: '蓝牙耳机', locationId: 2, locationCode: 'A-01-01-02', zoneId: 1, zoneCode: 'Z001', zoneName: 'A区-01', planQuantity: 3, actualQuantity: null, unitPrice: 199, sortOrder: 3, status: 'WAITING', createTime: '2026-07-23 09:00:00' },
  { id: 4, waveId: 1, waveNo: 'WAVE20260723001', orderId: 3, orderNo: 'ORD20260723003', skuId: 4, skuCode: 'SKU004', skuName: '无线充电器', locationId: 3, locationCode: 'A-02-01-01', zoneId: 2, zoneCode: 'Z002', zoneName: 'A区-02', planQuantity: 8, actualQuantity: null, unitPrice: 89, sortOrder: 4, status: 'WAITING', createTime: '2026-07-23 09:00:00' },
  { id: 5, waveId: 2, waveNo: 'WAVE20260723002', orderId: 10, orderNo: 'ORD20260723010', skuId: 5, skuCode: 'SKU005', skuName: 'MacBook Pro 14寸', locationId: 5, locationCode: 'A-01-02-01', zoneId: 1, zoneCode: 'Z001', zoneName: 'A区-01', planQuantity: 2, actualQuantity: null, unitPrice: 14999, sortOrder: 1, status: 'WAITING', createTime: '2026-07-23 08:30:00' },
  { id: 6, waveId: 3, waveNo: 'WAVE20260723003', orderId: 20, orderNo: 'ORD20260723020', skuId: 6, skuCode: 'SKU006', skuName: '机械键盘', locationId: 10, locationCode: 'B-01-01-01', zoneId: 3, zoneCode: 'Z003', zoneName: 'B区-01', planQuantity: 12, actualQuantity: 12, unitPrice: 399, sortOrder: 1, status: 'DONE', createTime: '2026-07-23 06:30:00' },
  { id: 7, waveId: 5, waveNo: 'WAVE20260723004', orderId: 30, orderNo: 'ORD20260723030', skuId: 7, skuCode: 'SKU007', skuName: 'iPad 保护套', locationId: 6, locationCode: 'A-02-01-02', zoneId: 2, zoneCode: 'Z002', zoneName: 'A区-02', planQuantity: 20, actualQuantity: null, unitPrice: 79, sortOrder: 1, status: 'SHORTAGE', createTime: '2026-07-23 09:30:00' }
]

// ==================== Mock 订单池数据 ====================
export const mockOrderPool: OrderInPool[] = [
  {
    id: 100, orderNo: 'ORD20260723100', shopName: '旗舰店', platformName: '淘宝',
    logisticsName: '顺丰速运', receiverRegion: '北京市朝阳区',
    expectedShipTime: '2026-07-24 18:00:00', isUrgent: false,
    skuList: [
      { skuId: 1, skuCode: 'SKU001', skuName: 'iPhone 15 手机壳', quantity: 10, unitPrice: 29.9, locationCode: 'A-01-01-01', zoneCode: 'Z001', zoneName: 'A区-01' },
      { skuId: 2, skuCode: 'SKU002', skuName: 'USB-C 数据线', quantity: 5, unitPrice: 19.9, locationCode: 'A-01-01-01', zoneCode: 'Z001', zoneName: 'A区-01' }
    ],
    createTime: '2026-07-23 08:00:00'
  },
  {
    id: 101, orderNo: 'ORD20260723101', shopName: '专营店', platformName: '京东',
    logisticsName: '京东物流', receiverRegion: '上海市浦东新区',
    expectedShipTime: '2026-07-24 12:00:00', isUrgent: true,
    skuList: [
      { skuId: 5, skuCode: 'SKU005', skuName: 'MacBook Pro 14寸', quantity: 1, unitPrice: 14999, locationCode: 'A-01-02-01', zoneCode: 'Z001', zoneName: 'A区-01' }
    ],
    createTime: '2026-07-23 07:30:00'
  },
  {
    id: 102, orderNo: 'ORD20260723102', shopName: '旗舰店', platformName: '拼多多',
    logisticsName: '中通快递', receiverRegion: '广州市天河区',
    expectedShipTime: '2026-07-25 18:00:00', isUrgent: false,
    skuList: [
      { skuId: 3, skuCode: 'SKU003', skuName: '蓝牙耳机', quantity: 3, unitPrice: 199, locationCode: 'A-01-01-02', zoneCode: 'Z001', zoneName: 'A区-01' },
      { skuId: 4, skuCode: 'SKU004', skuName: '无线充电器', quantity: 2, unitPrice: 89, locationCode: 'A-02-01-01', zoneCode: 'Z002', zoneName: 'A区-02' }
    ],
    createTime: '2026-07-23 08:30:00'
  },
  {
    id: 103, orderNo: 'ORD20260723103', shopName: '品牌店', platformName: '抖音',
    logisticsName: '圆通速递', receiverRegion: '深圳市南山区',
    expectedShipTime: '2026-07-24 20:00:00', isUrgent: false,
    skuList: [
      { skuId: 6, skuCode: 'SKU006', skuName: '机械键盘', quantity: 5, unitPrice: 399, locationCode: 'B-01-01-01', zoneCode: 'Z003', zoneName: 'B区-01' },
      { skuId: 7, skuCode: 'SKU007', skuName: 'iPad 保护套', quantity: 8, unitPrice: 79, locationCode: 'A-02-01-02', zoneCode: 'Z002', zoneName: 'A区-02' }
    ],
    createTime: '2026-07-23 09:00:00'
  },
  {
    id: 104, orderNo: 'ORD20260723104', shopName: '旗舰店', platformName: '淘宝',
    logisticsName: '顺丰速运', receiverRegion: '杭州市西湖区',
    expectedShipTime: '2026-07-25 10:00:00', isUrgent: false,
    skuList: [
      { skuId: 1, skuCode: 'SKU001', skuName: 'iPhone 15 手机壳', quantity: 20, unitPrice: 29.9, locationCode: 'A-01-01-01', zoneCode: 'Z001', zoneName: 'A区-01' }
    ],
    createTime: '2026-07-23 09:15:00'
  },
  {
    id: 105, orderNo: 'ORD20260723105', shopName: '专营店', platformName: '京东',
    logisticsName: '京东物流', receiverRegion: '成都市武侯区',
    expectedShipTime: '2026-07-25 16:00:00', isUrgent: false,
    skuList: [
      { skuId: 4, skuCode: 'SKU004', skuName: '无线充电器', quantity: 6, unitPrice: 89, locationCode: 'A-02-01-01', zoneCode: 'Z002', zoneName: 'A区-02' },
      { skuId: 2, skuCode: 'SKU002', skuName: 'USB-C 数据线', quantity: 15, unitPrice: 19.9, locationCode: 'A-01-01-01', zoneCode: 'Z001', zoneName: 'A区-01' }
    ],
    createTime: '2026-07-23 09:30:00'
  }
]

// ==================== 基础数据 ====================
export const zones = [
  { id: 'Z001', name: 'A区-01' },
  { id: 'Z002', name: 'A区-02' },
  { id: 'Z003', name: 'B区-01' }
]

export const suppliers = [
  { id: 1, name: '供应商A' },
  { id: 2, name: '供应商B' },
  { id: 3, name: '供应商C' }
]

export const pickers = [
  { id: 'P001', name: '张三' },
  { id: 'P002', name: '李四' },
  { id: 'P003', name: '赵六' },
  { id: 'P004', name: '钱七' }
]

export const shops = ['旗舰店', '专营店', '品牌店', '折扣店']
export const platforms = ['淘宝', '京东', '拼多多', '抖音', '快手']
export const logistics = ['顺丰速运', '京东物流', '中通快递', '圆通速递', '韵达快递', '申通快递']

export const waveStatusMap: Record<string, string> = {
  PENDING: '待打单/待波次',
  PRINTED: '已打印',
  CANCELLED: '已撤销',
  COMPLETED: '已完成',
  BLOCKED: '已拦截'
}

export const waveStatusColors: Record<string, string> = {
  PENDING: 'warning',
  PRINTED: 'primary',
  CANCELLED: 'info',
  COMPLETED: 'success',
  BLOCKED: 'danger'
}

export const detailStatusMap: Record<string, string> = {
  WAITING: '待拣货',
  PICKING: '拣货中',
  DONE: '已完成',
  SHORTAGE: '缺货',
  DAMAGED: '货损'
}
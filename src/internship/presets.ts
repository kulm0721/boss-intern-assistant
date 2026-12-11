import { splitKeywords } from './policy.ts'
import type { DeliveryRecord } from './delivery.ts'

export const QUICK_DIRECTIONS = ['Java', '前端', 'Python', 'C++', 'Go', '产品', '测试', '算法', '数据分析', '运营'] as const

export const QUICK_CITIES = ['北京', '上海', '深圳', '杭州', '广州', '成都', '南京', '武汉', '西安', '苏州'] as const

// BOSS 直聘常用城市代码映射，用于“打开实习搜索”直接定位目标城市。
export const BOSS_CITY_CODES: Record<string, string> = {
  全国: '100010000',
  北京: '101010100',
  上海: '101020100',
  天津: '101030100',
  重庆: '101040100',
  哈尔滨: '101050100',
  长春: '101060100',
  沈阳: '101070100',
  大连: '101070200',
  石家庄: '101090100',
  太原: '101100100',
  西安: '101110100',
  济南: '101120100',
  青岛: '101120200',
  郑州: '101180100',
  南京: '101190100',
  无锡: '101190200',
  苏州: '101190400',
  武汉: '101200100',
  杭州: '101210100',
  宁波: '101210400',
  合肥: '101220100',
  福州: '101230100',
  厦门: '101230200',
  南昌: '101240100',
  长沙: '101250100',
  成都: '101270100',
  广州: '101280100',
  深圳: '101280600',
  珠海: '101280700',
  佛山: '101280800',
  东莞: '101281600',
  昆明: '101290100',
}

export interface ModelProviderPreset {
  id: string
  label: string
  name: string
  protocol: 'openai-compatible' | 'openai-responses' | 'anthropic-messages'
  base_url: string
  model: string
  hint: string
}

export const MODEL_PROVIDER_PRESETS: ModelProviderPreset[] = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    name: 'DeepSeek',
    protocol: 'openai-compatible',
    base_url: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    hint: '在 platform.deepseek.com 创建 API Key 后粘贴即可。',
  },
  {
    id: 'dashscope',
    label: '通义千问',
    name: '通义千问 (DashScope)',
    protocol: 'openai-compatible',
    base_url: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    hint: '在阿里云百炼控制台获取 API Key（兼容 OpenAI 接口）。',
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    name: '硅基流动 (SiliconFlow)',
    protocol: 'openai-compatible',
    base_url: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-7B-Instruct',
    hint: '在 cloud.siliconflow.cn 获取 API Key，可换用平台任意对话模型。',
  },
  {
    id: 'zhipu',
    label: '智谱 GLM',
    name: '智谱 GLM',
    protocol: 'openai-compatible',
    base_url: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4-flash',
    hint: '在 open.bigmodel.cn 获取 API Key。',
  },
  {
    id: 'moonshot',
    label: 'Kimi',
    name: 'Kimi (Moonshot)',
    protocol: 'openai-compatible',
    base_url: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    hint: '在 platform.moonshot.cn 获取 API Key。',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    name: 'OpenAI',
    protocol: 'openai-compatible',
    base_url: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    hint: '使用官方或兼容中转地址，粘贴 API Key 即可。',
  },
  {
    id: 'ollama',
    label: '本地 Ollama',
    name: '本地 Ollama',
    protocol: 'openai-compatible',
    base_url: 'http://127.0.0.1:11434/v1',
    model: 'qwen2.5:7b',
    hint: '本机已启动 Ollama 时无需 API Key，按本机已拉取的模型名填写。',
  },
]

export function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '')
  return trimmed.replace(/\/(chat\/completions|responses|messages)$/i, '')
}

export function lookupBossCityCode(cities: string): string | null {
  for (const rawCity of splitKeywords(cities)) {
    const clean = rawCity.trim().replace(/市$/, '')
    if (clean && BOSS_CITY_CODES[clean]) {
      return BOSS_CITY_CODES[clean]
    }
  }
  return null
}

export function buildBossInternshipSearchUrl(
  directions: string,
  cities = '',
  currentHref = '',
): string {
  const url = new URL('https://www.zhipin.com/web/geek/jobs')
  const firstDirection = splitKeywords(directions)[0]
  if (firstDirection) {
    url.searchParams.set('query', /实习|intern/i.test(firstDirection) ? firstDirection : `${firstDirection} 实习`)
  } else {
    url.searchParams.set('query', '实习')
  }
  const mappedCity = lookupBossCityCode(cities)
  if (mappedCity) {
    url.searchParams.set('city', mappedCity)
  } else if (currentHref) {
    try {
      const currentCity = new URL(currentHref).searchParams.get('city')
      if (currentCity && /^\d+$/.test(currentCity)) {
        url.searchParams.set('city', currentCity)
      }
    } catch {
      // Ignore invalid currentHref
    }
  }
  return url.href
}

export function toggleKeywordInText(current: string, keyword: string): string {
  const items = splitKeywords(current)
  const target = keyword.trim().toLowerCase()
  const exists = items.some((item) => item.toLowerCase() === target)
  const next = exists ? items.filter((item) => item.toLowerCase() !== target) : [...items, keyword.trim()]
  return next.join('，')
}

const STAGE_LABELS: Record<string, string> = {
  reserved: '待核对：已预留',
  contacted: '已建立沟通（固定话术未发送）',
  sent: '固定话术已发送',
  uncertain: '发送结果待核对',
  cancelled: '发送前已停止',
}

function escapeCsvCell(value: string): string {
  // Neutralize spreadsheet formula injection when opened in Excel/WPS.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export function formatDeliveryRecordsCsv(records: DeliveryRecord[]): string {
  const header = ['岗位名称', '公司', '状态', '更新时间', '岗位链接']
  const rows = records.map((record) => [
    record.jobName || '',
    record.company || '',
    STAGE_LABELS[record.stage] ?? record.stage,
    new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }),
    record.link || '',
  ])
  const lines = [header, ...rows].map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(','))
  // UTF-8 BOM ensures Excel on Windows displays Chinese characters properly.
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

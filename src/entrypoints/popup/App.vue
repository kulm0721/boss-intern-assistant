<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { browser, storage } from '#imports'
import { splitKeywords, type InternshipConfig } from '@/internship/policy'
import { buildBossInternshipSearchUrl } from '@/internship/presets'
import type { FormData } from '@/types/formData'

const version = ref(browser.runtime.getManifest().version)
const internship = ref<Partial<InternshipConfig>>({})
const modelCount = ref(0)
const loading = ref(true)

const directionsList = computed(() => splitKeywords(internship.value.directions ?? ''))
const citiesList = computed(() => splitKeywords(internship.value.cities ?? ''))
const hasBasicConfig = computed(() => directionsList.value.length > 0 && citiesList.value.length > 0)
const greetingLabel = computed(() =>
  internship.value.greetingMode === 'custom' ? '固定话术' : 'BOSS 自带招呼',
)
const aiLabel = computed(() =>
  internship.value.aiEnabled ? `规则 + AI（已配 ${modelCount.value} 个模型）` : '纯规则筛选（零配置）',
)

onMounted(async () => {
  try {
    const [form, models] = await Promise.all([
      storage.getItem<Partial<FormData>>('local:web-geek-job-FormData'),
      storage.getItem<unknown[]>('local:conf-model'),
    ])
    internship.value = form?.internship ?? {}
    modelCount.value = Array.isArray(models) ? models.length : 0
  } catch {
    // Fallback to empty summary when storage is unavailable
  } finally {
    loading.value = false
  }
})

async function openBossSearch() {
  const url = buildBossInternshipSearchUrl(
    internship.value.directions ?? '',
    internship.value.cities ?? '',
  )
  await browser.tabs.create({ url })
  window.close()
}

async function openDemo() {
  await browser.tabs.create({ url: browser.runtime.getURL('/demo.html') })
  window.close()
}

async function openOptions() {
  await browser.runtime.openOptionsPage()
  window.close()
}

async function openGreetSettings() {
  await browser.tabs.create({ url: 'https://www.zhipin.com/web/geek/notify-set?type=greetSet' })
  window.close()
}
</script>

<template>
  <main class="popup">
    <header class="head">
      <div>
        <span class="eyebrow">BOSS INTERN ASSISTANT</span>
        <h1>实习海投助手</h1>
      </div>
      <span class="ver">v{{ version }}</span>
    </header>

    <section class="card" data-testid="popup-summary">
      <div class="row">
        <span class="label">筛选条件</span>
        <strong v-if="loading">读取中…</strong>
        <strong v-else-if="hasBasicConfig">
          {{ directionsList.slice(0, 2).join(' / ') }} · {{ citiesList.slice(0, 2).join(' / ') }}
        </strong>
        <span v-else class="muted">尚未填写（打开 BOSS 搜索页后填写）</span>
      </div>
      <div class="row">
        <span class="label">匹配方式</span>
        <span>{{ aiLabel }}</span>
      </div>
      <div class="row">
        <span class="label">招呼方式</span>
        <span>{{ greetingLabel }}</span>
      </div>
    </section>

    <div class="actions">
      <button type="button" class="primary" data-testid="open-boss" @click="openBossSearch">
        打开 BOSS 实习搜索 <span>→</span>
      </button>
      <div class="sub-actions">
        <button type="button" data-testid="open-demo" @click="openDemo">离线安全演示</button>
        <button type="button" data-testid="open-options" @click="openOptions">配置 AI 模型</button>
      </div>
      <button type="button" class="ghost" @click="openGreetSettings">
        查看 BOSS 自动打招呼设置 ↗
      </button>
    </div>

    <ol class="steps">
      <li>点击上方进入 <b>BOSS 职位搜索页</b>（登录后自动显示面板）。</li>
      <li>填写岗位方向、城市和日薪，默认<b>无需配置 AI</b> 即可筛选。</li>
      <li>点击「启动实习海投」，随时可停止并导出 CSV 记录。</li>
    </ol>
  </main>
</template>

<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  width: 340px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #fafcf9;
  color: #183c37;
}
.popup {
  padding: 16px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}
.eyebrow {
  display: block;
  font-size: 10px;
  letter-spacing: 1.8px;
  color: #4f8275;
}
.head h1 {
  margin: 4px 0 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.25;
}
.ver {
  font-size: 11px;
  color: #1c775d;
  background: #e3f2ea;
  border: 1px solid #cce4d8;
  border-radius: 999px;
  padding: 3px 9px;
  white-space: nowrap;
}
.card {
  background: #fff;
  border: 1px solid #dfe9e2;
  border-radius: 12px;
  padding: 11px 12px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 12px;
}
.row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: baseline;
}
.label {
  color: #647d76;
  flex-shrink: 0;
}
.row strong,
.row span:last-child {
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.muted {
  color: #647d76;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.actions button {
  font: inherit;
  font-size: 13px;
  border: 1px solid #cfdfd5;
  border-radius: 9px;
  padding: 9px 12px;
  background: #fff;
  color: #183c37;
  cursor: pointer;
  transition: background 0.15s;
}
.actions button:hover {
  background: #eaf3ec;
}
.actions .primary {
  background: #18684f;
  border-color: #18684f;
  color: #fff;
  font-weight: 600;
  padding: 11px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.actions .primary:hover {
  background: #145842;
}
.sub-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.actions .ghost {
  background: transparent;
  border-color: transparent;
  color: #1c775d;
  font-size: 12px;
  padding: 4px 6px;
}
.actions .ghost:hover {
  background: #edf5ef;
}
.steps {
  margin: 12px 0 0;
  padding: 11px 12px 11px 28px;
  background: #eff5ee;
  border: 1px solid #dce7da;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.65;
  color: #36574f;
}
.steps li + li {
  margin-top: 3px;
}
</style>

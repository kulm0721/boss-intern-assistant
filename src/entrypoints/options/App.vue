<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useModel } from '@/composables/useModel'
import ProvidersPage from './pages/ProvidersPage.vue'
const models = useModel()
const ready = ref(false)
const busy = ref(false)
const error = ref('')
onMounted(async () => {
  try { await models.initModel(); ready.value = true }
  catch (e) { error.value = String(e) }
})
async function save() {
  busy.value = true
  try { await models.saveModel() } catch (e) { error.value = String(e) }
  finally { busy.value = false }
}
</script>
<template>
  <UApp>
    <main class="mx-auto max-w-4xl p-8 space-y-6">
      <header><h1 class="text-2xl font-semibold">实习海投助手 · 模型设置（可选）</h1><p class="mt-3 text-sm text-muted">不使用 AI 也能按方向、城市、日薪筛选实习岗位。若需要 AI 进一步阅读岗位描述（JD），可在此添加模型。</p></header>
      <p class="text-sm">API 密钥仅保存在本机扩展存储中，不会上传到第三方中转服务。AI 仅判断岗位匹配度，不生成或改写打招呼语。</p>
      <p v-if="error" role="alert" class="text-red-600">{{ error }}</p>
      <template v-if="ready"><ProvidersPage /><div class="flex flex-wrap items-center gap-3"><UButton :loading="busy" @click="save">立即保存</UButton><p class="text-sm text-muted">列表操作已自动保存；返回 BOSS 网页刷新或切换窗口即可在「AI 辅助匹配」中选择。</p></div></template>
    </main>
  </UApp>
</template>

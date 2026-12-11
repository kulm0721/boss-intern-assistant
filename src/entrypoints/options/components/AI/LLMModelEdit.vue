<script lang="ts" setup>
import { streamText } from 'ai'
import { reactive, ref } from 'vue'

import type { ModelConf, ModelConfData } from '@/composables/useModel'
import { createModel } from '@/composables/useModel/providers'
import {
  MODEL_PROVIDER_PRESETS,
  normalizeBaseUrl,
  type ModelProviderPreset,
} from '@/internship/presets'
import { jsonClone } from '@/utils/deepmerge'
import { logger } from '@/utils/logger'

import LLMForm from './LLMForm.vue'

const props = defineProps<{
  model?: ModelConf
}>()
const emit = defineEmits<{ (e: 'create', data: ModelConf): void }>()

const toast = useToast()

function color16() {
  const r = Math.floor(Math.random() * 256)
  const g = Math.floor(Math.random() * 256)
  const b = Math.floor(Math.random() * 256)
  const color = `#${r.toString(16)}${g.toString(16)}${b.toString(16)}`
  return color
}

const show = defineModel<boolean>({ required: true })
const createName = ref(props.model?.name || '')
const createColor = ref(props.model?.color || color16())
const testShow = ref(false)
const form = ref<InstanceType<typeof LLMForm>>()

const llmFormData = reactive<ModelConfData>(
  jsonClone(
    props.model?.data ?? {
      base_url: '',
      api_key: '',
      model: '',
      protocol: 'openai-compatible',
      advanced: {},
    },
  ),
)

const testIn = ref('')
const testOut = ref('')
const activePresetHint = ref('')

function applyPreset(preset: ModelProviderPreset) {
  createName.value = preset.name
  llmFormData.protocol = preset.protocol
  llmFormData.base_url = preset.base_url
  llmFormData.model = preset.model
  activePresetHint.value = preset.hint
}

const testExample = {
  实习匹配: [
    `判断下面岗位是否属于用户要求的实习方向，只返回 JSON：{"matches":true或false,"reason":"具体原因"}。
条件：{"directions":["Java","后端"],"cities":["上海"],"minDailySalary":150,"maxDailySalary":null,"notes":"偏向后端研发"}
岗位：{"title":"Java 后端实习生","city":"上海","salary":"200-300元/天","description":"参与核心业务接口开发与单元测试，每周至少实习4天。"}`,
  ],
  连通性: ['请只回复 OK，不要输出其他内容。'],
}

async function test() {
  if (!validate()) return
  const data: ModelConf = jsonClone(props.model || { name: '', key: '' })
  data.name = createName.value
  data.data = jsonClone(llmFormData) as ModelConf['data'] & {}

  const model = createModel(data.data)

  const span = logger.span('LLMTest')
  try {
    const result = streamText({
      model: model,
      prompt: testIn.value,
    })
    testOut.value = ''
    for await (const part of result.stream) {
      span.info('TestResStream', part)
      if (part.type === 'reasoning-start') {
        testOut.value += '<思考过程>'
      } else if (part.type === 'reasoning-end') {
        testOut.value += '</思考过程>\n\n'
      } else if (part.type === 'text-delta' || part.type === 'reasoning-delta') {
        testOut.value += part.text
      } else if (part.type === 'error') {
        testOut.value += `\n\nerror: ${part.error}`
      }
    }
  } catch (err) {
    const errMsg = errorHandle(err)
    logger.error('TestAIModelError', err)
    toast.add({
      title: errMsg,
      color: 'error',
    })
    testOut.value += `\n\nerror: ${errMsg}`
  }

  span.end()
}

function validate() {
  if (!form.value?.validate()) {
    toast.add({ title: '请检查高级配置的 JSON 格式', color: 'warning' })
    return false
  }
  llmFormData.base_url = normalizeBaseUrl(llmFormData.base_url || '')
  llmFormData.model = llmFormData.model?.trim()
  if (!llmFormData.base_url || !llmFormData.model) {
    toast.add({ title: '请填写 API 地址和模型 ID', color: 'warning' })
    return false
  }
  try {
    const url = new URL(llmFormData.base_url)
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
  } catch {
    toast.add({
      title: 'API 地址应为有效的 http 或 https 地址',
      color: 'warning',
    })
    return false
  }
  return true
}

function create() {
  if (!validate()) return
  const data: ModelConf = jsonClone(props.model || { name: '', key: '' })
  data.name = createName.value.trim() || llmFormData.model
  data.data = jsonClone(llmFormData) as ModelConf['data'] & {}

  data.color = createColor.value
  emit('create', data)
}
</script>

<template>
  <UModal
    v-model:open="show"
    :title="props.model ? '编辑提供商模型' : '连接提供商并创建模型'"
    :ui="{ content: 'sm:max-w-2xl', body: 'space-y-5' }"
    :dismissible="false"
  >
    <template #body>
      <div class="space-y-5">
        <div class="space-y-2 rounded-lg border border-default bg-elevated/40 p-3">
          <div class="text-xs font-medium text-muted whitespace-normal">常见服务商一键填入（填完后粘贴你的 API Key 即可）</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="preset in MODEL_PROVIDER_PRESETS"
              :key="preset.id"
              size="xs"
              color="neutral"
              variant="outline"
              :data-testid="`preset-${preset.id}`"
              @click="applyPreset(preset)"
            >
              {{ preset.label }}
            </UButton>
          </div>
          <p v-if="activePresetHint" class="text-xs text-primary whitespace-normal">{{ activePresetHint }}</p>
        </div>
        <UFormField>
          <template #label>
            <span :style="{ background: createColor }" class="size-2"></span>
            <span>配置名称</span></template
          >
          <UInput v-model="createName" placeholder="例如 DeepSeek、通义千问" class="w-full" />
        </UFormField>
        <LLMForm ref="form" v-model="llmFormData" />
      </div>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton color="neutral" variant="outline" @click="show = false"> 取消 </UButton>
        <UButton color="neutral" @click="testShow = true"> 测试 </UButton>
        <UButton @click="create"> 保存到列表 </UButton>
      </div>
    </template>
  </UModal>
  <USlideover
    v-model:open="testShow"
    title="模型测试"
    :ui="{ content: 'max-w-lg' }"
    :dismissible="false"
  >
    <template #body>
      <UFieldGroup class="mb-4">
        <template v-for="(example, key) in testExample" :key="key">
          <UButton v-for="(item, index) in example" :key="key + index" @click="testIn = item">
            {{ key }}
            {{ index + 1 }}
          </UButton>
        </template>
      </UFieldGroup>
      <div class="grid grid-cols-2 gap-3">
        <UTextarea v-model="testIn" :rows="9" placeholder="输入提示词" />
        <UTextarea :model-value="testOut" :rows="9" placeholder="GPT响应" />
      </div>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton color="neutral" variant="outline" @click="testShow = false"> 返回 </UButton>
        <UButton @click="test"> 请求 </UButton>
      </div>
    </template>
  </USlideover>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { PlusCircle } from 'lucide-vue-next'
import { serviceTypes, URGENT_RESPONSE_MINUTES } from '../constants/serviceCatalog'

const emit = defineEmits(['submit'])

const form = reactive({
  ownerName: '',
  type: serviceTypes[0],
  description: '',
  area: '',
  expectedTime: '',
  budget: '',
  contact: '',
  urgent: false,
  urgentResponseMinutes: URGENT_RESPONSE_MINUTES
})

function resetForm() {
  Object.assign(form, {
    ownerName: '',
    type: serviceTypes[0],
    description: '',
    area: '',
    expectedTime: '',
    budget: '',
    contact: '',
    urgent: false,
    urgentResponseMinutes: URGENT_RESPONSE_MINUTES
  })
}

function submit() {
  const payload = { ...form }
  if (payload.urgent) {
    const deadline = new Date(Date.now() + payload.urgentResponseMinutes * 60000)
    payload.urgentDeadline = deadline.toISOString()
  } else {
    payload.urgentDeadline = null
  }
  payload.urgentDowngraded = false
  delete payload.urgentResponseMinutes
  emit('submit', payload)
  resetForm()
}
</script>

<template>
  <form class="panel form-panel" @submit.prevent="submit">
    <div class="section-heading">
      <div>
        <p class="eyebrow">居民发布</p>
        <h2>发布服务需求</h2>
      </div>
      <PlusCircle :size="22" />
    </div>

    <label>
      需求方姓名
      <input v-model.trim="form.ownerName" required placeholder="如：李女士" />
    </label>

    <label>
      服务需求类型
      <select v-model="form.type" required>
        <option v-for="type in serviceTypes" :key="type" :value="type">{{ type }}</option>
      </select>
    </label>

    <label>
      详细描述
      <textarea v-model.trim="form.description" required rows="4" placeholder="说明问题、上门要求和注意事项"></textarea>
    </label>

    <div class="urgent-toggle-row">
      <label class="urgent-checkbox">
        <input v-model="form.urgent" type="checkbox" />
        <span class="urgent-label-text">🚨 加急需求</span>
      </label>
      <label v-if="form.urgent" class="urgent-deadline-label">
        响应时限（分钟）
        <input v-model.number="form.urgentResponseMinutes" type="number" min="5" max="120" step="5" required />
      </label>
    </div>
    <p v-if="form.urgent" class="urgent-hint">
      加急需求将在列表中优先展示；超过 {{ form.urgentResponseMinutes }} 分钟未成交将自动降级为普通需求。
    </p>

    <div class="form-row">
      <label>
        所在小区/区域
        <input v-model.trim="form.area" required placeholder="如：滨河花园" />
      </label>
      <label>
        期望服务时间
        <input v-model.trim="form.expectedTime" required placeholder="如：明天 10:00" />
      </label>
    </div>

    <div class="form-row">
      <label>
        预算范围
        <input v-model.trim="form.budget" required placeholder="100-200元 / 面议" />
      </label>
      <label>
        联系方式
        <input v-model.trim="form.contact" required placeholder="手机号或微信" />
      </label>
    </div>

    <button class="primary-button" :class="{ 'urgent-submit': form.urgent }" type="submit">
      <PlusCircle :size="18" />
      {{ form.urgent ? '发布加急需求' : '发布需求' }}
    </button>
  </form>
</template>

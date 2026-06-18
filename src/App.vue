<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  AlertTriangle,
  ClipboardList,
  HandCoins,
  RotateCcw,
  ShieldCheck,
  Star,
  UsersRound,
  X
} from 'lucide-vue-next'
import RequestForm from './components/RequestForm.vue'
import ProviderForm from './components/ProviderForm.vue'
import RequestBoard from './components/RequestBoard.vue'
import LeaderboardPanel from './components/LeaderboardPanel.vue'
import ProviderDirectory from './components/ProviderDirectory.vue'
import { useBoardStore } from './stores/useBoardStore'

const store = useBoardStore()
const activeTab = ref('requests')

const tabs = [
  { id: 'requests', label: '需求竞价', icon: ClipboardList },
  { id: 'providers', label: '服务者入驻', icon: UsersRound },
  { id: 'leaderboard', label: '达人榜', icon: Star }
]

const stats = computed(() => {
  const completed = store.state.requests.filter((request) => request.status === 'completed').length
  const active = store.state.requests.filter((request) => ['recruiting', 'bidding'].includes(request.status)).length

  return [
    { label: '需求总数', value: store.state.requests.length, icon: ClipboardList },
    { label: '有效招募', value: active, icon: HandCoins },
    { label: '入驻服务者', value: store.state.providers.length, icon: ShieldCheck },
    { label: '已完成订单', value: completed, icon: Star }
  ]
})

const toasts = ref([])
let toastId = 0

function showDowngradeToasts(downgraded) {
  downgraded.forEach((item) => {
    const id = ++toastId
    const toast = {
      id,
      title: '加急需求已降级',
      message: `${item.type} · ${item.area} — 超过响应时限，自动转为普通需求`,
      createdAt: Date.now()
    }
    toasts.value.push(toast)
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 8000)
  })
}

function dismissToast(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

let urgentTimer = null

onMounted(() => {
  const downgraded = store.checkUrgentDowngrade()
  if (downgraded.length) showDowngradeToasts(downgraded)

  urgentTimer = setInterval(() => {
    const list = store.checkUrgentDowngrade()
    if (list.length) showDowngradeToasts(list)
  }, 15000)
})

onUnmounted(() => {
  if (urgentTimer) {
    clearInterval(urgentTimer)
    urgentTimer = null
  }
})
</script>

<template>
  <main class="app-shell">
    <TransitionGroup name="toast" tag="div" class="toast-stack">
      <div v-for="toast in toasts" :key="toast.id" class="toast downgrade-toast" role="alert">
        <div class="toast-icon">
          <AlertTriangle :size="22" />
        </div>
        <div class="toast-body">
          <strong>{{ toast.title }}</strong>
          <p>{{ toast.message }}</p>
        </div>
        <button class="toast-close" type="button" @click="dismissToast(toast.id)" aria-label="关闭提示">
          <X :size="16" />
        </button>
      </div>
    </TransitionGroup>

    <section class="hero-band">
      <div class="hero-copy">
        <p class="eyebrow">社区互助 · 公开竞价 · 本地成交</p>
        <h1>邻里服务竞价信息板</h1>
        <p>
          发布搬家、开锁、维修、保洁、家教、陪诊等服务需求，周边服务者按承诺和价格竞价，成交、完成和互评数据都保存在本机。
        </p>
      </div>
      <div class="hero-actions">
        <button class="ghost-button" type="button" @click="store.resetDemoData">
          <RotateCcw :size="18" />
          重置示例
        </button>
      </div>
    </section>

    <section class="stats-grid" aria-label="数据概览">
      <article v-for="item in stats" :key="item.label" class="stat-card">
        <component :is="item.icon" :size="20" />
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </article>
    </section>

    <nav class="tabbar" aria-label="主功能">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['tab-button', { active: activeTab === tab.id }]"
        type="button"
        @click="activeTab = tab.id"
      >
        <component :is="tab.icon" :size="18" />
        {{ tab.label }}
      </button>
    </nav>

    <section v-if="activeTab === 'requests'" class="workspace two-column">
      <RequestForm @submit="store.addRequest" />
      <RequestBoard
        :requests="store.requestsWithBids.value"
        :providers="store.state.providers"
        :reviews="store.state.reviews"
        @bid="store.addBid"
        @accept-bid="store.acceptBid"
        @complete="store.completeRequest"
        @review="store.addReview"
      />
    </section>

    <section v-else-if="activeTab === 'providers'" class="workspace two-column">
      <ProviderForm @submit="store.addProvider" />
      <ProviderDirectory :providers="store.providerStats.value" />
    </section>

    <section v-else class="workspace">
      <LeaderboardPanel :providers="store.leaderboard.value" />
    </section>
  </main>
</template>

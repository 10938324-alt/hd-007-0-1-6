<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { CheckCircle2, CircleDollarSign, Search, Star, Trophy, AlertTriangle, Clock } from 'lucide-vue-next'
import { requestStatuses } from '../constants/serviceCatalog'
import BidForm from './BidForm.vue'
import ReviewForm from './ReviewForm.vue'

const props = defineProps({
  requests: {
    type: Array,
    required: true
  },
  providers: {
    type: Array,
    required: true
  },
  reviews: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['bid', 'accept-bid', 'complete', 'review'])

const searchText = ref('')
const statusFilter = ref('all')
const tick = ref(0)
let tickTimer = null

onMounted(() => {
  tickTimer = setInterval(() => {
    tick.value++
  }, 30000)
})

onUnmounted(() => {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
})

const filteredRequests = computed(() => {
  const keyword = searchText.value.trim()
  return props.requests.filter((request) => {
    const matchedStatus = statusFilter.value === 'all' || request.status === statusFilter.value
    const matchedKeyword =
      !keyword ||
      [request.type, request.description, request.area, request.budget, request.ownerName].some((field) =>
        String(field || '').includes(keyword)
      )
    return matchedStatus && matchedKeyword
  })
})

function selectedBid(request) {
  return request.bids.find((bid) => bid.id === request.selectedBidId)
}

function hasReview(request, authorType, targetType) {
  return props.reviews.some(
    (review) => review.requestId === request.id && review.authorType === authorType && review.targetType === targetType
  )
}

function remainingMinutes(deadline) {
  void tick.value
  if (!deadline) return 0
  return Math.max(0, Math.round((new Date(deadline).getTime() - Date.now()) / 60000))
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function formatRelativeDowngrade(downgradedAt) {
  if (!downgradedAt) return ''
  const diff = Math.max(0, Math.round((Date.now() - new Date(downgradedAt).getTime()) / 60000))
  if (diff < 1) return '刚刚'
  if (diff < 60) return `${diff} 分钟前`
  const h = Math.floor(diff / 60)
  if (h < 24) return `${h} 小时前`
  return `${Math.floor(h / 24)} 天前`
}
</script>

<template>
  <div class="board-column">
    <div class="board-tools">
      <label class="search-box">
        <Search :size="18" />
        <input v-model.trim="searchText" placeholder="搜索类型、小区、预算或描述" />
      </label>
      <select v-model="statusFilter">
        <option value="all">全部状态</option>
        <option v-for="(label, value) in requestStatuses" :key="value" :value="value">{{ label }}</option>
      </select>
    </div>

    <article
      v-for="request in filteredRequests"
      :key="request.id"
      :class="['request-card', { 'urgent-card': request.urgent && !request.urgentDowngraded, 'downgraded-card': request.urgentDowngraded }]"
    >
      <header>
        <div class="card-badges">
          <span class="type-badge">{{ request.type }}</span>
          <span v-if="request.urgent && !request.urgentDowngraded" :class="['urgent-badge', { 'urgent-warning': remainingMinutes(request.urgentDeadline) <= 10 }]">
            🚨 加急
            <span v-if="request.urgentDeadline" class="urgent-countdown">
              <Clock :size="12" />
              剩余 {{ remainingMinutes(request.urgentDeadline) }} 分钟
            </span>
          </span>
        </div>
        <span :class="['status-pill', request.status]">{{ requestStatuses[request.status] }}</span>
      </header>

      <div v-if="request.urgentDowngraded" class="downgraded-notice" :class="{ 'downgraded-recent': request.urgentDowngradedAt && Date.now() - new Date(request.urgentDowngradedAt).getTime() < 600000 }">
        <AlertTriangle :size="16" />
        <div class="downgraded-content">
          <strong>加急需求已自动降级为普通需求</strong>
          <span class="downgraded-meta">
            响应截止时间 {{ formatTime(request.urgentDeadline) }} · 降级于 {{ formatRelativeDowngrade(request.urgentDowngradedAt) }}（{{ formatTime(request.urgentDowngradedAt) }}）
          </span>
        </div>
      </div>

      <p class="description">{{ request.description }}</p>

      <dl class="meta-grid">
        <div>
          <dt>期望时间</dt>
          <dd>{{ request.expectedTime }}</dd>
        </div>
        <div>
          <dt>预算</dt>
          <dd>{{ request.budget }}</dd>
        </div>
        <div>
          <dt>需求方</dt>
          <dd>{{ request.ownerName }}</dd>
        </div>
        <div>
          <dt>联系方式</dt>
          <dd>{{ request.contact }}</dd>
        </div>
      </dl>

      <BidForm
        v-if="!['matched', 'completed'].includes(request.status)"
        :providers="providers"
        :request-id="request.id"
        :urgent="request.urgent && !request.urgentDowngraded"
        @submit="emit('bid', $event)"
      />

      <section class="bid-list">
        <div class="subheading">
          <CircleDollarSign :size="18" />
          <strong>报价列表</strong>
          <span>{{ request.bids.length }} 条</span>
        </div>

        <div v-if="!request.bids.length" class="empty-state">还没有服务者报价。</div>

        <article v-for="bid in request.bids" :key="bid.id" :class="['bid-item', { selected: bid.id === request.selectedBidId }]">
          <div>
            <strong>{{ bid.provider?.name || '未知服务者' }}</strong>
            <span>{{ bid.provider?.priceGuide }}</span>
          </div>
          <p>{{ bid.promise }}</p>
          <div class="bid-action-row">
            <b>{{ bid.amount }}</b>
            <button
              v-if="!request.selectedBidId"
              class="secondary-button compact"
              type="button"
              @click="emit('accept-bid', request.id, bid.id)"
            >
              <Trophy :size="16" />
              选 TA 成交
            </button>
          </div>
        </article>
      </section>

      <section v-if="request.selectedBidId" class="deal-panel">
        <div>
          <CheckCircle2 :size="20" />
          <span>已选择 {{ selectedBid(request)?.provider?.name }}，报价 {{ selectedBid(request)?.amount }}</span>
        </div>
        <button
          v-if="request.status === 'matched'"
          class="primary-button compact"
          type="button"
          @click="emit('complete', request.id)"
        >
          标记已完成
        </button>
      </section>

      <section v-if="request.status === 'completed' && selectedBid(request)" class="review-grid">
        <ReviewForm
          v-if="!hasReview(request, 'requester', 'provider')"
          title="需求方评价服务方"
          author-type="requester"
          target-type="provider"
          :request-id="request.id"
          :target-id="selectedBid(request).providerId"
          @submit="emit('review', $event)"
        />
        <ReviewForm
          v-if="!hasReview(request, 'provider', 'requester')"
          title="服务方反评需求方"
          author-type="provider"
          target-type="requester"
          :request-id="request.id"
          :target-id="request.id"
          @submit="emit('review', $event)"
        />
        <div v-if="hasReview(request, 'requester', 'provider') && hasReview(request, 'provider', 'requester')" class="review-done">
          <Star :size="18" />
          双方评价已完成
        </div>
      </section>
    </article>

    <div v-if="!filteredRequests.length" class="empty-state large">没有符合筛选条件的需求。</div>
  </div>
</template>

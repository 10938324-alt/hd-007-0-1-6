export const seedData = {
  requests: [
    {
      id: 'req_seed_1',
      type: '通下水道',
      description: '厨房下水慢，偶尔反味，希望晚上能上门处理。',
      area: '滨河花园 3 期',
      expectedTime: '今天 19:00 后',
      budget: '100-180元',
      contact: '李女士 138****4021',
      status: 'bidding',
      ownerName: '李女士',
      selectedBidId: null,
      urgent: false,
      urgentDeadline: null,
      urgentDowngraded: false,
      urgentDowngradedAt: null,
      createdAt: '2026-06-18T08:30:00.000Z'
    },
    {
      id: 'req_seed_2',
      type: '开锁',
      description: '深夜回家打不开门，急需开锁师傅上门！',
      area: '云锦社区',
      expectedTime: '立即',
      budget: '面议',
      contact: '陈先生 136****9106',
      status: 'recruiting',
      ownerName: '陈先生',
      selectedBidId: null,
      urgent: true,
      urgentDeadline: '2026-06-18T09:30:00.000Z',
      urgentDowngraded: false,
      urgentDowngradedAt: null,
      createdAt: '2026-06-18T08:00:00.000Z'
    }
  ],
  providers: [
    {
      id: 'pro_seed_1',
      name: '周师傅',
      serviceTypes: ['通下水道', '水电维修'],
      areas: '滨河花园、云锦社区、中心家园',
      priceGuide: '通下水道80元起，水电维修60元起',
      profile: '10 年社区维修经验，晚间可预约，常备疏通和水电工具。',
      photos: [],
      createdAt: '2026-06-16T10:00:00.000Z'
    },
    {
      id: 'pro_seed_2',
      name: '安心陪诊工作室',
      serviceTypes: ['陪诊', '跑腿'],
      areas: '市一院、人民医院周边社区',
      priceGuide: '陪诊半天180元起，跑腿20元起',
      profile: '熟悉医院流程，可协助挂号、取药、检查排队。',
      photos: [],
      createdAt: '2026-06-15T09:00:00.000Z'
    }
  ],
  bids: [
    {
      id: 'bid_seed_1',
      requestId: 'req_seed_1',
      providerId: 'pro_seed_1',
      amount: '120元',
      promise: '今晚 20:00 前可到，处理不好不收费。',
      createdAt: '2026-06-18T09:10:00.000Z'
    }
  ],
  reviews: []
}

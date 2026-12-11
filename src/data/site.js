// ============================================================================
// 全站唯一文案数据源
// 后续要「细到每个字」地调整内容，只需要改这个文件，无需动组件。
//
// 说明：
// 1. 文案来自作品集素材（1-26.png）的 OCR 识别结果，可直接替换为你自己的版本。
// 2. 标注 TODO 的字段是待确认内容（尤其是联系方式），请优先核对。
// 3. 标注「需复核」的数字来自 OCR，可能与原件有出入，请对照素材确认。
// ============================================================================

// 素材版本号：每次替换 public/assets 下的图片/视频后递增一次。
// /assets/* 曾设 immutable 长期缓存，改内容不改 URL 时浏览器会一直用旧缓存，
// 加版本参数可让所有访客立即拿到新素材（Edge Function 按 pathname 匹配，不受影响）。
const ASSET_VERSION = '20261211b'
const asset = (p) => `${p}?v=${ASSET_VERSION}`

const works = (n) => asset(`/assets/works/${String(n).padStart(2, '0')}.webp`)

// ---------------------------------------------------------------------------
// 个人信息
// ---------------------------------------------------------------------------
export const profile = {
  name: '吴元畅',
  latin: 'WU YUANCHANG',
  role: 'UI/UX 设计师',
  roleEn: 'UI/UX Designer',
  major: '视觉传达设计专业（本科）',
  party: '预备党员',
  // TODO: 提供头像后，把 null 换成图片路径，例如 '/assets/avatar.webp'
  avatar: null,
  tags: ['UI/UX', '跨团队协作', 'AIGC', '产品思维', 'AI 应用编程基础'],
  intro: [
    '专注 **UI/UX 设计**。我习惯把真实用户反馈当作设计的起点——从用户的各种反馈和数据中挖出**高频痛点**，再用 **AI 快速整理结果**，定义可落地的解决方案。大学期间荣获：**openEuler 应用软件开发赛一等奖**、**湖南省大学生数字媒体创意设计大赛 BCD 类一等奖**、**世界职业院校移动应用开发大赛三等奖**。',
    '在易校园 APP 改版中，我独立完成首页、校园卡与个人中心的信息架构重构，并搭建了包含色彩、字体、间距的五维设计规范；在京东 X 开学季项目里，我用 GPT Image 2.0 结合 PS 精修搭出一套可复用的 AIGC 工作流，把单版视觉探索周期从 3 天压缩到 1 天。',
    '我相信好设计是可以被验证的。所以我会把方案做成可交互原型，再回到真实用户面前迭代，而不是停留在静态稿上。',
  ],
  stats: [
    { value: '2', unit: '个', label: '完整项目 · 独立负责' },
    { value: '10', unit: '+', label: '通用组件沉淀' },
    { value: '50', unit: '+', label: '高保真界面产出' },
    { value: '3', unit: '项', label: '省级与校级荣誉' },
  ],
  awards: [
    { name: 'openEuler 应用软件开发赛', detail: '一等奖' },
    { name: '湖南省大学生数字媒体创意设计大赛', detail: 'BCD 类一等奖' },
    { name: '世界职业院校移动应用开发大赛', detail: '三等奖' },
  ],
}

// ---------------------------------------------------------------------------
// 技能气泡（个人信息屏底部）
// 气泡上显示的就是 label；id 用于点击选中后的高亮
// tone: solid = 核心能力（黑底白字） / soft = 辅助能力（浅灰底黑字）
// ---------------------------------------------------------------------------
export const skills = [
  { id: 'uiux', label: 'UI/UX 设计', tone: 'soft' },
  { id: 'visual', label: '视觉设计', tone: 'soft' },
  { id: 'aigc', label: 'AIGC 应用', tone: 'solid' },
  { id: 'research', label: '用户研究', tone: 'solid' },
  { id: 'product', label: '产品思维', tone: 'solid' },
  { id: 'demo', label: 'AI Demo', tone: 'soft' },
  { id: 'efficiency', label: 'AI 提效', tone: 'solid' },
  { id: 'code', label: '编程基础', tone: 'solid' },
  { id: 'collab', label: '跨团队协作', tone: 'soft' },
  { id: 'system', label: '设计规范沉淀', tone: 'soft' },
]

// ---------------------------------------------------------------------------
// 联系方式 —— TODO: 全部替换为真实信息
// ---------------------------------------------------------------------------
export const contact = {
  email: '326099685@qq.com',
  // TODO: 需复核 —— 用户已确认为小写 w 开头
  wechat: 'w18390111581',
  qq: '326099685',
  phone: '190 1514 4185',
  // TODO: 如需放简历 PDF，把 null 换成 '/assets/resume.pdf'
  resume: null,
}

// ---------------------------------------------------------------------------
// 首屏
// ---------------------------------------------------------------------------
export const hero = {
  index: '01',
  eyebrow: '2026 SELECTED WORKS',
  title: '用设计\n把复杂变简单',
  titleEn: 'Turning complexity into clarity — one interface at a time.',
  // **文本** 会被渲染成加粗（见 ProfileScreen 的 rich()）
  desc: '从 **用户研究、信息架构到可交互验证** 的完整 UI/UX 方法，并用 **AI 快速整理调研、辅助视觉风格探索**，让产出又快又稳。',
  badges: ['UI/UX', 'AIGC', 'VISUAL DESIGN', '2026'],
  // 首屏「30 秒速读」：面试官扫一眼就能拿到的结论
  quickFacts: [
    { value: '3', label: '完整项目 · 独立负责' },
    { value: '37.5%', label: '功能查找效率提升' },
    { value: '63.7%', label: '账单查找时长降低' },
    { value: '3→1', label: '天：AIGC 视觉探索周期' },
  ],
  scanLines: [
    '易校园 APP 改版 — 信息架构重构 + 设计规范，高频流程 5 步压到 3 步',
    '京东 X 开学季 — AIGC 全链路视觉，主 KV / 艺术字 / 闪屏页 / H5 长页',
    '方法一致：真实反馈挖痛点 → 可交互原型验证 → 数据指标收口',
  ],
}

// 首屏封面视频 + 整页替换图：封面海报 / 个人介绍 / 项目入口 / 封底
export const introImages = {
  coverVideo: asset('/assets/cover.mp4'),
  cover: asset('/assets/cover.webp'),
  coverLabels: asset('/assets/cover-labels.png'),
  profile: asset('/assets/profile.webp'),
  projects: asset('/assets/projects.webp'),
  backCover: asset('/assets/back-cover.webp'),
}

// ---------------------------------------------------------------------------
// 精选项目
// ---------------------------------------------------------------------------
export const projects = [
  {
    id: 'unicus',
    index: '01',
    title: 'UNICUS 海外独立站功能迭代',
    subtitle: 'AI 反馈驱动的工具产品设计',
    en: 'UNICUS OVERSEAS STORE ITERATION',
    role: 'UI/UX 设计师',
    period: '2026',
    type: '海外电商工具产品 · 独立站功能迭代 · 独立设计',
    cover: works(1),
    oneLiner: '用 AI 梳理用户反馈，重做上传、预览与重生成链路，创作效率 +13%、场景应用 +25%',
    summary:
      '围绕 UNICUS 海外积木人仔独立站的定制链路，用 AI 聚合用户反馈并结合业务诉求，重构从上传、生成、3D 预览到场景搭配与加购的核心流程，减少重复操作与决策不确定性。',
    highlights: [
      {
        title: 'AI 反馈梳理',
        desc: '把用户评论、后台反馈与问卷调研导入大模型，按高频度聚拢痛点，把「多人合照反复上传 / 生成结果缺乏承接 / 静态预览表现力不足」转成可落地的设计命题。',
      },
      {
        title: '上传与预览重构',
        desc: '支持一次上传 1–5 张照片并自由替换人物，前置多人合照识别流程；用可旋转缩放的 3D 预览还原成品细节，让用户所见即所得，降低加购犹豫。',
      },
      {
        title: '生成体验闭环',
        desc: '补充单人重新生成、自定义场景搭配和生成历史回溯，把「整组重生成」拆成独立卡片操作，并让满意版本随时可找回，减少流失与重复成本。',
      },
    ],
    metrics: [
      { value: '13', unit: '%', label: '创作效率提升' },
      { value: '25', unit: '%', label: '场景应用提升' },
      { value: '7', unit: '%', label: '商业价值提升' },
    ],
    info: [
      { label: '项目类型', value: '海外电商工具产品' },
      { label: '合作形式', value: '独立站功能迭代 · 独立设计' },
      { label: '担任角色', value: 'UI/UX 设计师' },
      { label: '项目周期', value: '2026' },
    ],
    gallery: [
      { src: works(1), caption: '项目首页 · UNICUS 海外独立站功能迭代设计' },
      { src: works(2), caption: '项目背景 · 定制链路的断点与核心问题' },
      { src: works(3), caption: 'AI 反馈梳理与提炼 · 调研效率 +53%' },
      { src: works(4), caption: '业务诉求与设计方案 · 痛点重构与升级目标' },
      { src: works(5), caption: '设计方法推导 · 业务诉求 × AI 洞察' },
      { src: works(6), caption: 'Vibe coding 快速验证 · 预判体验隐患' },
      { src: works(7), caption: '前置上传功能 · 让用户专注加购' },
      { src: works(8), caption: '3D 预览还原真实质感 · 所见即所得' },
      { src: works(9), caption: '自定义场景 · 加购前所见即所得' },
      { src: works(10), caption: '单人重新生成 · 独立卡片重生成' },
      { src: works(11), caption: '生成历史 · 快速回复满意版本' },
      { src: works(12), caption: '页面总览 · 核心流程串联' },
      { src: works(13), caption: '项目结果与复盘 · 效率 / 场景 / 商业价值' },
    ],
  },
  {
    id: 'yixiaoyuan',
    index: '02',
    title: '易校园 APP 改版设计',
    subtitle: '校园场景体验设计',
    en: 'CAMPUS SERVICE APP REDESIGN',
    role: 'UI/UX 设计师',
    period: '2026.01 — 03',
    type: 'C 端校园服务类 APP · 校企合作项目 · 独立设计',
    cover: works(14),
    oneLiner: '把校园高频服务前置，核心流程从 5 步压到 3 步，功能查找效率 +37.5%',
    summary:
      '基于应用商店与投诉平台的真实反馈，围绕「高频前置、缩短路径」重建首页、校园卡与个人中心的信息架构，并沉淀一套可交付研发的设计规范。',
    highlights: [
      {
        title: '用户痛点挖掘',
        desc: '梳理充值缴费等高频场景的真实反馈，确立「高频前置、缩短路径」的改版策略，把设计决策建立在证据而不是直觉上。',
      },
      {
        title: '交互架构重构',
        desc: '改版首页、校园卡、个人中心的信息架构，优化充值金额查看逻辑，消除页面折返路径，减少单次操作步骤，提升转化效率。',
      },
      {
        title: '体系化设计搭建',
        desc: '搭建包含色彩、字体、间距的五维设计规范，沉淀 10+ 通用组件与 50+ 高保真界面，保障研发对接效率与体验一致性。',
      },
    ],
    // 注意：以下数字来自 OCR，需对照素材复核
    metrics: [
      { value: '37.5', unit: '%', label: '系统功能查找效率提升' },
      { value: '63.7', unit: '%', label: '单笔账单查找时长降低' },
      { value: '5→3', unit: '步', label: '高频流程操作步骤压缩' },
    ],
    // 过程图分两段平铺时的阶段名
    // 项目信息表（备用：概览类内容不再展示）
    info: [
      { label: '项目类型', value: 'C 端校园服务 APP' },
      { label: '合作形式', value: '校企合作 · 独立设计' },
      { label: '担任角色', value: 'UI/UX 设计师' },
      { label: '项目周期', value: '2026.01 — 03' },
    ],
    // 顺序按「12.04」的 14～25，对应 works/14 … 25.webp
    // 第一张即封面（整屏展示），侧边导航从第二张开始
    gallery: [
      { src: works(14), caption: '项目背景 · 易校园 APP 全链路体验升级' },
      { src: works(15), caption: 'AI 辅助整理用户反馈 · 痛点分析' },
      { src: works(16), caption: '产品诉求与解决方案推导' },
      { src: works(17), caption: '情绪版构建 · 真实 / 易用 / 互连' },
      { src: works(18), caption: '项目制作流程 · 交互网页到方案层' },
      { src: works(19), caption: '低代码可交互方案落地' },
      { src: works(20), caption: '多方式登录兜底 · 低门槛入口' },
      { src: works(21), caption: '信息架构重构 · 高频前置' },
      { src: works(22), caption: '付款码重构 · 操作路径压缩' },
      { src: works(23), caption: '「我的」页重构 · 功能分层收纳' },
      { src: works(24), caption: '边缘状态页 · 3D 插画弱化报错感' },
      { src: works(25), caption: '项目总结 · 交互与视觉收口' },
    ],
  },
  {
    id: 'jd-back-to-school',
    index: '03',
    title: '京东 X 开学季',
    subtitle: 'JOY 能量站整合营销视觉',
    en: 'BACK-TO-SCHOOL CAMPAIGN VISUAL',
    role: 'UI/UX 设计师',
    period: '2026.04 — 06',
    type: 'C 端电商营销视觉项目 · 外聘大厂实训项目 · 独立设计',
    cover: works(26),
    oneLiner: 'AIGC 打通主 KV 到 H5 全链路，单版视觉探索周期从 3 天压到 1 天',
    summary:
      '以「JOY × 能量赛车」为核心视觉符号，把「买装备」包装成「为新学期充能」，用 AIGC 驱动的主 KV、艺术字、闪屏页与 H5 长页完成一场开学季整合营销。',
    highlights: [
      {
        title: 'AIGC 工作流搭建',
        desc: '搭建 GPT Image 2.0 生图 + PS 精修的完整链路，经过多轮视觉迭代，把单版视觉探索周期从 3 天压缩至 1 天，大幅提升设计产出效率。',
      },
      {
        title: '核心视觉打造',
        desc: '围绕开学主题打造 JOY × 能量赛车的核心视觉语言，输出主 KV、艺术字、闪屏页等全套营销视觉资产，统一活动记忆点。',
      },
      {
        title: '标准化流程沉淀',
        desc: '划分页面层级规范，沉淀「AI 生图 + 人工精修」的可复用流程，可作为团队标准化参考方案持续复用。',
      },
    ],
    metrics: [
      { value: '3→1', unit: '天', label: '单版视觉探索周期' },
      { value: '5', unit: 'PAGE', label: 'H5 活动长页' },
      { value: '10', unit: '+', label: '营销视觉资产' },
    ],
    // 项目信息表（备用：概览类内容不再展示）
    info: [
      { label: '项目类型', value: 'C 端电商营销视觉' },
      { label: '合作形式', value: '大厂实训 · 独立设计' },
      { label: '担任角色', value: 'UI/UX 设计师' },
      { label: '项目周期', value: '2026.04 — 06' },
    ],
    // 顺序按「12.04」的 26～36，对应 works/26 … 36.webp
    gallery: [
      { src: works(26), caption: '主 KV · 开学新能量 一起向前冲' },
      { src: works(27), caption: '项目背景 · JOY 能量站设计分析' },
      { src: works(28), caption: '运营执行 · 品牌焕新到用户沉淀' },
      { src: works(29), caption: '运营节奏 · 前中后三段式' },
      { src: works(30), caption: '主图流程 · 构思到后期四步' },
      { src: works(31), caption: '指令分析 · 3D 潮玩风提示词' },
      { src: works(32), caption: 'AIGC 设计决策 · 多轮生成迭代' },
      { src: works(33), caption: '主图细化 · AI 调整 + PS 精修' },
      { src: works(34), caption: '主字体设计 · 3D 立体速度特效' },
      { src: works(35), caption: '闪屏页设计 · 沉浸场景' },
      { src: works(36), caption: 'H5 页面 · 分区设计与任务运营', tall: true },
    ],
  },
]

// ---------------------------------------------------------------------------
// 个人优势
// ---------------------------------------------------------------------------
export const capabilities = [
  {
    index: '01',
    title: '体验设计与信息架构',
    what: '把混乱的功能与信息重新排成用户能一眼看懂的结构。',
    how: '从真实反馈里挖痛点，梳理信息层级、缩短操作路径，再用可交互原型回到用户面前验证。',
    solves: '功能找不到 / 流程太绕 / 页面反复跳转',
  },
  {
    index: '02',
    title: 'AIGC 视觉工作流',
    what: '用 AI 把视觉探索的速度提上去，同时守住品质下限。',
    how: 'GPT Image 2.0 出概念 → ControlNet / SD 融合细节 → PS 精修调色，形成可复用的「AI 生图 + 人工精修」链路。',
    solves: '视觉探索周期长 / 主 KV 迭代慢 / 素材产能不足',
  },
  {
    index: '03',
    title: '体系化设计规范',
    what: '让设计能被研发稳定还原，而不是靠口头对齐。',
    how: '沉淀色彩、字体、间距、圆角、图标、置灰态等规范与通用组件，把一致性写进交付物里。',
    solves: '还原度差 / 重复设计 / 多端体验不统一',
  },
  {
    index: '04',
    title: '协作与产品思维',
    what: '在业务目标与用户体验之间找到可落地的平衡点。',
    how: '拆解业务增长目标、用数据指标定义设计成功标准，独立对接研发并沉淀标准化流程。',
    solves: '设计与业务脱节 / 效果无法衡量 / 协作成本高',
  },
]

// ---------------------------------------------------------------------------
// 页尾（联系方式区块）
// ---------------------------------------------------------------------------
export const footer = {
  index: '05',
  eyebrow: 'LET’S WORK TOGETHER',
  title: '欢迎找我',
  desc: '如果你正在找一个能把研究、架构、视觉与 AIGC 串起来的设计师。',
}

// ---------------------------------------------------------------------------
// 页面结构（Hero 式单页）
// 1. #hero     首屏：个人介绍 + 我的信息 + 个人优势 + 两个项目卡片
// 2. #<项目 id> 项目区块：封面 → 概览 → 两段过程图平铺（左侧导航只在这个区间出现）
// 3. #contact  页尾：联系方式
// 项目顺序与区块锚点均来自上方 projects，这里不重复声明。
// ---------------------------------------------------------------------------

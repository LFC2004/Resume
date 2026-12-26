import { DEFAULT_SECTIONS, ResumeData } from '../types/resume';

function cloneSections() {
  return DEFAULT_SECTIONS.map((s) => ({ ...s }));
}

export const PRODUCT_MANAGER_PRESET: ResumeData = {
  basic: {
    fullName: '林知夏',
    jobTitle: '高级产品经理 · B 端协作与数据平台',
    phone: '138-0124-5678',
    email: 'lin.zhixia@example.com',
    city: '上海',
    website: 'zhixialin.design',
    yearsOfExp: '5 年经验',
    ageOrStatus: '在职 · 随时可沟通',
  },
  summary:
    '5 年 B 端 SaaS 产品设计经验，聚焦企业级协作工作流与 BI 数据平台。擅长从 0 到 1 搭建核心产品架构，通过用户访谈与漏斗分析定位关键瓶颈。过去三年主导的产品线覆盖 1,200+ 付费企业客户，推动净收入留存率提升至 118%。',
  experience: [
    {
      id: 'exp-1',
      company: '云杉协作科技有限公司',
      role: '高级产品经理',
      location: '上海',
      startDate: '2023.03',
      endDate: '至今',
      bullets: [
        '负责企业知识库与自动化工作流模块，重构权限体系与文档模板中心，使新客户首周核心功能激活率在 2 个季度内由 42% 提升至 68%。',
        '主导审批流低代码编辑器立项与上线，协同 14 人研发与设计团队按期交付，支撑 380 家中大型客户完成线上流程迁移。',
        '建立产品指标看板与季度需求评审机制，将高优需求的平均交付周期从 4.5 周缩短至 2.8 周，客户工单量同比下降 31%。',
      ],
    },
    {
      id: 'exp-2',
      company: '明远数科股份有限公司',
      role: '产品经理',
      location: '杭州',
      startDate: '2021.07',
      endDate: '2023.02',
      bullets: [
        '负责零售连锁客户自助 BI 报表模块，重新梳理拖拽式指标配置流程，单份报表平均创建耗时由 24 分钟降至 9 分钟。',
        '推进移动端经营日报小程序上线，半年内实现 86% 店长周活渗透，显著提升管理层日报查看频次。',
        '配合销售与客户成功团队完成 25+ 重点客户方案汇报与 POC 验证，助力年度新增合同额增长 1,400 万元。',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: '跨组织项目协作引擎 2.0',
      role: '产品负责人',
      period: '2024.01 – 2024.08',
      techOrMeta: '企业 SaaS · 权限架构 · 甘特图与看板',
      link: '',
      bullets: [
        '针对多团队跨部门协作信息割裂问题，设计统一的任务视图与里程碑依赖模型，支持 5,000 人规模组织流畅使用。',
        '上线后 90 天内活跃企业渗透率达到 54%，关联模块年续费率提升 9 个百分点。',
      ],
    },
    {
      id: 'proj-2',
      name: '经营指标异常归因看板',
      role: '核心设计',
      period: '2022.04 – 2022.11',
      techOrMeta: '数据分析 · 指标体系 · 自动化推送',
      link: '',
      bullets: [
        '梳理 18 个核心零售分析模板，设计同比/环比异常阈值告警机制，帮助运营团队提前 2 天发现门店动销下滑。',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: '浙江大学',
      degree: '硕士',
      major: '工业设计工程',
      startDate: '2018.09',
      endDate: '2021.06',
      highlights: 'GPA 3.85/4.0 · 国家奖学金 · 校级优秀毕业生',
    },
    {
      id: 'edu-2',
      school: '南京大学',
      degree: '学士',
      major: '信息管理与信息系统',
      startDate: '2014.09',
      endDate: '2018.06',
      highlights: '院系前 10% · 全国大学生创新创业训练计划省级立项',
    },
  ],
  skills: [
    {
      id: 'skill-1',
      category: '产品与分析',
      items: '需求调研、PRD 撰写、B 端权限建模、SQL、漏斗与留存分析、A/B 测试设计',
    },
    {
      id: 'skill-2',
      category: '协作与工具',
      items: 'Figma、Axure、Jira、Notion、Tableau、神策数据、Markdown',
    },
    {
      id: 'skill-3',
      category: '语言与资格',
      items: '英语 CET-6（592 分，可流畅阅读英文文档与跨国沟通）、PMP 项目管理认证',
    },
  ],
  awards: [
    {
      id: 'award-1',
      title: '公司年度产品卓越奖',
      issuer: '云杉协作科技有限公司',
      date: '2024.01',
    },
    {
      id: 'award-2',
      title: '浙江省研究生创新实践大赛一等奖',
      issuer: '浙江省教育厅',
      date: '2020.11',
    },
  ],
  sections: cloneSections(),
  style: {
    template: 'classic',
    font: 'sans',
    accentColor: '#1E3A5F',
    density: 'normal',
    margin: 'normal',
    showPhoto: false,
  },
};

export const ENGINEER_PRESET: ResumeData = {
  basic: {
    fullName: '陈屿白',
    jobTitle: '高级前端工程师 · React / TypeScript',
    phone: '139-2048-9132',
    email: 'chen.yubai@example.com',
    city: '北京',
    website: 'github.com/yubaichen',
    yearsOfExp: '6 年经验',
    ageOrStatus: '随时到岗',
  },
  summary:
    '专注大型 Web 应用架构与性能优化的前端工程师，深耕 React、TypeScript 与可视化工程体系。曾主导组件库从 0 到 1 建设与核心编辑器性能重构，习惯以工程指标衡量交付质量，注重代码可维护性与端到端交互体验。',
  experience: [
    {
      id: 'eng-exp-1',
      company: '北辰云技术有限公司',
      role: '高级前端工程师 / 组长',
      location: '北京',
      startDate: '2022.05',
      endDate: '至今',
      bullets: [
        '主导设计并落地公司统一 React 组件库（62 个核心组件），覆盖 9 条业务线，页面研发效率提升约 35%。',
        '重构富文本协同工作台渲染管线，引入虚拟列表与增量 Diff 更新，万行文档首屏渲染耗时从 3.4s 降至 0.65s。',
        '搭建自动化构建与前端性能监控体系，推动核心页面 LCP 稳定控制在 1.4s 以内，线上 JS 异常率下降 72%。',
      ],
    },
    {
      id: 'eng-exp-2',
      company: '星图网络科技',
      role: '前端工程师',
      location: '北京',
      startDate: '2019.07',
      endDate: '2022.04',
      bullets: [
        '负责广告投放管理平台核心报表与投放编辑器开发，支持日均 20 万+ 次策略修改操作零事故。',
        '推进项目由 JavaScript 全面迁移至 TypeScript + Vite，冷启动时间由 28s 缩短至 2.1s。',
      ],
    },
  ],
  projects: [
    {
      id: 'eng-proj-1',
      name: '轻量级表格公式计算引擎',
      role: '作者 / 维护者',
      period: '2023.09 – 2024.06',
      techOrMeta: 'TypeScript · AST · Web Worker',
      link: 'github.com/yubaichen/grid-calc',
      bullets: [
        '独立实现基于拓扑排序的依赖图计算内核，支持 80+ 常用函数与循环引用检测，在 Web Worker 中处理 50,000 单元格重算小于 120ms。',
      ],
    },
  ],
  education: [
    {
      id: 'eng-edu-1',
      school: '北京邮电大学',
      degree: '学士',
      major: '软件工程',
      startDate: '2015.09',
      endDate: '2019.06',
      highlights: 'GPA 3.7/4.0 · ACM/ICPC 区域赛铜奖',
    },
  ],
  skills: [
    {
      id: 'eng-skill-1',
      category: '前端核心',
      items: 'TypeScript、React 19、Next.js、Vite、Tailwind CSS、状态管理、Canvas / SVG',
    },
    {
      id: 'eng-skill-2',
      category: '工程与全栈',
      items: 'Node.js、Express、PostgreSQL、Docker、CI/CD、Playwright 自动化测试',
    },
    {
      id: 'eng-skill-3',
      category: '性能与架构',
      items: 'Core Web Vitals 调优、虚拟化渲染、微前端、Monorepo（pnpm / Turborepo）',
    },
  ],
  awards: [
    {
      id: 'eng-award-1',
      title: '年度技术创新奖（一等奖）',
      issuer: '北辰云技术有限公司',
      date: '2023.12',
    },
  ],
  sections: cloneSections(),
  style: {
    template: 'sidebar',
    font: 'sans',
    accentColor: '#18181B',
    density: 'normal',
    margin: 'normal',
    showPhoto: false,
  },
};

export const MARKETING_PRESET: ResumeData = {
  basic: {
    fullName: '苏晚晴',
    jobTitle: '品牌与内容运营经理',
    phone: '136-8190-2214',
    email: 'su.wanqing@example.com',
    city: '深圳',
    website: '',
    yearsOfExp: '4 年经验',
    ageOrStatus: '看机会中',
  },
  summary:
    '4 年消费品牌与内容增长经验，擅长社媒矩阵搭建、整合营销策划及达人合作全链路管理。具备扎实的文案功底与数据复盘能力，曾操盘多场百万级曝光主题活动，兼顾品牌调性与销售转化。',
  experience: [
    {
      id: 'mkt-exp-1',
      company: '青禾生活方式品牌',
      role: '内容与品牌运营经理',
      location: '深圳',
      startDate: '2022.08',
      endDate: '至今',
      bullets: [
        '统筹小红书、抖音及公众号内容矩阵，12 个月内官号矩阵自然粉丝增长 18.6 万，笔记平均互动率稳定在 6.4%。',
        '主导「换季居家焕新季」整合营销战役，联动 45 位垂类创作者产出内容，总曝光量 1,240 万次，活动期 GMV 环比增长 142%。',
        '建立内容选题库与投放 ROI 复盘表，将达人合作获客成本（CPA）优化 27%。',
      ],
    },
    {
      id: 'mkt-exp-2',
      company: '初见文化传媒有限公司',
      role: '资深内容策划',
      location: '广州',
      startDate: '2020.07',
      endDate: '2022.07',
      bullets: [
        '独立负责 3 个新消费客户年度社媒内容规划，产出 60+ 篇阅读量破万的深度品牌稿件。',
        '策划线下快闪与用户沙龙 8 场，单场活动平均邀约到场 220 人，私域社群加微率达 71%。',
      ],
    },
  ],
  projects: [
    {
      id: 'mkt-proj-1',
      name: '品牌用户共创刊物《日常器物》',
      role: '主编 / 策划',
      period: '2023.04 – 2023.12',
      techOrMeta: '品牌内容 · 私域留存 · 印刷与线上双端',
      link: '',
      bullets: [
        '策划 4 期季刊专题与用户访谈，带动会员复购率较非阅读用户高出 21 个百分点。',
      ],
    },
  ],
  education: [
    {
      id: 'mkt-edu-1',
      school: '武汉大学',
      degree: '学士',
      major: '新闻学',
      startDate: '2016.09',
      endDate: '2020.06',
      highlights: '校报主编 · 优秀学生干部',
    },
  ],
  skills: [
    {
      id: 'mkt-skill-1',
      category: '运营与策划',
      items: '品牌整合营销、小红书/抖音内容策略、KOL 筛选与谈判、私域用户分层运营',
    },
    {
      id: 'mkt-skill-2',
      category: '数据分析与创作',
      items: '千瓜/新红数据洞察、Excel 透视表、长短图文写作、基础摄影与版式审校',
    },
  ],
  awards: [
    {
      id: 'mkt-award-1',
      title: '华南消费品牌年度新锐内容案例',
      issuer: '新消费增长联盟',
      date: '2023.11',
    },
  ],
  sections: cloneSections(),
  style: {
    template: 'compact',
    font: 'serif',
    accentColor: '#1F4D3E',
    density: 'normal',
    margin: 'normal',
    showPhoto: false,
  },
};

export const BLANK_PRESET: ResumeData = {
  basic: {
    fullName: '你的姓名',
    jobTitle: '目标岗位',
    phone: '',
    email: '',
    city: '',
    website: '',
    yearsOfExp: '',
    ageOrStatus: '',
  },
  summary: '',
  experience: [
    {
      id: 'blank-exp-1',
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      bullets: [''],
    },
  ],
  projects: [],
  education: [
    {
      id: 'blank-edu-1',
      school: '',
      degree: '',
      major: '',
      startDate: '',
      endDate: '',
      highlights: '',
    },
  ],
  skills: [
    {
      id: 'blank-skill-1',
      category: '核心技能',
      items: '',
    },
  ],
  awards: [],
  sections: cloneSections(),
  style: {
    template: 'classic',
    font: 'sans',
    accentColor: '#1E3A5F',
    density: 'normal',
    margin: 'normal',
    showPhoto: false,
  },
};

export const PRESET_LIST = [
  {
    id: 'pm',
    name: '产品经理示例',
    subtitle: '典雅单栏 · 5年B端经验',
    data: PRODUCT_MANAGER_PRESET,
  },
  {
    id: 'engineer',
    name: '前端工程师示例',
    subtitle: '现代双栏 · 6年研发经验',
    data: ENGINEER_PRESET,
  },
  {
    id: 'marketing',
    name: '品牌运营示例',
    subtitle: '极简紧凑 · 4年增长经验',
    data: MARKETING_PRESET,
  },
  {
    id: 'blank',
    name: '空白简历',
    subtitle: '从零开始填写个人经历',
    data: BLANK_PRESET,
  },
] as const;

export function cloneResumeData(data: ResumeData): ResumeData {
  return JSON.parse(JSON.stringify(data)) as ResumeData;
}

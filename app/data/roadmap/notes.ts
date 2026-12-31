import type { RoadmapNote, RoadmapSourceLink } from './types'

/** Four rules for using the roadmap without turning it into a checklist. */
export const notes: RoadmapNote[] = [
  {
    id: 'map-not-checklist',
    index: '01',
    icon: 'i-lucide-map',
    color: 'var(--nx-cyan)',
    title: '全景，不是打卡清单',
    detail: '路线图回答的是「接下来该学什么」，不是「必须全部学完」。把 21 个主题当地图：迷茫时用它定位，选定方向后把其余部分收起来。',
  },
  {
    id: 'depth-first',
    index: '02',
    icon: 'i-lucide-compass',
    color: 'var(--nx-violet)',
    title: '先纵深，再横向',
    detail: '先沿一条纵线走通：C# → ASP.NET Core → 数据库 → 测试，做出一个能上线的服务；再横向补缓存、消息与可观测性。没有纵深的广度只是名词收藏。',
  },
  {
    id: 'project-driven',
    index: '03',
    icon: 'i-lucide-hammer',
    color: 'var(--nx-amber)',
    title: '用项目驱动',
    detail: '每学一个主题，就在自己的项目里用一次。本站的 Aurora Commerce 就是样本：Order 聚合、Outbox 与五道测试门禁，都是主题落到代码后的样子。',
  },
  {
    id: 'trade-offs',
    index: '04',
    icon: 'i-lucide-scale',
    color: 'var(--nx-rose)',
    title: '工具会变，取舍不变',
    detail: '「hip and trendy does not always mean best suited for the job.」学一个库之前先问：它替我承担了什么复杂度，又引入了什么？这也是 /stack 记录「被拒绝的选择」的原因。',
  },
]

/** Source repository record: the roadmap's structure is community work, not ours. */
export const source = {
  name: 'AspNetCore-Developer-Roadmap',
  author: 'MoienTajik',
  repo: 'https://github.com/MoienTajik/AspNetCore-Developer-Roadmap',
  zhReadme: 'https://github.com/MoienTajik/AspNetCore-Developer-Roadmap/blob/master/ReadMe.zh-Hans.md',
  license: 'CC BY-NC-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  note: '章节结构整理自 MoienTajik 的 AspNetCore-Developer-Roadmap（2026 版）的 21 个主题与顺序；阶段划分、中文说明与「本站对应」为本项目原创撰写，未使用原仓库图片。原仓库以 CC BY-NC-SA 4.0 许可发布。',
}

export const sourceLinks: RoadmapSourceLink[] = [
  { label: 'GitHub 原仓库', href: source.repo, icon: 'i-lucide-git-branch' },
  { label: '简体中文版 README', href: source.zhReadme, icon: 'i-lucide-book-open' },
  { label: 'Microsoft Learn 免费课程', href: 'https://learn.microsoft.com/training/browse/', icon: 'i-lucide-graduation-cap' },
  { label: 'ASP.NET Core 官方文档', href: 'https://learn.microsoft.com/aspnet/core/', icon: 'i-lucide-book-marked' },
]

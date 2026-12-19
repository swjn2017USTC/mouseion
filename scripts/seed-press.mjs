// Produces a private template library for the studio. Never overwrites the public catalogue.
import { writeFileSync } from 'node:fs';
const items = [];
function pair(kind, id, zh, en, extra = {}) {
  for (const [lang, data] of [
    ['zh', zh],
    ['en', en],
  ]) {
    if (!data) continue;
    const [title, subtitle, body, props] = data;
    items.push({ id, kind, lang, title, subtitle, body, demo: true, ...extra, ...props });
  }
}
pair(
  'settings',
  'index',
  ['Mouseion', '缪斯之所', '关于科学、工具与历史的个人学刊。'],
  ['Mouseion', 'A personal journal', 'A journal of science, tools and history.'],
  { nav: 'writing,research,projects,notes,reading,about' },
);
pair(
  'about',
  'index',
  [
    '林知远',
    '研究计算生物学，开发开源工具，也写历史与哲学随笔。',
    `## 关于我

我喜欢在两张桌子之间来回走动。一张桌上放着显微图像和笔记本电脑，另一张堆着旧地图和没读完的书。

在这里，我记录研究中的问题、自己编写的小工具，以及读书时不断追问的事情。

## 近况

正在整理一批有关运河和城市的材料。最想知道的是，一条已经填平的河，如何继续影响人们今天的生活。`,
  ],
  [
    'Lin Zhiyuan',
    'Computational biologist, open-source developer and essayist.',
    `## About me

I work between two desks. One holds a laptop and microscope images, the other old maps and unfinished books. This journal brings the two together.

## Now

I am tracing the ways a buried canal can still shape everyday life in a city.`,
  ],
);
pair(
  'writing',
  'canal-city',
  [
    '运河如何改变一座城',
    '沿着街巷的弯曲处，寻找一条消失的河。',
    `## 桥边的旧街

我第一次在旧地图上找到那座桥时，才明白街口的两排房子为什么斜着相对。它们顺着旧河岸排列，门前那条窄路，原来是纤道。[^tow]

把两张地图叠在一起，沿街的屋檐几乎没有挪动。变化最大的是桥下那片水面，如今那里停满了自行车。

## 沿河而生的市场

市场原来沿河分成三段。最靠近石桥的摊位卖蔬菜，转过弯就是米行，木材则堆在更远的浅滩。要解释这个次序，得知道船靠岸以后，货要往哪里去。

> 一座城市的路，有时是从水面开始的。

| 地点 | 昔日用途 | 今日所见 |
| --- | --- | --- |
| 石桥 | 过河 | 街口 |
| 纤道 | 牵引船只 | 沿街便道 |
| 浅滩 | 堆放木材 | 小广场 |

## 河道消失之后

离开时，我又从那条纤道经过。[^tow] 一个推着车的老人没有沿新铺的大路走，拐进了两排房子之间。他走的那条近路，在最早的地图上就有。

这篇示例中的街巷和观察记录均为虚构。

[^tow]: 纤道是沿河岸铺设的小路，过去供纤夫在岸上牵引船只通行。`,
    { category: '历史', tags: '城市史,地图', series: '水与城' },
  ],
  [
    'How a canal shaped a city',
    'Tracing a vanished river in the bends of old streets.',
    `## The street by the bridge

When I finally found the bridge on an old map I understood why the houses faced each other at an angle. They followed the banks, with a towpath running past their doors.[^tow]

## The riverside market

Vegetables were sold by the stone bridge, rice around the bend. Timber lay on the shoal further down. The order makes sense once we ask where each cargo went after landing.

## After the canal

An old man pushing a cart turned between the houses. His shortcut was already there on the oldest map. This place and its inhabitants are fictional.

[^tow]: A towpath allowed people or animals to pull boats from the bank.`,
    { category: 'History', tags: 'Cities,Maps', series: 'Water and the city' },
  ],
  { featured: true, pinned: true, order: 1, date: '2026-03-18' },
);
pair(
  'writing',
  'market',
  [
    '码头的一天',
    '一份虚构的货单，能告诉我们多少关于城市的事？',
    `## 第一艘船

早市开始以前，第一艘菜船停在桥下。船夫把竹筐递给岸上的人，秤先过手，钱却留到日落以后才结。

## 两种时间

商人的账本以天为单位，船夫的时间却由水位决定。同一笔交易，两种记录里可能隔着一天。`,
    { category: '历史', tags: '城市史,贸易', series: '水与城' },
  ],
  [
    'A day on the quay',
    'What can an imaginary cargo list tell us about a city?',
    `## First boat

The first boat arrived before the market opened. The baskets were weighed at dawn. Payment came at dusk.

## Two clocks

The merchant counted days. The boatman watched the tide. Their accounts could place the same transaction on different dates.`,
    { category: 'History', tags: 'Cities,Trade', series: 'Water and the city' },
  ],
  { order: 2, date: '2026-03-10' },
);
pair(
  'writing',
  'atlas',
  [
    '从显微图像到空间地图',
    '在一组虚构坐标上理解距离与尺度。',
    `## 在纸上画一个点

把两点分别记为 $A=(0,0)$ 与 $B=(3,4)$。它们在图上的距离可以直接计算。

$$
d(A,B)=\\sqrt{3^2+4^2}=5
$$

## 同一幅图的三个层次

` +
      '```mermaid\ngraph LR\n A[位置] --> B[距离] --> C[尺度]\n```' +
      `

## 尺度

把图放大两倍，纸上的距离成了十。比起坐标本身，图例中那一小段标尺有时更值得先看。`,
    { category: '研究', tags: '图像,地图', series: '显微镜下的地图' },
  ],
  [
    'From images to maps',
    'Distance and scale in an imaginary set of coordinates.',
    `## On paper

The distance between $(0,0)$ and $(3,4)$ is $\\sqrt{3^2+4^2}=5$.

## Scale

Double the drawing and the distance becomes ten on paper. Look at the scale bar first.`,
    { category: 'Research', tags: 'Maps,Images', series: 'Under the microscope' },
  ],
  { order: 1, technical: true, date: '2026-02-28' },
);
pair(
  'writing',
  'mediterranean',
  [
    '重读《地中海》',
    '同一片海，三种时间。',
    '## 慢下来的章节\n\n重读时最让我停下来的，是那些关于山地和道路的段落。第一次读时急着赶到事件发生的地方，后来才发现，翻山需要的天数本身就是历史。',
    { category: '读书', tags: '历史,阅读' },
  ],
  null,
  { date: '2026-02-16' },
);
pair(
  'notes',
  'margins',
  [
    '书页边的问号',
    '短记 · 一种读书习惯',
    '我用铅笔在页边画一个小问号。第二遍读时，先试着回答当时的问题，再读后来的批注。',
  ],
  [
    'A question in the margin',
    'A reading habit',
    'I pencil a question mark in the margin. On my second reading I try to answer before consulting my notes.',
  ],
  { date: '2026-03-02' },
);
pair(
  'research',
  'space',
  [
    '空间图像与尺度',
    '怎样用不同尺度描述同一幅图像？',
    '## 研究问题\n\n这是一项虚构的研究计划。它比较局部与整体两种观察方式，记录尺度变化如何影响图像的叙述。',
  ],
  [
    'Images across scales',
    'How do we describe one image at different scales?',
    '## Research question\n\nThis fictional project compares local and global views of the same image.',
  ],
);
pair(
  'projects',
  'folio',
  [
    '纸上地图集',
    '整理地图与边注的开源工具构想。',
    '## 项目介绍\n\n将一张地图和多张读书卡片关联起来，按地点或年代浏览。此处可替换为真实项目说明、截图和仓库地址。',
  ],
  [
    'Paper atlas',
    'An open-source notebook concept for maps and marginalia.',
    '## Project\n\nConnect one map with many reading notes, then browse by place or period. This is a sample project.',
  ],
);
pair(
  'publications',
  'scale',
  [
    '尺度与图像的叙事',
    '示例学刊 · 第 1 卷 · 2026',
    '## 摘要\n\n本条仅用于演示论文版式，未实际发表。替换时可填写摘要和论文链接。',
    { author: '林知远' },
  ],
  [
    'Scale and visual narrative',
    'Sample Journal · Vol. 1 · 2026',
    '## Abstract\n\nAn illustrative citation for a fictional paper. No publication is claimed.',
    { author: 'Lin Zhiyuan' },
  ],
);
pair(
  'cv',
  'index',
  [
    '简历',
    '以下经历均为排版示例。',
    '## 教育经历\n\n**2020 — 2024**　示例学院 · 理学学士\n\n## 研究经历\n\n**2025 — 至今**　示例工作室 · 图像与地图项目\n\n## 研究兴趣\n\n空间分析、科学史、数字人文。',
  ],
  [
    'Curriculum vitae',
    'Fictional background for layout demonstration.',
    '## Education\n\n**2020 — 2024**　Example College · BSc\n\n## Research\n\n**2025 — present**　Example Studio · Images and maps\n\n## Interests\n\nSpatial analysis, history of science and digital humanities.',
  ],
);
pair(
  'reading',
  'sea',
  [
    '地中海与菲利普二世时代的地中海世界',
    '在读 · 历史',
    '## 阅读札记\n\n把山脉、洋流、风向和航线放在一张纸上，找出交通的季节性节奏。',
    { author: '费尔南·布罗代尔' },
  ],
  [
    'The Mediterranean and the Mediterranean World in the Age of Philip II',
    'Reading · History',
    '## Reading notes\n\nDraw the mountains, currents, winds and shipping routes on one sheet to see the rhythm of travel.',
    { author: 'Fernand Braudel' },
  ],
);
writeFileSync(
  'studio/templates.json',
  JSON.stringify({ revision: 'demo-v1', items }, null, 2) + '\n',
);

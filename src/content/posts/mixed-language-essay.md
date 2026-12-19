---
title: 城市、尺度与可读性 — Cities, Scale, and Legibility
date: 2026-09-03
deck: "A mixed-language fixture: 中英夹杂时，行高、标点与字体回退必须同时成立。"
category: society
lang: zh-CN
layout: essay
tags: [urbanism, legibility, translation, essays]
series:
  name: 读史料
  order: 2
toc: true
comments: false
relatedPosts: true
---

This fixture mixes Chinese and English inside the same paragraph, which is where most typography
systems quietly break. 排版问题很少出现在纯中文或纯英文的段落里，而是出现在两者交界的地方。[^mixed]

[^mixed]: 混排段落同时受两套标点与两套字体回退规则影响，因此最适合用来暴露行高与字距问题。

## Mixed paragraphs

当一句英文出现在中文段落中间时，标点、字距与基线都需要重新判断。Scaling a city, after all,
is not unlike scaling a paragraph: 你必须在某个尺度上放弃对细节的控制，换取整体的可读性。

- English bullet items use Latin punctuation.
- 中文列表项使用中文标点。
- Mixed items (mixed 混排) must not collapse line-height.

### A deliberately long bilingual heading — 一个刻意拉长的中英混排三级标题，用于检查换行后的层级

下面的引用、表格与代码块同样处于混排环境：

> Legibility is not a property of the object; 它是读者与对象之间的一种关系。
>
> — 一个可以争论的说法

| 概念 | 英文 | 说明 |
| ---- | ---- | ---- |
| 可读性 | legibility | 能否被迅速辨认 |
| 可理解性 | intelligibility | 能否被组织成整体 |
| 尺度 | scale | 决定前两者在哪一层成立 |

```js
// 混排注释也要保持等宽字体与合适的行高
const scale = (city) => city.layers.map((l) => l.legible ?? false);
```

## 换行与空白

空白（whitespace）在两种书写系统中的功能并不相同。中文段落的呼吸靠行高，英文段落的呼吸
更依赖词间空白。把两者放进同一个 `prose` 容器，需要显式的规则，而不是运气。

![城市尺度图](/assets/img/5.jpg "同一张地图在两种尺度下的可读性")

## 小结

本 fixture 用于在 P07 之前暴露混排问题：`lang: zh-CN`、`category: society`、同一系列的第二篇、
以及中英标点交界处的行高表现。

---
title: 'MAKAHITI blog is ready'
slug: 'mvp-check'
description: 'A minimal post used to verify the Markdown publishing flow.'
category: 'dev'
tags: ['astro', 'mvp']
pubDate: '2026-11-30'
updatedDate: '2026-11-30'
lang: 'ko'
draft: false
---

This post verifies that a Markdown file can be published as a static blog page.

## Markdown rendering

- Headings and lists
- Category and tags
- Responsive article layout

```ts
const status: string = 'ready';
console.log(status);
```

## Mermaid rendering

```mermaid
flowchart LR
  Markdown --> Astro
  Astro --> Pages
```

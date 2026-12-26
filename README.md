![GISWLH：水文与气候人工智能](assets/readme/banner.png)

# GISWLH.github.io

王龙浩的个人学术主页，围绕水文与气候人工智能展示研究方向、代表论文、开源项目、个人履历和联系方式。页面提供中英文切换，采用 HTML、CSS 和 JavaScript 实现。

**访问网站：[giswlh.github.io](https://giswlh.github.io/)**

## 页面内容

- 水文与气候研究方向，包括次季节至季节预测、GRACE、蒸散发及物理约束模型。
- 首页展示个人照片、研究简介、常用学术链接和动态像素山水。点击照片左下角的地球即可暂停或继续动画，系统开启“减少动态效果”时默认静止。
- 论文默认显示最近 6 条，可查看全部记录，按署名、期刊和文献类型筛选，或展开期刊指标及来源。
- 开源项目包括中科苍龙、WeatherAI 和 Transformer_GRACE。
- 履历收录教育经历、获奖与官方报道、学术报告、服务及证书。页末提供联系方式。

## 文件组织

| 路径 | 用途 |
| --- | --- |
| [index.html](index.html) | 页面结构、中英文文案和学术内容 |
| [assets/css/style.css](assets/css/style.css) | 页面布局、配色与响应式样式 |
| [assets/js/main.js](assets/js/main.js) | 语言切换、导航、论文筛选、复制功能与像素地球动画 |
| [assets/img](assets/img) | 个人照片、像素山水图、图标与分享图 |
| [robots.txt](robots.txt)、[sitemap.xml](sitemap.xml) | 搜索引擎抓取入口 |

## 本地预览与维护

本仓库为静态站点，无需先构建前端包。在仓库根目录使用可用的静态文件服务器，例如：

```bash
python -m http.server 8000
```

在浏览器打开 `http://localhost:8000`。修改学术内容时同时检查中英文文案和论文统计。更新链接后检查导航、论文链接、开源项目和移动端布局。站点根目录保留 `.nojekyll`，用于直接提供静态资源。

<!-- readme-visual-refresh:additional-result -->
## 历史版本预览

![已部署个人学术网站的实际浏览器截图，展示论文列表、年份分类与论文链接；截图于2026年10月17日取得。](assets/readme/additional-result.png)

已部署个人学术网站的实际浏览器截图，展示论文列表、年份分类与论文链接；截图于2026年10月17日取得。

[Original source](https://giswlh.github.io/). Captured from the deployed website on 17 October 2026; no local substitute page was used.
<!-- /readme-visual-refresh:additional-result -->

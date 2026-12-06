# 可视化工坊（Fieldnotes）

一个受 [Aaryan1524/Visualize](https://github.com/Aaryan1524/Visualize) 的互动解释器理念启发而独立编写的中文小型演示项目。**这不是上游项目的代码移植，也不是完整功能等价实现。**课程代码、文案、界面和 `assets/*.svg` 插画均为本项目单独创作；未复制上游图像、视频、代码或品牌图形。在线体验：[打开 GitHub Pages](https://puppet7264.github.io/visualize-inspired-replica/)（如页面尚未启用，请先在仓库 Settings → Pages 选择从 `main` 分支根目录部署）。

## 原项目观察

原仓库 README 将其描述为可被 Claude Code、Codex、Antigravity 等 Agent Skills 兼容代理调用的生成式可视化技能：通过主题路由选择物理对象的 Three.js 3D CAD 或算法/系统的 2D 概念工作室，构建独立交互 HTML；强调由模拟模型驱动演示、分步导演界面、参数/变体、语音讲解与预测挑战。仓库 README 展示的布局还包括 `src/studio` 渲染器、`scripts` 生成/检查/审核/语音工具、`references` 设计说明与多个案例。来源：项目 README，https://github.com/Aaryan1524/Visualize

## 本项目实现范围

- 首页课程目录：LRU 缓存、TCP 三次握手、离心泵三个交互讲解。
- 分步进度、上/下步、自动播放、重置、深色模式；可用浏览器的系统语音合成朗读本步骤（语音来自浏览器，不含离线 TTS 模型）。
- LRU 队列由可测试的纯函数模型驱动，并可调整容量；TCP 展示三条握手消息与端点状态；水泵演示以定性图形表达流向，提供转速参数和简短理解题。
- 自绘 SVG 插画：抽象系统封面、LRU 队列、TCP 时序、离心泵剖面。
- 无第三方库、构建器、远程图片、远程字体或 API 请求；应用运行和课程资源均在本地。适合离线使用。

**边界：**这是一组预设课程，不能像原项目那样从任意自然语言提示自动生成/验证新课程。TCP 和水泵页面是解释性示意，不是网络仿真或工程设计/性能计算；本地语音可用性与声音取决于浏览器/操作系统。桌面和窄屏均可浏览，但复杂图形适合较宽视口。

## 运行

需要 Python 3（仅使用标准库）或任何静态 HTTP 服务器。在项目目录执行：

```bash
python3 -m http.server 8000
```

然后打开 <http://localhost:8000>。使用 HTTP 服务而非直接双击 HTML，可避免浏览器对 ES Modules 的 `file://` 限制。也可在支持原生 ES Modules 的静态托管服务上部署；演示运行无需联网。

## 测试

需要 Node.js 18+，运行：

```bash
node --test tests/model.test.js
```

## 许可

本原创示例以 MIT License 发布，见 `LICENSE`。
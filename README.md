<p align="center">
    <img src='/public/logo.png' />
</p>

<p align="center">
    <a href="https://www.github.com/NewBeeFly/PPTistt/stargazers" target="_black"><img src="https://img.shields.io/github/stars/NewBeeFly/PPTistt?logo=github" alt="stars" /></a>
    <a href="https://www.github.com/NewBeeFly/PPTistt/network/members" target="_black"><img src="https://img.shields.io/github/forks/NewBeeFly/PPTistt?logo=github" alt="forks" /></a>
    <a href="https://www.github.com/NewBeeFly/PPTistt/blob/master/LICENSE" target="_black"><img src="https://img.shields.io/github/license/NewBeeFly/PPTistt" alt="license" /></a>
    <a href="https://www.typescriptlang.org" target="_black"><img src="https://img.shields.io/badge/language-TypeScript-blue.svg" alt="language"></a>
</p>

# 🎨 PPTist

基于 Vue 3 + TypeScript 的 Web 演示文稿应用，支持 AI 生成 PPT。

## ✨ 功能特性

- **AI PPT 生成** - 支持多种 AI 模型生成演示文稿
- **完整编辑功能** - 文本、图片、形状、图表、表格、视频、音频、公式
- **本地 AI 后端** - 支持火山引擎、Ollama、硅基流动等多种模型
- **导出支持** - PPTX、JSON、图片、PDF

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动前端

```bash
npm run dev
```

### 启动 AI 后端

```bash
cd ai-server
npm install
npm start
```

## 🤖 AI 模型配置

编辑 `ai-server/.env` 文件：

### 火山引擎

```env
API_BASE_URL=https://ark.cn-beijing.volces.com/api/coding/v3
API_KEY=你的API密钥
MODEL=doubao-seed-2.0-pro
```

### Ollama (本地)

```env
API_BASE_URL=http://localhost:11434/v1
API_KEY=ollama
MODEL=qwen2.5:7b
```

### 硅基流动

```env
API_BASE_URL=https://api.siliconflow.cn/v1
API_KEY=你的API密钥
MODEL=Qwen/Qwen2.5-7B-Instruct
```

## 📁 项目结构

```
├── src/                 # 前端源码
│   ├── views/          # 视图组件
│   ├── services/      # API 服务
│   └── store/         # 状态管理
├── ai-server/         # AI 后端服务
│   └── src/index.js   # 服务入口
└── doc/               # 开发文档
```

## 📄 License

AGPL-3.0 License

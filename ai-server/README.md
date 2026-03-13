# PPTist AI Server

基于 OpenAI 兼容 API 的 PPTist AI 后端服务。

## 快速开始

### 1. 安装依赖

```bash
cd ai-server
npm install
```

### 2. 配置模型

编辑 `.env` 文件，选择你使用的模型：

#### 使用火山引擎 (豆包模型)
```env
PORT=3000
API_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
API_KEY=your-volcengine-api-key
MODEL=doubao-seed-1.6-flash
MODEL_OUTLINE=doubao-seed-1.6-flash
```

#### 使用 Ollama (本地模型)
```env
PORT=3000
API_BASE_URL=http://localhost:11434/v1
API_KEY=ollama
MODEL=qwen2.5:7b
MODEL_OUTLINE=qwen2.5:7b
```
需要先安装 [Ollama](https://ollama.com/) 并下载模型：
```bash
ollama pull qwen2.5:7b
```

#### 使用硅基流动 (SiliconFlow)
```env
PORT=3000
API_BASE_URL=https://api.siliconflow.cn/v1
API_KEY=your-api-key
MODEL=Qwen/Qwen2.5-7B-Instruct
MODEL_OUTLINE=Qwen/Qwen2.5-7B-Instruct
```

#### 使用 OpenAI
```env
PORT=3000
API_BASE_URL=https://api.openai.com/v1
API_KEY=sk-your-api-key
MODEL=gpt-3.5-turbo
MODEL_OUTLINE=gpt-3.5-turbo
```

### 3. 启动服务

```bash
npm start
```

### 4. 修改前端配置

前端默认连接到 `http://localhost:3000`。如果需要修改，编辑 `src/services/index.ts`：

```typescript
export const SERVER_URL = 'http://localhost:3000'  // 开发环境
```

### 5. 启动前端

```bash
# 在 PPTist 根目录
npm run dev
```

## 支持的模型

| 模型 | 类型 | 说明 |
|------|------|------|
| qwen2.5:7b | Ollama | 阿里通义千问 |
| qwen2.5:14b | Ollama | 阿里通义千问 |
| llama3:8b | Ollama | Meta LLaMA |
| deepseek-r1:14b | Ollama | DeepSeek |
| doubao-seed-1.6-flash | 火山引擎 | 字节跳动豆包 |
| doubao-pro-32k | 火山引擎 | 字节跳动豆包Pro |
| Qwen/Qwen2.5-7B-Instruct | SiliconFlow | 在线API |
| gpt-3.5-turbo | OpenAI | OpenAI官方 |

## API 接口

### 生成大纲
```
POST /tools/aippt_outline
Content-Type: application/json

{
  "content": "大学生职业生涯规划",
  "language": "中文",
  "model": "qwen2.5:7b"
}
```

### 生成PPT
```
POST /tools/aippt
Content-Type: application/json

{
  "content": "# 大学生职业生涯规划\n## 第一章...",
  "language": "中文",
  "style": "通用",
  "model": "qwen2.5:7b"
}
```

### AI写作
```
POST /tools/ai_writing
Content-Type: application/json

{
  "content": "原内容",
  "command": "精简"
}
```

## 故障排除

### 连接被拒绝
- 检查 Ollama 是否已启动：`ollama serve`
- 检查端口是否正确：默认 11434

### 模型不支持
- 确保模型已下载：`ollama list`
- 尝试更换模型

### 返回格式错误
- 检查模型是否正确返回 JSON
- 服务有备用解析逻辑，但建议使用更强的模型

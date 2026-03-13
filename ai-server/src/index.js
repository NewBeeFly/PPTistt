import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 配置
const CONFIG = {
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:11434/v1',
  API_KEY: process.env.API_KEY || 'ollama',
  MODEL: process.env.MODEL || 'qwen2.5:7b',
  MODEL_OUTLINE: process.env.MODEL_OUTLINE || 'qwen2.5:7b',
};

// 生成大纲的 Prompt
function buildOutlinePrompt(content, language) {
  return `请为以下主题生成PPT大纲（Markdown格式）。
主题：${content}
语言：${language}

要求：
1. 使用 # 表示主标题
2. 使用 ## 表示章节标题
3. 使用 ### 表示章节子标题
4. 使用 - 表示列表项
5. 内容要完整、有层次
6. 至少包含4-6个章节
7. 每个章节包含2-4个小节
8. 每个小节包含2-3个要点`;
}

// 生成PPT内容的 Prompt
function buildPPTPrompt(content, language, style) {
  return `请根据以下PPT大纲，生成JSONL格式的PPT页面数据。
大纲：
${content}

语言：${language}
风格：${style}

要求：
1. 输出JSONL格式，每行一个JSON对象
2. 页面类型：
   - cover: 封面页，格式 {"type":"cover","data":{"title":"标题","text":"副标题"}}
   - contents: 目录页，格式 {"type":"contents","data":{"items":["目录项1","目录项2"]}}
   - transition: 过渡页，格式 {"type":"transition","data":{"title":"标题","text":"描述"}}
   - content: 内容页，格式 {"type":"content","data":{"title":"标题","items":[{"title":"小标题","text":"内容"},...]}}
   - end: 结束页，格式 {"type":"end"}
3. 按顺序输出：封面 -> 目录 -> 每章过渡+内容 -> 结束页
4. 每页内容项最多4个
5. 直接输出JSONL，不要markdown代码块包裹
6. 确保每个JSON对象完整且有效`;
}

// API: 生成大纲
app.post('/tools/aippt_outline', async (req, res) => {
  const { content, language, model } = req.body;
  const modelName = model || CONFIG.MODEL_OUTLINE;
  const prompt = buildOutlinePrompt(content, language);

  console.log('Calling AI API for outline...');
  console.log('Model:', modelName);

  // 火山引擎需要添加 /chat/completions 后缀
  const isVolcengine = CONFIG.API_BASE_URL.includes('volces.com');
  const apiUrl = isVolcengine
    ? `${CONFIG.API_BASE_URL}/chat/completions`
    : CONFIG.API_BASE_URL;

  console.log('API URL:', apiUrl);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
        temperature: 0.7,
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      return res.status(500).json({ error: `API Error: ${response.status}`, details: errorText });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    const encoder = new TextEncoder();

    // 处理 SSE 格式
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // 按行分割，处理 SSE 格式
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            res.write('data: [DONE]\n\n');
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';
            if (content) {
              res.write(content);
            }
          } catch (e) {
            // 不是有效的 JSON，直接输出
            res.write(data);
          }
        }
      }
    }

    // 处理剩余的 buffer
    if (buffer.startsWith('data: ')) {
      const data = buffer.slice(6);
      if (data !== '[DONE]') {
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content || '';
          if (content) res.write(content);
        } catch (e) {
          res.write(data);
        }
      }
    }

    res.end();

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// API: 生成PPT
app.post('/tools/aippt', async (req, res) => {
  const { content, language, style, model } = req.body;
  const modelName = model || CONFIG.MODEL;
  const prompt = buildPPTPrompt(content, language, style);

  console.log('Calling AI API for PPT...');
  console.log('Model:', modelName);

  const apiUrl = CONFIG.API_BASE_URL.includes('volces.com')
    ? `${CONFIG.API_BASE_URL}/chat/completions`
    : CONFIG.API_BASE_URL;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
        temperature: 0.7,
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      return res.status(500).json({ error: `API Error: ${response.status}`, details: errorText });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');

    // 累积所有内容
    let fullContent = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });

      // 按行处理 SSE 格式
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            // 处理剩余内容
            if (fullContent.trim()) {
              const contentLines = fullContent.split('\n').filter(l => l.trim());
              for (const jsonLine of contentLines) {
                try {
                  JSON.parse(jsonLine); // 验证是有效 JSON
                  res.write(jsonLine + '\n');
                } catch (e) {
                  // 不是完整 JSON，忽略
                }
              }
            }
            res.write('data: [DONE]\n\n');
            continue;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';
            fullContent += content;
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }

    res.end();

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// API: AI写作
app.post('/tools/ai_writing', async (req, res) => {
  const { content, command } = req.body;

  const prompt = `请根据以下内容进行${command}：
${content}

要求：
1. 保持原意
2. 输出Markdown格式
3. 内容流畅自然`;

  const apiUrl = CONFIG.API_BASE_URL.includes('volces.com')
    ? `${CONFIG.API_BASE_URL}/chat/completions`
    : CONFIG.API_BASE_URL;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: CONFIG.MODEL,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).json({ error: `API Error: ${response.status}`, details: errorText });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(decoder.decode(value, { stream: true }));
    }
    res.end();

  } catch (error) {
    console.error('AI Writing Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', config: { model: CONFIG.MODEL } });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PPTist AI Server running on http://localhost:${PORT}`);
  console.log(`Using model: ${CONFIG.MODEL}`);
  console.log(`API Base URL: ${CONFIG.API_BASE_URL}`);
});

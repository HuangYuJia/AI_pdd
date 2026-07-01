# 电商图片AI生成工具

本地部署的电商产品图生成工具，使用 Stable Diffusion 1.5 生成产品主图、详情图和广告图。

## 功能特性

- 上传产品图（最多6张）
- AI 分析产品特征（支持 Ollama 视觉模型或默认分析）
- 生成多种类型的电商图片：主图、详情图、广告图
- 支持多种尺寸比例：3:4、4:3、1:1、16:9、9:16
- 支持多平台风格：拼多多、淘宝、抖音、京东

## 环境要求

- Python 3.10+
- Node.js 18+
- NVIDIA GPU（推荐 8GB+ 显存）
- CUDA 12.6+

## 快速开始

### 1. 启动后端

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

### 3. 访问应用

打开浏览器访问 http://localhost:5173

## 使用说明

1. **上传产品图**：点击上传区域或拖拽图片到上传区域
2. **填写设置**：选择图片类型、平台、尺寸比例等
3. **点击"分析产品"**：AI 会分析产品特征并生成提示词
4. **确认生成方案**：查看分析结果，点击"确认生成"
5. **等待生成完成**：生成过程约 30-60 秒/张
6. **下载生成图片**：点击下载按钮保存图片

## 技术架构

- **前端**：React + TailwindCSS + Vite
- **后端**：FastAPI + Python
- **图片生成**：Stable Diffusion 1.5 (diffusers)
- **图片分析**：Ollama (qwen2.5vl:7b) 或默认分析

## VRAM 管理

由于 8GB 显存限制，系统采用顺序执行策略：

1. 先用 Ollama 分析产品图（~5-6GB VRAM）
2. 卸载 Ollama 模型释放显存
3. 加载 Stable Diffusion 生成图片（~4GB VRAM）
4. 生成完毕后释放 SD 管道

## Ollama 配置（可选）

如需使用 Ollama 视觉分析功能：

```bash
# 安装 Ollama
# 下载地址：https://ollama.com

# 拉取视觉模型
ollama pull qwen2.5vl:7b
```

**注意**：某些 GPU 可能存在 CUDA 兼容性问题，系统会自动降级到默认分析模式。

## API 端点

| 方法 | 路径 | 功能 |
|------|------|------|
| POST | `/api/upload` | 上传产品图（最多6张） |
| DELETE | `/api/upload/{id}` | 删除上传图片 |
| POST | `/api/analyze` | Ollama 视觉分析 |
| POST | `/api/generate` | SD 图片生成 |
| GET | `/api/images/{id}` | 获取生成图片 |
| POST | `/api/workflow/start` | 启动完整工作流 |

## 常见问题

### Q: 生成图片很慢？

A: GTX 1080 生成一张图片约需 30-60 秒，这是正常现象。

### Q: Ollama 分析失败？

A: 检查 Ollama 是否正常运行：`curl http://localhost:11434/`

如果 Ollama 有 CUDA 问题，系统会使用默认分析模式。

### Q: 显存不足？

A: 确保没有其他程序占用显存。可以使用 `nvidia-smi` 查看显存使用情况。

## 目录结构

```
test61/
├── backend/              # 后端代码
│   ├── main.py           # FastAPI 入口
│   ├── config.py         # 配置
│   ├── routers/          # API 路由
│   ├── services/         # 业务逻辑
│   └── models/           # 数据模型
├── frontend/             # 前端代码
│   └── src/
│       ├── components/   # React 组件
│       ├── hooks/        # 自定义 Hook
│       └── api/          # API 客户端
└── README.md             # 本文件
```

## 许可证

Stable Diffusion 1.5 基于 CreativeML OpenRAIL-M 许可证，可免费商用。

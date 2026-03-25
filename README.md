# 长三角重型柴油车智慧监管与绿色转型决策平台

> Yangtze River Delta Heavy-Duty Diesel Vehicle Smart Supervision & Green Transformation Decision Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg)](https://fastapi.tiangolo.com/)
[![Vite](https://img.shields.io/badge/Vite-7-646cff.svg)](https://vitejs.dev/)

面向长三角区域移动源排放监管的全栈数据可视化平台，集成数字交通、碳污表征、环境评估、智慧场景、线索推送、智能办公六大业务模块，支持 AI 智能分析助手。

A full-stack data visualization platform for mobile source emission supervision in the Yangtze River Delta region, integrating six major business modules with an AI-powered analysis assistant.

![Platform Preview](docs/preview.png)

## ✨ 功能特性

- **六大业务模块**：数字交通 / 碳污表征 / 环境评估 / 智慧场景 / 线索推送 / 智能办公
- **七类交通源**：机动车 / 非道路移动机械 / 船舶 / 飞机 / 铁路机车 / 油品 / 补能设施
- **AI 监管助手**：9 个专业场景 prompt，支持流式对话（对接硅基流动 API）
- **RBAC 权限系统**：5 个角色（超管/研究员/执法/区域管理/只读），JWT 鉴权
- **8 套主题配色**：一键切换，CSS 变量驱动
- **37 个后端 API**：FastAPI + SQLAlchemy，前端自动降级到本地模拟数据

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 19 + React Router |
| 构建工具 | Vite 7 |
| 样式方案 | Tailwind CSS 4 |
| 图表库 | ECharts 5 + Chart.js 4 |
| 后端框架 | Python FastAPI |
| 数据库 | SQLAlchemy + aiosqlite |
| AI 对接 | 硅基流动 API（兼容 OpenAI 格式） |

## 🚀 快速开始

### 前端
```bash
cd yangtze-delta-platform
npm install
npm run dev
# 浏览器打开 http://localhost:5173
```

### 后端（可选，前端可独立运行）
```bash
cd backend
pip install fastapi uvicorn sqlalchemy aiosqlite databases pydantic python-dotenv httpx
uvicorn main:app --reload --port 8000
# Swagger 文档：http://localhost:8000/docs
```

### AI 助手（可选）

在 `backend/.env` 或环境变量中配置硅基流动 API Key：
```bash
export SILICONFLOW_API_KEY=sk-your-key-here
```

## 📁 项目结构
```
yangtze-delta-platform/
├── src/
│   ├── api/client.js              # 37个API调用函数
│   ├── components/
│   │   ├── charts/                # ECharts图表组件库
│   │   └── common/                # 公共组件（Header/Sidebar/AI助手等）
│   ├── data/                      # 模拟数据 + 菜单配置
│   ├── hooks/                     # useTheme/useAuth/useAIChat
│   ├── layouts/MainLayout.jsx     # 主布局
│   ├── pages/                     # 6个业务模块页面
│   ├── utils/                     # 数据差异化工具
│   └── styles/globals.css         # 8套主题 + 全局样式
├── backend/
│   ├── app/
│   │   ├── api/                   # 7个路由模块
│   │   ├── services/              # 业务逻辑层
│   │   └── models/                # 数据模型
│   └── main.py                    # FastAPI入口
├── index.html
├── vite.config.js
└── package.json
```

## 🔐 演示账号

| 用户名 | 密码 | 角色 | 可访问模块 |
|--------|------|------|-----------|
| admin | admin123 | 超级管理员 | 全部 |
| zhangwei | zhang123 | 研究员 | 数字交通/碳污表征/环境评估/智慧场景/智能办公 |
| liming | li123 | 执法人员 | 线索推送/智能办公 |
| chenjing | chen123 | 只读访客 | 数字交通/碳污表征/环境评估 |

## 📄 License

[MIT](LICENSE)

## 🙏 致谢

- [硅基流动](https://siliconflow.cn/) AI API 服务
- [ECharts](https://echarts.apache.org/) 数据可视化
- [Tailwind CSS](https://tailwindcss.com/) 样式框架

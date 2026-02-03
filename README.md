# 🚗 福建高速车辆追踪系统 Demo

基于 AI 视觉识别的车辆特征分析系统，用于高速公路套牌车稽查。通过识别车辆"指纹"特征（车内挂件、划痕、贴纸等），实现精准的车辆追踪和套牌识别。

## ✨ 核心功能

- **🔍 AI 车辆特征识别**：使用 Google Gemini 视觉模型分析车辆图片
- **🎯 车辆指纹提取**：识别车内挂件、划痕、贴纸、改装件等唯一性特征
- **📊 追踪记录模拟**：生成高速门架通行记录和行驶轨迹
- **📱 多视图展示**：支持卡片视图和表格视图切换
- **⚡ 批量处理**：支持同时上传多张车辆图片进行分析

## 🎨 识别特征类型

### 1. 车内私有特征（强特征）
- 挂件：平安符、佛珠、玩偶等
- 仪表台物品：纸巾盒、香水、摆件
- 座椅套/坐垫：颜色、纹理
- 遮阳板状态
- 年检/保险标位置

### 2. 车身瑕疵与改动
- 划痕位置和形状
- 凹陷
- 个性贴纸（新手标、车友会标等）
- 改装件（轮毂、尾翼、包围）
- 污渍分布

### 3. 驾驶员特征（辅助）
- 面部特征（眼镜、口罩、胡须）
- 衣着颜色和类型
- 动作（打电话、抽烟）

### 4. 车辆硬件特征
- 天窗类型（全景/小天窗/无）
- 格栅样式
- 轮毂样式
- 车灯配置（卤素/LED）
- 雷达/摄像头布局

## 🛠️ 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 6
- **AI 服务**：Google Gemini (通过 OpenRouter API)
- **UI 样式**：Tailwind CSS + 自定义玻璃态效果
- **图标库**：lucide-react

## 📦 安装

### 前置要求
- Node.js >= 16
- npm 或 yarn

### 安装依赖
```bash
npm install
```

## ⚙️ 配置

在项目根目录创建 `.env.local` 文件，配置 OpenRouter API Key：

```env
# OpenRouter API Key
GEMINI_API_KEY=your_openrouter_api_key_here
```

**获取 API Key**：
1. 访问 [OpenRouter](https://openrouter.ai/)
2. 注册账号并获取 API Key
3. 将 Key 填入 `.env.local` 文件

## 🚀 运行

### 开发模式
```bash
npm run dev
```

启动后访问：`http://localhost:3002`

### 生产构建
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📖 使用说明

1. **上传图片**：点击上传按钮，选择一张或多张车辆照片
2. **AI 分析**：系统自动调用 Gemini 识别车辆特征
3. **查看结果**：
   - 切换卡片/表格视图查看车辆特征
   - 查看追踪时间线了解车辆行驶轨迹
   - 查看特征指纹详情（挂件、划痕等）

## 🔧 常见问题

### Q: API 调用失败怎么办？
**A**: 检查以下几点：
- `.env.local` 文件中的 API Key 是否正确
- OpenRouter 账户余额是否充足
- 网络连接是否正常

### Q: 图片识别不准确？
**A**: 建议：
- 使用清晰的车辆照片（分辨率 > 1024px）
- 确保车辆主体在画面中央
- 避免过度曝光或阴影遮挡

### Q: 如何切换到豆包模型？
**A**: 修改 `services/geminiService.ts` 文件：
```typescript
// 第 177 行和第 310 行
// 将 "google/gemini-3-flash-preview" 改为：
"bytedance/doubao-vision-pro"
```

## 📁 项目结构

```
vehicle-tracking-demo/
├── components/          # React 组件
│   ├── Header.tsx      # 页面头部
│   ├── VehicleCard.tsx # 车辆卡片视图
│   ├── VehicleTable.tsx # 车辆表格视图
│   └── TrackingTimeline.tsx # 追踪时间线
├── services/           # 业务逻辑
│   ├── geminiService.ts # AI 识别服务
│   └── trackingUtils.ts # 追踪记录工具
├── types.ts            # TypeScript 类型定义
├── App.tsx             # 主应用组件
├── index.tsx           # 应用入口
├── vite.config.ts      # Vite 配置
└── package.json        # 项目依赖
```

## 📝 版本历史

查看 [VERSION](./VERSION) 文件了解版本信息。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请通过 GitHub Issues 联系。

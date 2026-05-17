# TimeFlow Desktop

> 一款桌面端时间规划与管理工具，基于 Tauri 2.0 + React + Rust 构建。

---

## 功能概览

- **任务管理**：创建/编辑/删除任务，支持名称、描述、16 色配色、时长、起止时间
- **动态/固定任务**：动态任务自动顺延不重叠，固定任务时间锁定
- **时间轴视图**：左侧时间刻度 + 右侧任务卡片列表，当前时间高亮
- **冲突检测**：固定任务与动态任务时间段冲突时自动拦截并提示
- **课程模式**：按每周/单周/双周批量生成重复任务，支持学期周数范围
- **个性化设置**：深色模式、纯色/渐变/图片背景、遮罩层、时间轴起始点
- **周数显示**：基于学期起始日自动计算当前教学周
- **实时时钟**：顶部实时时间显示（可开关）
- **系统托盘**：关闭窗口最小化到托盘，左键显示窗口，右键菜单退出
- **自定义标题栏**：毛玻璃效果，自定义最小化/最大化/关闭按钮

---

## 技术栈

| 层 | 技术 |
|------|------|
| 桌面壳 | Tauri 2.0 |
| 前端 | React 19 + TypeScript + Vite 6 |
| 样式 | Tailwind CSS 4 + CSS 变量 |
| 状态管理 | Zustand |
| 后端 | Rust（rusqlite + r2d2 连接池） |
| 数据库 | SQLite |
| 路由 | React Router 7 |
| 日期 | date-fns（zh-CN 本地化） |
| 图标 | lucide-react |

---

## 开发

### 前置依赖

- Node.js >= 20.x
- Rust（Windows 推荐 MSVC 工具链）
- npm >= 10.x

### 启动

```bash
# 安装前端依赖
npm install

# 切换到 MSVC 工具链（Windows）
rustup default stable-x86_64-pc-windows-msvc

# 启动开发模式
npx tauri dev
```

### 构建安装包

```bash
npx tauri build
```

产物位于 `src-tauri/target/release/bundle/`：

| 格式 | 路径 |
|------|------|
| NSIS 安装包 | `nsis/TimeFlow_0.1.0_x64-setup.exe` |
| MSI 安装包 | `msi/TimeFlow_0.1.0_x64_en-US.msi` |
| 绿色版 exe | `../timeflow-desktop.exe` |

---

## 项目结构

```
src/                           # React 前端
├── components/
│   ├── layout/                # 标题栏、背景层
│   ├── timeline/              # 时间轴
│   └── task/                  # 任务卡片、颜色选择器、课程面板
├── pages/                     # 主页 / 编辑 / 详情 / 设置
├── stores/                    # Zustand 状态
└── lib/                       # 类型定义、工具函数

src-tauri/                     # Rust 后端
├── src/
│   ├── lib.rs                 # 入口，Tauri 配置、托盘
│   ├── db/                    # SQLite 连接 & 建表
│   ├── models/                # Task、UserSettings
│   ├── commands/              # CRUD、排程、设置读写
│   └── scheduling/            # 自动顺延 & 冲突检测
└── tauri.conf.json            # 窗口、打包配置
```

---

## 数据库

SQLite 文件位于 `%APPDATA%/com.timeflow.desktop/timeflow.db`。

包含两张表：
- `task_table` — 任务数据
- `settings` — 键值对设置

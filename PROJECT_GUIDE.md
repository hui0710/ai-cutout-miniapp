# AI智能抠图 - 微信小程序

## 项目简介

基于百度AI人像分割接口的微信小程序，用户上传照片后一键去除背景，支持更换背景色、保存到相册，通过每日免费次数+激励视频广告实现冷启动变现。

## 技术栈

- 框架：uni-app (Vue 3 + TypeScript)
- UI：@climblee/uv-ui
- 状态管理：Pinia
- 构建工具：Vite + @dcloudio/vite-plugin-uni
- CSS预处理：Sass
- AI接口：百度AI开放平台 - 人像分割 (body_seg)

## 目录结构

```
src/
├── App.vue                 # 应用入口
├── main.ts                 # 入口文件
├── manifest.json           # uni-app 应用配置（AppID、权限等）
├── pages.json              # 页面路由与 tabBar 配置
├── uni.scss                # 全局样式变量
├── env.d.ts                # 类型声明
├── components/             # 公共组件
│   ├── AdReward.vue        # 激励视频广告组件
│   ├── BgSelector.vue      # 背景色选择器
│   └── ImagePicker.vue     # 图片选择器
├── composables/            # 组合式函数
│   ├── useAd.ts            # 广告逻辑（创建/展示/回调）
│   ├── useCutout.ts        # 抠图核心流程（选图→AI调用→存结果）
│   └── useQuota.ts         # 次数管理（消耗/广告奖励/分享奖励）
├── services/
│   └── api.ts              # 百度AI接口封装（token获取 + 人像分割）
├── stores/
│   └── app.ts              # Pinia全局状态（配额/历史/当前结果）
├── utils/
│   ├── image.ts            # 图片处理工具（选图/Base64转换/临时文件）
│   └── storage.ts          # 本地存储封装（配额/历史/AccessToken）
├── pages/
│   ├── index/              # 首页（上传图片入口）
│   ├── result/             # 抠图结果页（换背景/保存）
│   ├── history/            # 历史记录页
│   └── mine/               # 个人中心页
└── static/                 # 静态资源（tabBar图标等）
```

## 页面/路由说明

| 页面路径 | 导航栏标题 | TabBar | 功能说明 |
|---------|-----------|--------|---------|
| pages/index/index | AI智能抠图 | 首页 | 上传照片入口，展示剩余次数，触发抠图流程 |
| pages/result/result | 抠图结果 | - | 展示抠图结果，选择背景色，保存到相册 |
| pages/history/history | 历史记录 | 记录 | 查看历史抠图记录，可重新编辑或删除 |
| pages/mine/mine | 我的 | 我的 | 个人中心，关于/设置等 |

- TabBar 配置3个标签：首页、记录、我的
- 主题色：`#4F46E5`（靛蓝色）
- 结果页通过 `uni.navigateTo` 跳转（非TabBar页）

## 核心模块说明

### composables/

| 模块 | 职责 |
|------|------|
| `useCutout` | 抠图完整流程：选图→检查配额→转Base64→调用AI→消耗配额→存储结果→跳转结果页 |
| `useQuota` | 次数管理：查看剩余/已用次数、消耗、广告奖励+1、分享奖励+1 |
| `useAd` | 广告逻辑：创建激励视频广告实例、展示广告、onClose/onError回调处理 |

### services/

| 模块 | 职责 |
|------|------|
| `api` | 百度AI接口：获取access_token（带缓存）、调用body_seg人像分割接口 |

### stores/

| 模块 | 职责 |
|------|------|
| `app` | 全局状态：当日配额、历史记录列表、当前处理图/结果/背景色，提供配额初始化/消耗/奖励方法 |

## 本地开发

```bash
# 安装依赖
npm install

# H5开发模式
npm run dev:h5

# 微信小程序开发模式
npm run dev:mp-weixin
# 然后用微信开发者工具打开 dist/dev/mp-weixin 目录
```

## 构建部署

```bash
# 构建H5版本
npm run build:h5
# 输出目录：dist/build/h5

# 构建微信小程序版本
npm run build:mp-weixin
# 输出目录：dist/build/mp-weixin
# 通过微信开发者工具上传代码 → 提交审核
```

## 配置项

| 配置项 | 位置 | 说明 |
|-------|------|------|
| 百度AI API_KEY | `src/services/api.ts` → `BAIDU_CONFIG.API_KEY` | 百度AI开放平台的API Key |
| 百度AI SECRET_KEY | `src/services/api.ts` → `BAIDU_CONFIG.SECRET_KEY` | 百度AI开放平台的Secret Key |
| 微信小程序 AppID | `src/manifest.json` → `mp-weixin.appid` | 微信小程序的AppID |
| 广告位 ID | `src/composables/useAd.ts` → `AD_UNIT_ID` | 微信流量主广告单元ID |
| 每日免费次数 | `src/utils/storage.ts` → `DAILY_FREE_LIMIT` | 每日免费抠图次数上限 |

## 开发指引

- **修改抠图流程**：编辑 `src/composables/useCutout.ts`，核心步骤在 `processCutout()` 函数中
- **修改配额策略**：编辑 `src/composables/useQuota.ts` 和 `src/utils/storage.ts` 中的 `DAILY_FREE_LIMIT`
- **更换AI接口**：替换 `src/services/api.ts` 中的接口调用，保持 `segmentBody()` 函数签名不变
- **新增页面**：1) 在 `src/pages/` 下创建目录和vue文件；2) 在 `src/pages.json` 的 `pages` 数组中注册
- **修改TabBar**：编辑 `src/pages.json` 的 `tabBar.list` 数组
- **样式规范**：全局变量在 `src/uni.scss` 中定义，主题色为 `#4F46E5`
- **广告组件**：`src/components/AdReward.vue` 封装了看广告领奖励的交互，可直接在页面中复用

## 变现模式

- **当前策略**：每日免费次数制（默认值见 `DAILY_FREE_LIMIT`），用完后需看激励视频广告获取额外次数
- **分享奖励**：分享给好友可获得+1次抠图机会
- **未来扩展**：会员制解锁无限次数、高级背景模板付费

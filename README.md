# Zzz — A Sleepy Adventure

一部用代码逐帧生成的睡眠科学主题短篇动画（p5.js + p5.brush）。全片 **182 秒 / 24 fps / 1920×1080**，按睡眠周期分为 8 个场景：清醒 → 入睡 → 浅睡(N1–N2) → 深睡(N3) → REM 活跃梦境 → REM 记忆巩固 → 睡眠周期循环 → 清晨醒来。

> 成片视频见仓库 **Releases**：`zzz_full.mp4`（附 `subtitles.txt`）。

## 场景时间线

| # | 场景 | 阶段 | 时间 (s) |
|---|------|------|----------|
| 0 | title | 睡前 · 清醒 (WAKE) | 0–16 |
| 1 | transition1 | 入睡 · 昏昏欲睡 (N1) | 16–32 |
| 2 | dream1 | NREM · 浅睡 (N1–N2) | 32–48 |
| 3 | dream2 | NREM · 深睡 (N3) | 48–72 |
| 4 | dream3 | 快速眼动 · 梦活跃期 (REM) | 72–98 |
| 5 | dream4 | REM · 记忆巩固 | 98–112 |
| 6 | dream5 | 睡眠周期 · 循环 | 112–131 |
| 7 | wakeup | 清晨 · 醒来 (WAKE) | 131–182 |

## 目录结构

```
zzz-adventure/
├── public/            # 静态页面与运行资源
│   ├── index.html     # 入口页面
│   ├── timeline.json  # 场景时间线 / 帧率 / 时长
│   ├── features.json  # 画面特征参数
│   ├── subs.json      # 字幕
│   ├── vo.json        # 旁白配置
│   ├── fonts/         # 离线字体（Caveat / 霞鹜文楷）
│   ├── gallery/        # 场景参考图
│   └── vendor/        # p5.min.js、p5.brush.js（离线副本）
├── src/               # 画面源码
│   ├── kit.js         # 绘图 / 状态工具库
│   ├── rigZzz.js      # 角色绑定
│   ├── hud.js         # HUD（睡眠阶段、脑波等）
│   ├── main.js        # 入口、相机、场景调度
│   └── scenes/        # 各场景绘制模块
├── tools/             # 离线渲染 / 时间线 / 抽帧工具（Node.js）
├── audio/             # 声音管线（Python DSP + TTS 配音片段）
│   ├── dsp.py / build_music.py / build_sfx.py / build_mix.py
│   ├── clips/         # 旁白配音片段 vo_00 … vo_62.wav
│   └── *.json         # 配音测量 / 时间轴 / 混音摆放配置
├── package.json
└── package-lock.json
```

## 本地预览

页面通过 `/src/...` 绝对路径加载脚本，需要一个能同时解析 `public/` 与 `src/` 的静态服务器。任选其一：

```bash
# 依赖（p5、p5.brush、puppeteer-core）
npm install

# 方式一：任意静态服务器，站点根指向本目录（zzz-adventure/），访问 /public/index.html
npx serve .

# 方式二：使用内置渲染器自带的临时服务器（见 tools/render.mjs）
```

## 离线渲染管线

```bash
# 1. 生成时间线 / 特征参数
npm run timeline

# 2. 逐帧截图为 PNG（需要本机 Chrome，可用 CHROME_PATH 指定）
#    node tools/render.mjs [--from 0] [--to N] [--workers 4] [--dir frames]
node tools/render.mjs --workers 4 --dir frames

# 3. 帧序列 + 混音编码为 H.264 MP4（需 ffmpeg）
#    CRF=18 tools/encode.sh <frames_dir> <out.mp4> [audio.wav]
CRF=18 tools/encode.sh frames out/zzz_full.mp4 audio/mix.wav
```

音频侧：`audio/` 下的 Python 脚本负责 DSP、配乐、音效与混音；`clips/` 为原始旁白片段。TTS 模型与中间混音体积较大，未纳入版本库（见 `.gitignore`），可由脚本与片段重新生成。

## 许可证

源码 MIT License；字体与第三方库遵循各自许可证（见 `public/fonts/`）。

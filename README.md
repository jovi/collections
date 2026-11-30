# Collections

[打开 Gallery](https://jovi.github.io/collections/) · 图片、3D 模型与 Three.js 交互作品。

## 添加作品

复制 `public/works/` 下对应类型的示例文件夹，改成全小写、以连字符分隔的目录名。目录名会成为作品链接的一部分。保留并修改 `project.json`，然后放入封面和作品文件。资源路径相对于该作品目录，支持子目录。

所有作品填写 `title`、`type`、`date`（YYYY-MM-DD）、`description`、`cover` 和 `coverAlt`。建议准备 4:3 封面。

| 作品类型 | `type` | 额外字段 |
| --- | --- | --- |
| 图片 | `image` | `images` 为图片列表，每项填写 `file` 和 `alt` |
| 3D 模型 | `model` | `model` 指向自包含的 `.glb` 文件 |
| Three.js 项目 | `demo` | `demo` 指向构建产物入口，例如 `demo/index.html` |

Three.js 项目需要先构建。将完整的静态构建产物连同 `index.html` 放进作品目录下的 `demo/`。如果使用 Vite，可将该演示的 `base` 设为 `'./'`，确保脚本、贴图、模型等能在 GitHub Pages 的子路径加载。请保留构建产物的目录结构，避免在代码中使用以 `/` 开头的资源路径。仓库自带的 Wave Field 示例源码在 `demos/wave-field/`，会随主站一起构建。

将更改提交到 `main` 后，GitHub Actions 会检查作品配置和引用文件，生成作品详情页，并发布到 GitHub Pages。站点发布产物总大小上限为 1 GB。

## 本地开发

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

修改作品清单或新增作品后重启开发服务器。运行 `npm run build` 执行类型检查并构建静态站点，运行 `npm run preview` 预览构建产物。

## 示例

Dune Studies 使用内置 ImageGen 生成了一张黄昏沙丘摄影风格的图像。组图中的第二张是同一图像的局部裁切。Twist Form 与 Wave Field 是为本站制作的示例。

## 修仙游戏与 AI 美术合集

已收录四个 Three.js 可运行关卡，以及 Godot 场景、Blender 源文件、AI 概念图、图生 3D 工作流和截图。

| 关卡 | 运行网页 Demo | 源码与 Godot 场景 |
| --- | --- | --- |
| 青岚试剑 | [运行](https://jovi.github.io/collections/works/qinglan-trial/demo/index.html) | [项目目录](demos/game-arena) |
| 云桃剑门 | [运行](https://jovi.github.io/collections/works/jade-sword-gate/demo/index.html) | [jade.tscn](demos/game-arena/godot-demo/jade.tscn) |
| 浮翠灵屿 | [运行](https://jovi.github.io/collections/works/emerald-islet/demo/index.html) | [island.tscn](demos/game-arena/godot-demo/island.tscn) |
| 莲庭听瀑 | [运行](https://jovi.github.io/collections/works/lotus-court/demo/index.html) | [lotus.tscn](demos/game-arena/godot-demo/lotus.tscn) |

完整的编辑、运行和建模说明见 [game-arena README](demos/game-arena/README.md)。[art](demos/game-arena/art) 内含 Blender 模型、生成脚本、概念图、灯笼 GLB 和 ComfyUI 工作流，[screenshots](demos/game-arena/screenshots) 保存实机截图与迭代画面。

网页作品采用相对资源路径，可在 GitHub Pages 子目录运行。重新构建网页演示时，在 demos/game-arena 下运行 npm --prefix three-demo ci 与 npm --prefix three-demo run build -- --base=./。将输出同步到 public/works/qinglan-trial/demo/，其余三个作品的 demo/index.html 引用这一目录下的共用资源。

Godot 可从官方下载页安装，在 demos/game-arena 下使用 godot --path godot-demo 启动，添加 res://jade.tscn、res://island.tscn 或 res://lotus.tscn 可选择其他关卡。

# 青岚试剑

两个独立的 3D 修仙 Demo 使用同一关卡和键位。低多边形山谷、松树、聚灵坛、持剑角色和技能特效均由各自的引擎生成。

## Three.js 网页版

已在工作区安装 Three.js 0.187.0 和 Vite 8.0.10。使用本机 Node.js 26.2.0。依赖与锁文件来自 [npm 官方注册表](https://registry.npmjs.org/three)，安装方式见 [Three.js 安装手册](https://threejs.org/manual/#en/installation)。

在工作区根目录运行：

```sh
npm --prefix three-demo run dev
```

在浏览器打开终端输出的本地地址。重新安装依赖可运行 `npm --prefix three-demo ci --registry=https://registry.npmjs.org`。运行 `npm --prefix three-demo run build` 生成 `three-demo/dist/`。

## Godot 原生版

Godot 4.6.1 官方 macOS Universal 编辑器位于 `.tools/Godot.app`。安装包来自 [Godot 官方发布页](https://github.com/godotengine/godot-builds/releases/tag/4.6.1-stable)。项目使用 GDScript 和 Compatibility 渲染器。

在工作区根目录运行游戏：

```sh
.tools/Godot.app/Contents/MacOS/Godot --path godot-demo
```

编辑场景和脚本时，运行 `.tools/Godot.app/Contents/MacOS/Godot --editor --path godot-demo`，进入编辑器后按 F6 运行当前场景，或按 F5 运行项目。

## 玩法

| 按键 | 操作 |
| --- | --- |
| W / A / S / D | 沿地形移动 |
| E | 采集身边的灵晶，或向聚灵坛交付 |
| J | 挥剑，近身命中金色剑桩 |
| Q | 释放御剑，自动锁定合适距离内的蓝色剑阵 |
| R | 重开试炼 |

收集三枚灵晶，用对应招式各命中金色剑桩和蓝色剑阵两次，再到山径尽头按 E 归坛。御剑有 1.1 秒冷却。离剑阵太近或太远时，界面会提示调整距离。

## 云桃剑门

新增的卡通 3D 关卡采用大头比例、圆润的角色和树冠、桃园配色与朱柱剑门。两版沿用上面的键位。采集位置和试剑目标重新布置。

- Three.js 版运行 `npm --prefix three-demo run dev`，在终端显示的本地地址后加上 `/jade.html`。生产构建会同时生成两个入口。
- Godot 版在工作区根目录运行 `.tools/Godot.app/Contents/MacOS/Godot --path godot-demo res://jade.tscn`。也可在编辑器打开 `jade.tscn` 后按 F6。

## 浮翠灵屿

微缩岛屿关卡将俯视正交镜头、画面边缘虚化、分层草坡和浅水沙岸结合起来。玩法沿用上面的键位，收集岛上三枚灵晶，击破剑桩与剑阵，再到红瓦小祠归还灵晶。

- Three.js 版运行 `npm --prefix three-demo run dev`，在终端显示的本地地址后加上 `/island.html`。
- Godot 版在工作区根目录运行 `.tools/Godot.app/Contents/MacOS/Godot --path godot-demo res://island.tscn`。
- 实机截图位于 `screenshots/island-three.jpg` 和 `screenshots/island-godot.png`。

### 浮翠灵屿美术升级

环境和主角在 Blender 中制作，并以同一套 GLB 导入两个引擎。红瓦祠、岸线、石灯和铺路石可在 `art/miniature-island.blend` 中编辑。主角用分件枢轴驱动走路和挥剑，便于在两个引擎中共用同一模型。

- `art/miniature-concept.png` 是用内置 ImageGen 生成的美术参考。
- `art/build_island.py` 是可重建资产的 Blender 脚本。从工作区运行 `/Applications/Blender.app/Contents/MacOS/Blender -b --python art/build_island.py` 导出模型。
- 两个引擎的游戏画面保存于 `screenshots/island-three-refined.jpg` 和 `screenshots/island-godot-refined.png`。

## 莲庭听瀑

庭院和持剑弟子来自 `art/lotus-court.blend`。两个 Demo 共享庭院与角色 GLB，以及 `godot-demo/assets/lotus-layout.json` 中的可走区域和试炼点。过桥后收集三枚灵晶，用 J 近身击破剑桩，用 Q 击破荷塘中的剑阵，再进莲花殿按 E 归还灵晶。

- **Three.js 网页版**　在工作区运行 `npm --prefix three-demo run dev`，打开终端显示地址下的 `/lotus.html`。
- **Godot 原生版**　在工作区运行 `.tools/Godot.app/Contents/MacOS/Godot --path godot-demo res://lotus.tscn`，也可在编辑器打开 `lotus.tscn` 后按 F6。

编辑 Blender 源文件后，可用以下命令重新导出两份共用资产：

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b art/lotus-court.blend --python-exit-code 1 --python art/export_lotus_court.py
```

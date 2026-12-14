# dsh-pin-turn

在对话里「固定」某一轮，并在右侧轮次导航条上给出显眼标记。

## 功能

- **消息动作行**：每条助手消息底部那排图标（复制 / 👍👎 / 分支 / 用量）里多一枚图钉。点击固定，再点取消；固定态图标染成强调色。
- **轮次导航条**：被固定轮次对应的横条加宽、染色，右侧补一颗圆点。点击该条仍按原生行为跳转到那一轮。

## 边界（重要）

- **pin 状态存在浏览器 localStorage**（键 `dsh-pin-turn:v1`，按 sessionId 分组）。
  它**不写 session log**：日志是模型历史的真相源，pin 只是展示状态。
  代价：换机器、清站点数据、换浏览器 profile 会丢失；不影响模型上下文与缓存。
- **轮次导航条没有官方插件席位**。本插件在 React 之外观察 `nav button[data-index]`，
  按 `aria-label` 里的轮次号打 `data-dsh-pin` 属性上色。宿主改版改了导航条 DOM 结构时，
  高亮会静默失效（pin 按钮本身不受影响）。
- 切换会话时，若新会话没有任何助手消息，导航条可能短暂保留上一个会话的高亮。
- 助手消息要能反查到轮次才显示可用按钮；反查不到时按钮置灰并给出提示。

## 安装

```powershell
# profile 的 dependencies 加 "dsh-pin-turn": "file:E:/dsh-plugins/dsh-pin-turn"
# 并把 "dsh-pin-turn" 加进 dsh.profile.bundles
pnpm install --dir "C:\Users\<user>\.dsh\profiles\<profile>"
```

装完重启宿主（宿主插件集变更必须重启）。

## 卸载

`dependencies`、`dsh.profile.bundles` 两处删掉 + `pnpm install` + 重启。

## 开发

```powershell
pnpm install
node build.mjs        # 产出 lib/（已入库的构建产物）
```

改完源码要按 PLUGIN-RULES C2 同步 profile：删安装副本 → `pnpm install` → 重启。
# weapp-dev-mcp 自动化验收说明

## 1. 这套链路现在的正确结构

当前项目后续做页面级自动化验收，统一走这条链路：

`微信开发者工具 CLI auto -> auto-port WebSocket 会话 -> weapp-dev-mcp -> 页面读取 / 截图 / 元素操作`

已经实测通过的能力包括：

- 页面会话连接
- 当前页读取
- 页面截图
- 元素定位
- 基础交互

## 2. 为什么之前会失败

之前失败的核心原因是把微信开发者工具的 `10368` 当成了 `weapp-dev-mcp` 要连接的页面会话端口。

这里要区分两个端口：

- `10368`：微信开发者工具的 **HTTP 服务口**
- `9420`：通过 `cli auto --auto-port 9420` 拉起的 **WebSocket 页面会话口**

`weapp-dev-mcp` / `miniprogram-automator` 真正需要连接的是 `ws://127.0.0.1:9420`，不是 `10368`。

## 3. 当前项目固定约定

### 固定启动方式

统一使用：

```powershell
& 'G:\Software\微信web开发者工具\cli.bat' auto --project "D:\桌面2\毕设\学业自我概念工程文件\学业自我概念\unpackage\dist\dev\mp-weixin" --auto-port 9420 --trust-project --lang zh
```

### 固定端口

- `auto-port`：`9420`

### 固定 wsEndpoint

- `wsEndpoint`：`ws://127.0.0.1:9420`

### 固定项目路径

当前工作区实测路径：

- 项目根目录：`D:\桌面2\毕设\学业自我概念工程文件\学业自我概念`
- 小程序产物目录：`D:\桌面2\毕设\学业自我概念工程文件\学业自我概念\unpackage\dist\dev\mp-weixin`

项目内脚本会自动按仓库相对路径计算 `unpackage/dist/dev/mp-weixin`，正常情况下不需要手改项目路径。

## 4. 项目内现成脚本

首次使用前，请先在项目根目录执行：

```powershell
npm install
```

### 4.1 启动自动化会话

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-weapp-automation.ps1
```

作用：

- 调用微信开发者工具 `cli.bat`
- 用固定项目路径启动 `auto`
- 固定使用 `9420`
- 给后续 `weapp-dev-mcp` 提供可连接的 WebSocket 会话

### 4.2 最小连接校验

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-weapp-automation.ps1
```

作用：

- 检查 `9420` 是否已经监听
- 通过 `miniprogram-automator.connect({ wsEndpoint })` 真实连接当前页面会话
- 读取当前页面
- 返回最小 smoke-check 结果（是否连通、当前页、按钮数量）

### 4.3 推荐的 npm 快捷命令

```powershell
npm run weapp:auto:start
npm run weapp:auto:check
```

作用：

- 减少手动输入脚本路径
- 固定团队后续的启动与校验入口

## 5. 后续页面级自动验收的标准启动顺序

统一按这个顺序执行：

1. 先编译出微信小程序产物目录  
   需要确保 `unpackage/dist/dev/mp-weixin` 已存在

2. 启动微信开发者工具自动化会话  
   运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\start-weapp-automation.ps1
   ```

3. 执行最小连接校验  
   运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\check-weapp-automation.ps1
   ```

4. 校验通过后，再开始做 `weapp-dev-mcp` 页面级操作  
   推荐最小验收顺序：

   - `mp_ensureConnection`
   - `mp_currentPage`
   - `mp_screenshot`
   - `page_getElement / page_getElements`
   - `element_tap / element_input`

## 6. 后续在 Codex 中调用 weapp-dev-mcp 的固定连接参数

以后在 Codex 里调用 `weapp-dev-mcp`，统一使用：

```json
{
  "connection": {
    "wsEndpoint": "ws://127.0.0.1:9420",
    "projectPath": "D:\\桌面2\\毕设\\学业自我概念工程文件\\学业自我概念\\unpackage\\dist\\dev\\mp-weixin"
  }
}
```

## 7. 常见失联原因

下面这些最容易导致再次失联：

1. 只执行了 `open`，没有执行 `auto --auto-port 9420`
2. 仍然拿 `10368` 当 `wsEndpoint`
3. 微信开发者工具被关闭或重启，导致之前的 WebSocket 会话失效
4. `9420` 被别的进程占用，或者没真正启动成功
5. 微信开发者工具里关闭了：
   - `HTTP 调试`
   - `自动化测试`
6. 当前打开的不是本项目的 `mp-weixin` 产物目录
7. 重新编译后切换了项目窗口，但后续还在连旧的自动化会话

## 8. 出问题时的最小排查顺序

建议按这个顺序排查：

1. 先确认微信开发者工具设置里 `自动化测试` 仍然开启
2. 重新运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\start-weapp-automation.ps1
   ```

3. 再运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\check-weapp-automation.ps1
   ```

4. 如果 `check` 都失败，再继续排查 MCP 层；不要先怀疑页面业务代码

## 9. 关于截图校验的当前约定

项目内本地 smoke-check 脚本当前只负责：

- 连接确认
- 当前页读取

页面截图仍统一通过 `weapp-dev-mcp` 执行，例如：

- `mp_ensureConnection`
- `mp_screenshot`

原因是：

- `weapp-dev-mcp` 的截图能力已经实测可用
- 但本地 `miniprogram-automator.connect` 路径下的 `screenshot()` 在当前环境中会卡住，不适合拿来做稳定的本地一键校验入口

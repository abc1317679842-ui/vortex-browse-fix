# Vortex Browse Fix

[English](README.en.md)

> 仅适用于 **Vortex 2.12.0** 的独立小扩展：修复浏览模组页（Browse → Mods）偶尔显示「Mod browsing is coming soon」、或点 Browse 直接落到合集页（Collections）的问题。

**常见叫法**：浏览模组页没出来、模组浏览显示「即将推出」、Browse 点开只有合集、Vortex 2.12.0 的 Mods 标签不显示、Mod browsing is coming soon。

和汉化扩展没有关系，可按需单独安装：不装汉化也能用，装了汉化也不冲突。

## 谁需要装

**只有遇到下面这种情况的人才需要装，没遇到就不用装**：

- Vortex 是 2.12.0，打开 Browse 时 Mods 标签**有时能加载出来、有时显示「Mod browsing is coming soon」**，或者点 Browse 直接落到合集页（Collections）。
- 或者在这个版本里 Mods 列表**一直加载不出来**，只显示「即将推出」/ 只有合集页。
- 只要 Mods 标签是因为上面那个开关没送达而空掉的，这个扩展就在启动和点击 Mods 标签时补发一次，把列表救回来。
- 不在这两种情况里的（比如 Browse 正常显示、或者页面报的是网络/账号错误而不是「即将推出」），**不需要装**；它不是通用加速器，也不改网络。宿主快照里没有这个开关（或已禁用）时它不动作。

## 问题原因

Vortex 2.12.0 的主进程有时在界面注册监听之前就把功能开关（feature flags）推过来了，这次推送被丢掉；之后重试返回同一组开关，被去重逻辑判定「没有变化」不再重推。界面内存里的开关列表一直是空的，`useFlag("laz-vortex-browse-mods")` 得到 `undefined`，Browse 就默认落到 Collections，Mods 标签显示「Mod browsing is coming soon」。

## 它做什么

- 启动后检查 Mods 标签是否已经有内容（`#tablist-browse-sections-mods .nxm-tab-button-count`）。
- 没有的话，读取宿主当前的开关快照；在界面侧的 `flags:synchronize` 监听就绪后，把同一份快照原样重新派发一次。
- 快照为空时按延迟重试，最多检查 9 次（350ms 起，到 15s）；仍没恢复时点一下 Browse 页上方的 Mods 标签可以再触发（两次点击至少间隔 3 秒）。
- 宿主快照里没有相关开关（或该开关已禁用）时不动作；宿主结构对不上时直接保持不启用，不做任何事。
- 只做内存内补发。

## 兼容范围与后续

- **只适配 Vortex 2.12.0**：扩展启动时读取 `appVersion`，不是 2.12.0 就不启用（日志里会是 `inactive: requires 2.12.0`）。
- 官方后续如果修好了，直接停用或卸载即可。
- Vortex 出新版本后如果问题还在，我们会继续验证并更新适配。

## 安全说明

- 不联网、不下载、不写文件。
- 不改设置、缓存、模组、下载、游戏文件。
- 不碰其他扩展，不读用户数据。
- 只在内存里把宿主已有的开关快照重发给界面。
- 停用或移除扩展并重启 Vortex 后完全不再运行。

## 安装

1. 下载 [Releases](../../releases) 里的 `vortex-browse-fix-1.0.0.zip`。
2. 打开 Vortex → Extensions（扩展）页，把 ZIP 拖进去，或选「安装」选中它。
3. 重启 Vortex，无需任何配置。
4. 如果 Mods 标签还显示「coming soon」，点一下 Mods 标签重试。

## 卸载

在 Extensions 页移除 `Vortex Browse Fix · 模组浏览修复`，重启 Vortex。

## 验证记录

- 8 次真实启动：5 次补发后 Mods 列表正常，3 次启动时已正常填入，0 失败。
- 隔离环境：缺失开关时补发后恢复；Mods 计数 2,264、Collections 26、20 条结果与详情页正文渲染正常。
- 边界检查 9 项全过：空快照重试、开关关闭/禁用、版本不匹配不动作、已填充时不重复动作、点击恢复、页面卸载清理等。

## 源码

`index.js`、`info.json` 就是 ZIP 里的两个文件，`info.json` 的 `version` 为 `1.0.0`。

## 许可

[MIT](LICENSE)

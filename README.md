# TCL Android TV FlClash 去广告 & 反 PCDN 覆写脚本

[![Version](https://img.shields.io/badge/Version-v1.0.0-blue.svg)](./tcl-tv-adblock.js)
[![Core](https://img.shields.io/badge/Core-FlClash%20%7C%20Mihomo-blueviolet.svg)](#使用教程)
[![Device](https://img.shields.io/badge/Device-TCL%20%7C%20FFALCON%20Android%20TV-orange.svg)](#核心特性)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

专为 **TCL / 雷鸟（FFALCON）Android TV** 打造的 **FlClash / Mihomo 轻量级覆写脚本（JavaScript Override）**。  
在不改动原有订阅节点与 DNS 配置的前提下，彻底封杀 TCL 系统广告、无 SNI 裸 IP 轮换绕过（`HttpTCLDNS` / `GTS_SDK`）、欢网广告以及 **CIBN 酷喵 / 优酷 TV 的高端口 PCDN 偷跑上传流量**，同时极度节省电视内存。

---

## 核心特性

- **彻底封杀 TCL `UID=1000` 裸 IP 443 绕过**：针对 TCL 系统内置 `HttpTCLDNS` / `GTS_SDK` 通过无 SNI 腾讯云轮换裸 IP 绕过域名拦截的问题，直接在 `UID=1000` + `DST-PORT=443` 层精准封锁，并保留局域网（LAN）、回环地址、NTP（UDP 123）及 Android 连通性检测（`gstatic.com` / `google.com`）。
- **CIBN 酷喵 / 优酷 TV 反 PCDN + 100% 直连锁**：
  - 封杀 `com.cibn.tv` 除 `80 / 443 / 53` 以外的所有高端口 PCDN / P2P 偷跑上传（如 `4470 / 10700 / 11311 / 12411` 等）。
  - 精准拦截 PCDN 调度器、XCDN 网关、播放器遥测与静默升级域名。
  - 将 `com.cibn.tv` 其余全部视频流量硬锁定为 `DIRECT`，**确保 0 字节流经海外代理节点**。
- **电视低内存极简优化**：放弃 20 万条以上的重型黑名单，改用轻量级 [AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule)（约 980 条规则，仅 ~26 KB），避免低配智能电视因规则过大导致 FlClash 闪退或 OOM。
- **双模式进程与域名嗅探**：强制开启 `find-process-mode: always` 以及 HTTP/TLS/QUIC Sniffer（`parse-pure-ip: true`），在 `tun0` 与本地混合代理（`127.0.0.1:7890`）上均能准确命中 `UID`、`PROCESS-NAME` 和域名规则。
- **无侵入覆写**：保留你原有的机场订阅节点、策略组和 DNS 配置，仅在前置位置注入去广告与反 PCDN 规则，自动去重。

---

## 使用教程

### 脚本地址

**GitHub Raw（直链）：**

```text
https://raw.githubusercontent.com/mindisruption/tcl-flclash-adblock/main/tcl-tv-adblock.js
```

**国内加速镜像（jsDelivr）：**

```text
https://cdn.jsdelivr.net/gh/mindisruption/tcl-flclash-adblock@main/tcl-tv-adblock.js
```

### 在 FlClash（Android TV）中配置

1. 打开 **FlClash**，先导入并选中你自己的订阅配置（Profile）。
2. 进入 **脚本 / 覆写（Scripts / Override）** 页面：
   - **方式 A（推荐，直接导入本地文件）**：下载 [`tcl-tv-adblock.js`](./tcl-tv-adblock.js) 传到电视（可用 LocalSend），在 FlClash 中新增脚本并导入内容，将其关联到当前订阅。
   - **方式 B（手动粘贴）**：新建覆写脚本，将 [`tcl-tv-adblock.js`](./tcl-tv-adblock.js) 完整代码粘贴进去并保存启用。
3. 在 FlClash 设置中确保已开启 **TUN 模式**（用于捕获电视全局及 `UID=1000` 系统流量）。
4. 重启 FlClash 连接即可生效，可在 **连接 / 日志（Connections / Logs）** 中实时查看 `REJECT` 与 `com.cibn.tv -> DIRECT` 命中情况。

> **兼容性**：本脚本基于标准 Mihomo（Clash.Meta）JavaScript Override 语法编写，除 **FlClash** 外，同样适用于 **Clash Verge Rev**、**Clash Party / Mihomo Party** 等支持 JS 覆写的客户端。

---

## 规则模块说明

| 模块 | 拦截 / 路由内容 | 作用说明 |
| :--- | :--- | :--- |
| **1. TCL 系统 UID 锁定** | `UID=1000` 出站 `443` 端口（放行 LAN 与 `gstatic`/`google`） | 根治 TCL `HttpTCLDNS` / `GTS_SDK` 无 SNI 裸 IP 轮换 |
| **2. 裸 IP 兜底封锁** | 6 个已抓包确认的 TCL 腾讯云裸 IP（`no-resolve`） | 双重兜底拦截 |
| **3. CIBN 高端口封杀** | `com.cibn.tv` 非 `80/443/53` 端口全部 `REJECT` | 阻止酷喵 / 优酷 TV PCDN 偷跑上传带宽 |
| **4. CIBN/优酷调度域** | `pss.alicdn.com`、`-pcdn` / `-xcdn`、遥测与升级域 | 拦截 PCDN 调度、日志回传与强制更新 |
| **5. TCL / 雷鸟 / 欢网** | `leiniao.com`、`aisee.tv`、`tcl.com`、`ffalcon.com`、`huan.tv` 等 | 屏蔽开机广告、桌面推荐、云控下发与欢网广告 |
| **6. 优酷 / 阿里 / 友盟** | `ut.taobao.com`、`adash`、`amdc`、`umeng`、`youku` 广告域 | 清理优酷系广告、行为埋点与阿里 HTTPDNS |
| **7. 轻量开源规则集** | `AWAvenue-Ads-Rule-Clash.yaml`（每日自动更新） | 仅 ~26 KB，覆盖主流国内 OTT / App 广告 |
| **8. CIBN 直连锁** | `PROCESS-NAME,com.cibn.tv,DIRECT` | 保障国内 4K 播放速度，零消耗代理流量 |

---

## 注意事项

- **系统 OTA 更新与 TCL 官方商城**：由于本脚本屏蔽了 `tcl.com`、`leiniao.com`、`ffalcon.com` 及 `UID=1000` 的外网 443 连接，**TCL 系统在线升级、自带应用商店、官方语音云服务会被一并阻断**。如需升级系统，请临时关闭 FlClash 或禁用本覆写脚本。
- **仅针对电视环境优化**：脚本包含针对 `UID=1000` 及阿里 HTTPDNS（`amdc.m.taobao.com`）的激进电视端规则，**不建议直接照搬到主力手机或电脑上**（主力设备请使用普通去广告规则）。

---

## 更新日志（Changelog）

### v1.0.0 (2026-12-09) — 脚本内部修订 v10
- 正式整理开源发布
- 启用 `find-process-mode: always` 与 HTTP/TLS/QUIC Sniffer（`parse-pure-ip: true`）
- 新增 `UID=1000` 443 端口精准锁定与 6 个 TCL 裸 IP 兜底规则
- 接入轻量级 `AWAvenue-Ads-Rule-Clash.yaml`（~26 KB）替换重型黑名单
- 完整集成 CIBN / 优酷 TV PCDN 封杀与 100% `DIRECT` 直连锁

---

## 反馈与致谢

- 如发现新的 TCL / 雷鸟裸 IP、漏网电视广告或 PCDN 域名，欢迎通过 [Issues](../../issues) 提交反馈。
- 感谢开源项目 [TG-Twilight/AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule) 提供的轻量级广告过滤规则。

## License

本项目基于 [MIT License](./LICENSE) 开源。

# 校园网学术直连（proxy-rules）

在 Codex 中输入：

> 使用 $proxy-rules，识别这台电脑正在使用的代理软件，把高校、学术期刊和数据库设为校园网直连，保留 Google Scholar 代理。

技能从已安装软件、实际流量路径和活动配置识别写入位置。Windows 有内置只读探测脚本，macOS 和 Linux 按系统工具检查。默认直连范围包括 `.edu`、`.edu.cn`、Elsevier/ScienceDirect、Web of Science、IEEE Xplore 以及其他出版社和数据库。遇到独立期刊，可提供 DOI 或文章网址，让 Codex 核对落地页、机构认证和 PDF 下载所用的域名。

只想检查现状时，可以说“使用 $proxy-rules，检查这篇论文的下载走哪个出口”。直连沿用当前网络出口，论文下载权限取决于学校订阅和平台对机构身份的识别。

[技能说明](SKILL.md) · [默认域名](references/default-domains.yaml) · [Windows 只读探测脚本](scripts/detect-windows-proxy.ps1)

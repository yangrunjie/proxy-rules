# 代理规则

在 Codex 中输入：

> 使用 $proxy-rules，识别这台电脑正在使用的代理软件，把高校、学术期刊和数据库设为校园网直连，保留 Google Scholar 代理。

技能从已安装软件、实际流量路径和活动配置识别写入位置。Windows 有内置只读探测脚本，macOS 和 Linux 按系统工具检查。默认直连范围包括 `.edu`、`.edu.cn`、Elsevier/ScienceDirect、Web of Science、IEEE Xplore 以及其他出版社和数据库。遇到独立期刊，可提供 DOI 或文章网址，让 Codex 核对落地页、机构认证和 PDF 下载所用的域名。

只想检查现状时，可以说“使用 $proxy-rules，检查这篇论文的下载走哪个出口”。直连沿用当前网络出口，论文下载权限取决于学校订阅和平台对机构身份的识别。

## 换电脑或换订阅

换电脑时，在新电脑的 Codex 中说“从 https://github.com/yangrunjie/proxy-rules 安装代理规则技能”。安装后再说“使用 $proxy-rules，配置这台电脑的校园网学术直连”。

Clash Verge Rev 使用全局扩展脚本时，切换订阅后会按新订阅重新生成规则。要核对结果，可以说“使用 $proxy-rules，检查当前订阅的学术直连和 Google Scholar 出口”。若新订阅没有可用代理，学术直连仍会加载。

[Mihomo 全局脚本](assets/mihomo-academic.js) 随技能提供，部署时无需安装 Python 包。已有自定义全局脚本的合并方式及域名清单维护命令见[技能说明](SKILL.md)。

[默认域名](references/default-domains.yaml) · [Windows 只读探测脚本](scripts/detect-windows-proxy.ps1)

"""从技能域名清单更新可直接部署的 Mihomo 脚本。仅需 Python 3 标准库。"""

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = ROOT / "assets/mihomo-academic.js"
FIELDS = ("google_scholar_proxy", "direct_domains", "direct_hosts")


def read_domains(policy):
    # 只读取三个公开字段的逐行域名列表。遇到其他 YAML 写法时应报错，避免静默漏项。
    result = {}
    field = None
    for number, line in enumerate(policy.splitlines(), 1):
        line = line.split("#", 1)[0].rstrip()
        if not line:
            continue
        if not line[0].isspace():
            key = line.split(":", 1)[0]
            field = key if key in FIELDS else None
            if field:
                if line != field + ":" or field in result:
                    raise ValueError(f"第 {number} 行的字段 {field} 格式不正确或重复")
                result[field] = []
        elif field:
            item = re.fullmatch(r"  - ([A-Za-z0-9.-]+)", line)
            if not item:
                raise ValueError(f"第 {number} 行需要无引号的域名列表项")
            domain = item[1].lower().removesuffix(".")
            if not all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
                       for label in domain.split(".")):
                raise ValueError(f"第 {number} 行的域名无效")
            result[field].append(domain)
    if result.keys() != set(FIELDS):
        raise ValueError("通用清单缺少域名字段")
    return [list(dict.fromkeys(result[key])) for key in FIELDS]


def render(script, policy):
    scholar, suffixes, hosts = read_domains(policy)
    suffixes = [s for s in suffixes if not any(s.endswith("." + p) for p in suffixes)]
    hosts = [h for h in hosts if not any(h == s or h.endswith("." + s) for s in suffixes)]
    lines = []
    for key, values in (("scholarDomains", scholar), ("directDomains", suffixes),
                        ("directHosts", hosts)):
        array = json.dumps(values, indent=2).replace("\n", "\n  ")
        lines.append(f"  var {key} = {array};")
    start, end = "  // BEGIN proxy-rules domains\n", "  // END proxy-rules domains\n"
    if script.count(start) != 1 or script.count(end) != 1 or script.index(end) < script.index(start):
        raise ValueError("脚本缺少唯一的域名区段")
    return script.split(start)[0] + start + "\n".join(lines) + "\n\n" + end + script.split(end)[1]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="仅检查清单与脚本是否一致")
    args = parser.parse_args()
    original = ASSET.read_text(encoding="utf-8")
    updated = render(original, (ROOT / "references/default-domains.yaml").read_text(encoding="utf-8"))
    if original != updated:
        if args.check:
            raise SystemExit("域名清单已变化，请运行本脚本更新 Mihomo 脚本")
        ASSET.write_bytes(updated.encode("utf-8"))

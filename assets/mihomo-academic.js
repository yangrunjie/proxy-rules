function main(config, profileName) {
  return applyAcademicRouting(config);
}

function applyAcademicRouting(config) {
  // BEGIN proxy-rules domains
  var scholarDomains = [
    "scholar.google.com"
  ];
  var directDomains = [
    "webofscience.com",
    "webofknowledge.com",
    "clarivate.com",
    "isiknowledge.com",
    "newisiknowledge.com",
    "scopus.com",
    "scival.com",
    "reaxys.com",
    "clinicalkey.com",
    "embase.com",
    "engineeringvillage.com",
    "ebscohost.com",
    "proquest.com",
    "jstor.org",
    "gale.com",
    "galegroup.com",
    "cabdirect.org",
    "knovel.com",
    "ovid.com",
    "ncbi.nlm.nih.gov",
    "europepmc.org",
    "crossref.org",
    "doi.org",
    "semanticscholar.org",
    "researchgate.net",
    "arxiv.org",
    "biorxiv.org",
    "medrxiv.org",
    "cqvip.com",
    "ieee.org",
    "comsoc.org",
    "embs.org",
    "signalprocessingsociety.org",
    "ieee-uffc.org",
    "ieeemagnetics.org",
    "aip.org",
    "acm.org",
    "acs.org",
    "aps.org",
    "aiaa.org",
    "ascelibrary.org",
    "asme.org",
    "annualreviews.org",
    "springer.com",
    "springerlink.com",
    "springernature.com",
    "nature.com",
    "elsevier-ae.com",
    "elsevier.com",
    "editorialmanager.com",
    "elsevier.io",
    "els-cdn.com",
    "sciencedirect.com",
    "sciencedirectassets.com",
    "wiley.com",
    "tandfonline.com",
    "taylorandfrancis.com",
    "tandf.co.uk",
    "sagepub.com",
    "cambridge.org",
    "oup.com",
    "rsc.org",
    "iop.org",
    "scitation.org",
    "spiedigitallibrary.org",
    "optica.org",
    "osapublishing.org",
    "science.org",
    "sciencemag.org",
    "cell.com",
    "pnas.org",
    "bmj.com",
    "nejm.org",
    "plos.org",
    "frontiersin.org",
    "mdpi.com",
    "biomedcentral.com",
    "hindawi.com",
    "emerald.com",
    "degruyter.com",
    "degruyterbrill.com",
    "brill.com",
    "royalsocietypublishing.org",
    "siam.org",
    "karger.com",
    "liebertpub.com",
    "cnki.net",
    "cnki.com.cn",
    "wanfangdata.com",
    "wanfangdata.com.cn",
    "computer.org",
    "journals.lww.com",
    "jamanetwork.com",
    "thelancet.com",
    "cochranelibrary.com",
    "projecteuclid.org",
    "worldscientific.com",
    "content.iospress.com",
    "igi-global.com",
    "ams.org",
    "asm.org",
    "astm.org",
    "sae.org",
    "informs.org",
    "biologists.com",
    "bioone.org",
    "elifesciences.org",
    "peerj.com",
    "rupress.org",
    "aacrjournals.org",
    "thieme-connect.com",
    "iwaponline.com",
    "jmlr.org",
    "ebsco.com",
    "cas.org",
    "ingentaconnect.com",
    "bindt.org",
    "asnt.org",
    "ndt.net",
    "sciopen.com",
    "sciengine.com",
    "manuscriptcentral.com",
    "springeropen.com",
    "sprn.gr",
    "edu",
    "edu.cn"
  ];
  var directHosts = [
    "login.openathens.net",
    "www.jstage.jst.go.jp"
  ];

  // END proxy-rules domains

  // 建立仅含代理节点的 Scholar 选择组，避免嵌套策略组切换到直连。
  var groups = config["proxy-groups"] || [];
  var nodes = config.proxies || [];
  var providers = config["proxy-providers"] || {};
  var excludedTypes = "Direct|Reject|RejectDrop|Compatible|Pass|Dns|LoopBack|Relay";
  var excluded = excludedTypes.toLowerCase().split("|");
  var hasNodes = nodes.some(function (node) {
    return node && node.name && node.type && excluded.indexOf(node.type.toLowerCase()) === -1;
  });
  var rules = [];
  if (scholarDomains.length && (hasNodes || Object.keys(providers).length)) {
    var baseName = "Google Scholar · 代理";
    var name = baseName;
    var index = 1;
    while (true) {
      var existing = groups.find(function (group) { return group.name === name; });
      var collision = nodes.some(function (node) { return node.name === name; });
      if (!existing && !collision) {
        groups.push({
          name: name, type: "select", "include-all": true,
          "exclude-type": excludedTypes, "empty-fallback": "REJECT"
        });
        config["proxy-groups"] = groups;
        break;
      }
      if (!collision && existing.type === "select" && existing["include-all"] === true &&
          existing["exclude-type"] === excludedTypes && existing["empty-fallback"] === "REJECT" &&
          !existing.proxies && !existing.use && !existing.filter && !existing["exclude-filter"]) {
        break;
      }
      name = baseName + " " + (++index);
    }
    scholarDomains.forEach(function (domain) { rules.push("DOMAIN-SUFFIX," + domain + "," + name); });
  }

  // 高校和出版平台的直连与订阅中是否有代理节点无关。
  directDomains.forEach(function (domain) { rules.push("DOMAIN-SUFFIX," + domain + ",DIRECT"); });
  directHosts.forEach(function (host) { rules.push("DOMAIN," + host + ",DIRECT"); });

  // 仅合并完全相同的规则；保留订阅中其他规则的内容和相对顺序。
  var injected = new Set(rules);
  config.rules = rules.concat((config.rules || []).filter(function (rule) { return !injected.has(rule); }));
  return config;
}

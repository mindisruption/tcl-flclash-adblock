// FlClash / Mihomo Override Script for TCL Android TV
// Version: v1.0.0 (Rule Rev v10 - Lightweight TV Edition + UID=1000 TCL GTS Raw-IP 443 Lockdown)
// Author: mindisruption
// Homepage: https://github.com/mindisruption/tcl-flclash-adblock
//
// Features:
// - Replaces heavy 211K reject lists with AWAvenue-Ads-Rule (~980 rules, ~26 KB) for low-RAM TVs.
// - Enables find-process-mode: always so UID/PROCESS-NAME rules work on BOTH tun0 and 127.0.0.1:7890 proxy sockets.
// - Blocks TCL system UID=1000 raw-IP/HTTPS:443 bypasses (HttpTCLDNS/GTS_SDK rotating Tencent Cloud IPs)
//   while preserving system connectivity checks (gstatic/google), NTP (UDP 123), and LAN traffic.
// - Keeps CIBN/Youku PCDN blocker + CIBN 100% DIRECT lock + all subscription proxies/DNS intact.

function main(config) {
  if (!config) return config;

  config.rules = Array.isArray(config.rules) ? config.rules : [];
  config["rule-providers"] = config["rule-providers"] || {};

  // Ensure process/UID matching works on both TUN and local mixed proxy (127.0.0.1:7890)
  config["find-process-mode"] = "always";

  // Remove heavy cn_reject provider if present from older overrides
  if (config["rule-providers"]["cn_reject"]) {
    delete config["rule-providers"]["cn_reject"];
  }

  // Enable TLS/HTTP/QUIC sniffer so raw-IP / HTTPDNS connections with SNI still match domain rules
  config.sniffer = Object.assign(
    {
      enable: true,
      "parse-pure-ip": true,
      "override-destination": true,
      sniff: {
        HTTP: { ports: [80, "8080-8880"], "override-destination": true },
        TLS: { ports: [443, 8443] },
        QUIC: { ports: [443, 8443] }
      }
    },
    config.sniffer || {},
    { enable: true, "parse-pure-ip": true }
  );

  // Lightweight open-source CN/TV/Mobile ad & tracker rule-set (~980 domain rules, ~26 KB, auto-updated daily)
  config["rule-providers"]["awavenue_ads"] = {
    type: "http",
    behavior: "domain",
    format: "yaml",
    url: "https://cdn.jsdelivr.net/gh/TG-Twilight/AWAvenue-Ads-Rule@main/Filters/AWAvenue-Ads-Rule-Clash.yaml",
    path: "./ruleset/awavenue_ads.yaml",
    interval: 86400
  };

  const tvAdRules = [
    // 1. Kill TCL system UID=1000 outbound HTTPS:443 (blocks HttpTCLDNS/GTS_SDK no-SNI raw-IP rotation forever!)
    //    Preserves LAN, localhost, and Android connectivity checks (gstatic.com / google.com).
    "AND,((UID,1000),(DST-PORT,443),(NOT,((DOMAIN-SUFFIX,gstatic.com))),(NOT,((DOMAIN-SUFFIX,google.com))),(NOT,((IP-CIDR,192.168.0.0/16,no-resolve))),(NOT,((IP-CIDR,10.0.0.0/8,no-resolve))),(NOT,((IP-CIDR,172.16.0.0/12,no-resolve))),(NOT,((IP-CIDR,127.0.0.0/8,no-resolve)))),REJECT",

    // 2. Backstop IP blocks for caught TCL HttpTCLDNS/GTS_SDK raw-IP servers
    "IP-CIDR,42.192.34.159/32,REJECT,no-resolve",
    "IP-CIDR,43.145.15.232/32,REJECT,no-resolve",
    "IP-CIDR,43.145.30.29/32,REJECT,no-resolve",
    "IP-CIDR,150.158.225.120/32,REJECT,no-resolve",
    "IP-CIDR,101.34.197.139/32,REJECT,no-resolve",
    "IP-CIDR,175.24.142.94/32,REJECT,no-resolve",

    // 3. Kill ALL CIBN/Youku PCDN & P2P high ports (4470, 10700, 11311, 12411, etc.), keep CDN 80/443/53
    "AND,((PROCESS-NAME,com.cibn.tv),(NOT,((DST-PORT,80))),(NOT,((DST-PORT,443))),(NOT,((DST-PORT,53)))),REJECT",

    // 4. CIBN / Youku PCDN schedulers, XCDN gateways & player telemetry logs
    "DOMAIN,pss.alicdn.com,REJECT",
    "DOMAIN-KEYWORD,-pcdn.cp31.ott.cibntv.net,REJECT",
    "DOMAIN-KEYWORD,-xcdn.cp31.ott.cibntv.net,REJECT",
    "DOMAIN-SUFFIX,mus-nettech.cp31.ott.cibntv.net,REJECT",
    "DOMAIN-SUFFIX,player-tel-lg.cp31.ott.cibntv.net,REJECT",
    "DOMAIN-SUFFIX,appupgrade.cp12.ott.cibntv.net,REJECT",

    // 5. TCL / Leiniao / Aisee / Huan / TCLKing root domains
    "DOMAIN-SUFFIX,leiniao.com,REJECT",
    "DOMAIN-SUFFIX,aisee.tv,REJECT",
    "DOMAIN-SUFFIX,tcloudfamily.com,REJECT",
    "DOMAIN-SUFFIX,tclclouds.com,REJECT",
    "DOMAIN-SUFFIX,tclking.com,REJECT",
    "DOMAIN-SUFFIX,tcl.com,REJECT",
    "DOMAIN-SUFFIX,ffalcon.com,REJECT",
    "DOMAIN-SUFFIX,my7v.com,REJECT",
    "DOMAIN-SUFFIX,huan.tv,REJECT",

    // 6. Youku / Alibaba / Alimama / Umeng / Alipay ads, UT trackers & HTTPDNS
    "DOMAIN-SUFFIX,ut.taobao.com,REJECT",
    "DOMAIN-KEYWORD,adash,REJECT",
    "DOMAIN-SUFFIX,amdc.m.taobao.com,REJECT",
    "DOMAIN-SUFFIX,amdcopen.m.taobao.com,REJECT",
    "DOMAIN-SUFFIX,amdc-sibling.alipay.com,REJECT",
    "DOMAIN-SUFFIX,market.m.taobao.com,REJECT",
    "DOMAIN-SUFFIX,mdap.alipay.com,REJECT",
    "DOMAIN-SUFFIX,loggw.alipay.com,REJECT",
    "DOMAIN-SUFFIX,loggw-ex.alipay.com,REJECT",
    "DOMAIN-SUFFIX,mmstat.com,REJECT",
    "DOMAIN-SUFFIX,tanx.com,REJECT",
    "DOMAIN-SUFFIX,umeng.com,REJECT",
    "DOMAIN-SUFFIX,umengcloud.com,REJECT",
    "DOMAIN-SUFFIX,cad.youku.com,REJECT",
    "DOMAIN-SUFFIX,atm.youku.com,REJECT",
    "DOMAIN-SUFFIX,iyes.youku.com,REJECT",
    "DOMAIN-SUFFIX,ad.mobile.youku.com,REJECT",
    "DOMAIN-SUFFIX,stat.youku.com,REJECT",
    "DOMAIN-SUFFIX,ykad-data.youku.com,REJECT",
    "DOMAIN-SUFFIX,ems.youku.com,REJECT",
    "DOMAIN-SUFFIX,p-log.ykimg.com,REJECT",

    // 7. Lightweight AWAvenue-Ads-Rule (~980 rules, ultra-low RAM)
    "RULE-SET,awavenue_ads,REJECT",

    // 8. Hard-lock ALL remaining com.cibn.tv traffic to DIRECT (0 bytes ever sent to overseas proxy nodes!)
    "PROCESS-NAME,com.cibn.tv,DIRECT"
  ];

  // Filter out stale cn_reject rule if present, then prepend without duplicates
  const cleanedRules = config.rules.filter((rule) => rule !== "RULE-SET,cn_reject,REJECT");
  const existing = new Set(cleanedRules);
  const toPrepend = tvAdRules.filter((rule) => !existing.has(rule));
  config.rules = [...toPrepend, ...cleanedRules];

  return config;
}

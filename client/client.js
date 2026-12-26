window.__ModuleLoader__.load({
  id: 'dsh-zentao-web',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React
    const NS = 'dsh-zentao-web'
    const PANEL_ID = 'dsh-zentao-web'
    const CSS = ".ztw-root, .ztw-root * { box-sizing: border-box; }\n.ztw-root {\n  --ztw-accent: var(--dsw-alias-state-business-primary, #0a66d6);\n  --ztw-accent-strong: var(--dsw-alias-button-primary-fill, #0a66d6);\n  --ztw-on-accent: var(--dsw-alias-label-primary-foreground, #fff);\n  --ztw-bg: var(--dsw-alias-bg-base, #f4f5f8);\n  --ztw-surface: var(--dsw-alias-bg-layer-1, #fff);\n  --ztw-surface-2: var(--dsw-alias-bg-layer-2, #f1f3f6);\n  --ztw-text: var(--dsw-alias-label-primary, #17181c);\n  --ztw-text-2: var(--dsw-alias-label-secondary, #5f6570);\n  --ztw-text-3: var(--dsw-alias-label-tertiary, #8b919c);\n  --ztw-line: var(--dsw-alias-border-l3, rgba(20, 28, 45, .13));\n  --ztw-line-soft: var(--dsw-alias-border-l2, rgba(20, 28, 45, .075));\n  --ztw-line-strong: color-mix(in srgb, var(--ztw-text) 22%, transparent);\n  --ztw-hover: var(--dsw-alias-interactive-bg-hover, rgba(20, 28, 45, .05));\n  --ztw-success: var(--dsw-alias-state-success-primary, #0b7d50);\n  --ztw-warn: var(--dsw-alias-state-warn-primary, #a15c07);\n  --ztw-danger: var(--dsw-alias-state-error-primary, #b42318);\n  --ztw-shadow-sm: 0 1px 2px rgb(16 24 40 / 4%), 0 8px 22px -16px rgb(16 24 40 / 20%);\n  --ztw-shadow: 0 2px 4px rgb(16 24 40 / 4%), 0 16px 36px -20px rgb(16 24 40 / 28%);\n  position: relative;\n  height: 100%;\n  overflow: auto;\n  background-color: var(--ztw-bg);\n  background-image: radial-gradient(980px 460px at 4% -8%, color-mix(in srgb, var(--ztw-accent) 15%, transparent), transparent 62%), radial-gradient(820px 420px at 98% -12%, color-mix(in srgb, #7c3aed 12%, transparent), transparent 62%);\n  color: var(--ztw-text);\n  font: 14px/1.55 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  -webkit-font-smoothing: antialiased;\n  container-type: inline-size;\n  container-name: ztw-panel;\n}\n.ztw-root button, .ztw-root input, .ztw-root select, .ztw-root textarea { font-family: inherit; }\n.ztw-root :is(button, a, input, select, textarea):focus-visible { outline: 2px solid color-mix(in srgb, var(--ztw-accent) 68%, transparent); outline-offset: 2px; }\n.ztw-shell { width: 100%; max-width: 1160px; margin: 0 auto; padding: 26px clamp(16px, 2.4vw, 30px) 54px; display: flex; flex-direction: column; gap: 18px; }\n.ztw-hero { display: flex; align-items: center; gap: 14px 22px; flex-wrap: wrap; }\n.ztw-brand { display: flex; align-items: center; gap: 14px; flex: 1 1 320px; min-width: 0; }\n.ztw-mark { flex: none; width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff; background: linear-gradient(135deg, color-mix(in srgb, var(--ztw-accent) 86%, #fff), color-mix(in srgb, #7c3aed 75%, var(--ztw-accent))); box-shadow: 0 8px 20px -10px color-mix(in srgb, var(--ztw-accent) 70%, transparent); }\n.ztw-eyebrow { font-size: 10.5px; font-weight: 700; letter-spacing: .17em; color: var(--ztw-accent); text-transform: uppercase; }\n.ztw-title { margin: 2px 0 3px; font-size: 27px; line-height: 1.2; font-weight: 680; letter-spacing: -.025em; }\n.ztw-sub { margin: 0; font-size: 12.5px; color: var(--ztw-text-2); overflow-wrap: anywhere; }\n.ztw-hero-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.ztw-conn { display: inline-flex; align-items: center; gap: 8px; max-width: 310px; padding: 6px 11px; border: 1px solid var(--ztw-line); border-radius: 999px; background: color-mix(in srgb, var(--ztw-surface) 80%, transparent); font-size: 11.5px; color: var(--ztw-text-2); }\n.ztw-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--ztw-success); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ztw-success) 16%, transparent); }\n.ztw-conntext { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ztw-conntail { flex: none; color: var(--ztw-text-3); }\n.ztw-btn { appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 6px 13px; border: 1px solid var(--ztw-line); border-radius: 10px; background: var(--ztw-surface); color: var(--ztw-text); font-size: 12.5px; font-weight: 600; line-height: 1.35; white-space: nowrap; cursor: pointer; transition: background .15s ease, border-color .15s ease, box-shadow .15s ease, transform .15s ease; box-shadow: 0 1px 1px rgb(16 24 40 / 3%); }\n.ztw-btn:hover:not(:disabled) { background: var(--ztw-hover); border-color: var(--ztw-line-strong); }\n.ztw-btn:active:not(:disabled) { transform: translateY(1px); }\n.ztw-btn:disabled { opacity: .5; cursor: default; }\n.ztw-btn-primary { border-color: transparent; background: var(--ztw-accent-strong); color: var(--ztw-on-accent); box-shadow: 0 6px 16px -8px color-mix(in srgb, var(--ztw-accent) 60%, transparent); }\n.ztw-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, color-mix(in srgb, var(--ztw-accent) 88%, #000)); border-color: transparent; }\n.ztw-btn-ghost { background: transparent; border-color: transparent; box-shadow: none; }\n.ztw-btn-ghost:hover:not(:disabled) { background: var(--ztw-hover); border-color: transparent; }\n.ztw-btn-danger { color: var(--ztw-danger); }\n.ztw-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--ztw-danger) 8%, transparent); border-color: color-mix(in srgb, var(--ztw-danger) 25%, transparent); }\n.ztw-iconbtn { display: inline-flex; width: 34px; height: 34px; padding: 0; align-items: center; justify-content: center; border: 1px solid var(--ztw-line); border-radius: 10px; background: var(--ztw-surface); color: var(--ztw-text-2); cursor: pointer; transition: background .15s ease, color .15s ease, border-color .15s ease; }\n.ztw-iconbtn:hover:not(:disabled) { color: var(--ztw-text); background: var(--ztw-hover); border-color: var(--ztw-line-strong); }\n.ztw-iconbtn:disabled { opacity: .5; cursor: default; }\n.ztw-spin { animation: ztw-spin 1s linear infinite; }\n@keyframes ztw-spin { to { transform: rotate(360deg); } }\n.ztw-alert { display: flex; align-items: flex-start; gap: 8px; padding: 10px 13px; border-radius: 12px; font-size: 12px; line-height: 1.55; border: 1px solid transparent; }\n.ztw-alert > .ztw-icon { flex: none; margin-top: 2px; }\n.ztw-alert-success { color: var(--ztw-success); background: color-mix(in srgb, var(--ztw-success) 9%, transparent); border-color: color-mix(in srgb, var(--ztw-success) 22%, transparent); }\n.ztw-alert-error { color: var(--ztw-danger); background: color-mix(in srgb, var(--ztw-danger) 8%, transparent); border-color: color-mix(in srgb, var(--ztw-danger) 22%, transparent); }\n.ztw-alert-warn { color: var(--ztw-warn); background: color-mix(in srgb, var(--ztw-warn) 9%, transparent); border-color: color-mix(in srgb, var(--ztw-warn) 24%, transparent); }\n.ztw-alert-info { color: var(--ztw-text-2); background: color-mix(in srgb, var(--ztw-accent) 6%, var(--ztw-surface)); border-color: color-mix(in srgb, var(--ztw-accent) 18%, transparent); }\n.ztw-muted { color: var(--ztw-text-3); font-size: 12px; }\n.ztw-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n.ztw-tabs, .ztw-filters { display: inline-flex; gap: 3px; padding: 3px; border-radius: 11px; background: var(--ztw-surface-2); border: 1px solid var(--ztw-line-soft); }\n.ztw-tab { appearance: none; display: inline-flex; align-items: center; gap: 7px; height: 31px; padding: 0 13px; border: 1px solid transparent; border-radius: 8px; background: transparent; color: var(--ztw-text-2); font-size: 12.5px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; }\n.ztw-tab:hover { color: var(--ztw-text); }\n.ztw-tab[aria-selected=\"true\"] { background: var(--ztw-surface); color: var(--ztw-text); border-color: var(--ztw-line); box-shadow: 0 1px 3px rgb(16 24 40 / 10%); }\n.ztw-tab .ztw-icon { opacity: .7; }\n.ztw-tab[aria-selected=\"true\"] .ztw-icon { opacity: 1; color: var(--ztw-accent); }\n.ztw-chipbtn { appearance: none; display: inline-flex; align-items: center; height: 29px; padding: 0 10px; border: 0; border-radius: 8px; background: transparent; color: var(--ztw-text-2); font-size: 11.5px; font-weight: 550; white-space: nowrap; cursor: pointer; }\n.ztw-chipbtn:hover { color: var(--ztw-text); background: color-mix(in srgb, var(--ztw-text) 5%, transparent); }\n.ztw-chipbtn[aria-pressed=\"true\"] { background: var(--ztw-surface); color: var(--ztw-accent); box-shadow: 0 1px 3px rgb(16 24 40 / 10%); font-weight: 650; }\n.ztw-toolspacer { flex: 1 1 auto; }\n.ztw-chip-contrib { margin-left: 2px; box-shadow: inset 1px 0 0 var(--ztw-line); border-radius: 0 8px 8px 0; }\n.ztw-chip-contrib[aria-pressed=\"true\"] { box-shadow: inset 1px 0 0 var(--ztw-line), 0 1px 3px rgb(16 24 40 / 10%); }\n.ztw-search { display: inline-flex; align-items: center; gap: 6px; flex: 0 1 242px; min-width: 190px; height: 35px; padding: 0 4px 0 10px; border: 1px solid var(--ztw-line); border-radius: 11px; background: var(--ztw-surface); box-shadow: var(--ztw-shadow-sm); transition: border-color .15s ease, box-shadow .15s ease; }\n.ztw-search:focus-within { border-color: color-mix(in srgb, var(--ztw-accent) 55%, var(--ztw-line)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ztw-accent) 13%, transparent); }\n.ztw-searchicon { flex: none; color: var(--ztw-text-3); }\n.ztw-searchinput { flex: 1 1 auto; min-width: 0; height: 100%; border: 0; outline: 0; padding: 0; background: transparent; color: var(--ztw-text); font: inherit; font-size: 12px; line-height: 1.4; }\n.ztw-searchinput::placeholder { color: var(--ztw-text-3); opacity: .85; }\n.ztw-searchinput::-webkit-search-cancel-button { display: none; }\n.ztw-searchclear { appearance: none; flex: none; display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--ztw-text-3); cursor: pointer; }\n.ztw-searchclear:hover { color: var(--ztw-text); background: var(--ztw-hover); }\n.ztw-searchgo { appearance: none; flex: none; height: 25px; padding: 0 9px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--ztw-accent) 11%, transparent); color: var(--ztw-accent); font: inherit; font-size: 11.5px; font-weight: 650; cursor: pointer; }\n.ztw-searchgo:hover { background: color-mix(in srgb, var(--ztw-accent) 19%, transparent); }\n.ztw-searchmeta { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 6px 9px; padding: 10px 13px; border: 1px solid color-mix(in srgb, var(--ztw-accent) 18%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--ztw-accent) 6%, var(--ztw-surface)); color: var(--ztw-text-2); font-size: 12px; line-height: 1.5; }\n.ztw-searchmeta > span:first-of-type { flex: 1 1 240px; min-width: 0; }\n.ztw-searchwarn { flex: 1 0 100%; color: var(--ztw-warn); }\n.ztw-pager { display: inline-flex; align-items: center; gap: 4px; }\n.ztw-pagerbtn { appearance: none; display: inline-grid; place-items: center; width: 28px; height: 28px; border: 1px solid transparent; border-radius: 8px; background: transparent; color: var(--ztw-text-2); cursor: pointer; }\n.ztw-pagerbtn:hover:not(:disabled) { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-pagerbtn:disabled { opacity: .35; cursor: default; }\n.ztw-pagelabel { min-width: 42px; text-align: center; font-size: 11.5px; color: var(--ztw-text-2); font-variant-numeric: tabular-nums; }\n.ztw-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }\n.ztw-stat { --stat: var(--ztw-text-2); position: relative; overflow: hidden; padding: 14px 16px 13px; border: 1px solid var(--ztw-line); border-radius: 15px; background: var(--ztw-surface); box-shadow: var(--ztw-shadow-sm); }\n.ztw-stat::after { content: ''; position: absolute; right: -24px; top: -26px; width: 76px; height: 76px; border-radius: 50%; background: color-mix(in srgb, var(--stat) 9%, transparent); pointer-events: none; }\n.ztw-stat-accent { --stat: var(--ztw-accent); }\n.ztw-stat-info { --stat: #3563c9; }\n.ztw-stat-danger { --stat: var(--ztw-danger); }\n.ztw-stat-warn { --stat: var(--ztw-warn); }\n.ztw-stat-k { font-size: 11px; font-weight: 600; letter-spacing: .02em; color: var(--ztw-text-2); }\n.ztw-stat-v { margin-top: 3px; font-size: 25px; line-height: 1.15; font-weight: 680; letter-spacing: -.03em; color: var(--stat); font-variant-numeric: tabular-nums; }\n.ztw-stat-s { margin-top: 3px; font-size: 10.5px; color: var(--ztw-text-3); }\n.ztw-stat-zero .ztw-stat-v { color: var(--ztw-text-3); }\n.ztw-list { display: flex; flex-direction: column; gap: 9px; }\n.ztw-item { position: relative; display: flex; width: 100%; align-items: flex-start; gap: 12px; text-align: left; padding: 14px 14px 13px 15px; border: 1px solid var(--ztw-line-soft); border-radius: 15px; background: var(--ztw-surface); color: var(--ztw-text); font: inherit; cursor: pointer; box-shadow: var(--ztw-shadow-sm); transition: transform .15s ease, border-color .15s ease, box-shadow .15s ease; }\n.ztw-item::before { content: ''; position: absolute; left: 0; top: 16px; bottom: 16px; width: 3px; border-radius: 0 3px 3px 0; background: var(--kind, var(--ztw-accent)); opacity: .82; }\n.ztw-item:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--ztw-accent) 32%, var(--ztw-line)); box-shadow: 0 12px 26px -16px rgb(16 24 40 / 30%), 0 2px 4px rgb(16 24 40 / 5%); }\n.ztw-kind-bug { --kind: #cf3f3f; }\n.ztw-kind-story { --kind: #365fd6; }\n.ztw-kind-task { --kind: #0d865c; }\n.ztw-item-icon { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; color: var(--kind); background: color-mix(in srgb, var(--kind) 11%, var(--ztw-surface)); border: 1px solid color-mix(in srgb, var(--kind) 15%, transparent); }\n.ztw-item-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 4px; }\n.ztw-item-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.ztw-item-id { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; color: var(--ztw-text-3); }\n.ztw-item-title { font-size: 14px; font-weight: 620; line-height: 1.45; color: var(--ztw-text); overflow-wrap: anywhere; }\n.ztw-item-meta { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: center; color: var(--ztw-text-3); font-size: 11.5px; margin-top: 2px; }\n.ztw-meta-item { display: inline-flex; align-items: center; gap: 4px; }\n.ztw-meta-danger { color: var(--ztw-danger); }\n.ztw-item-go { flex: none; align-self: center; color: var(--ztw-text-3); opacity: .55; transition: transform .15s ease, opacity .15s ease, color .15s ease; }\n.ztw-item:hover .ztw-item-go { opacity: 1; transform: translateX(2px); color: var(--ztw-accent); }\n.ztw-item:focus-visible { outline: 2px solid var(--ztw-accent); outline-offset: 2px; }\n.ztw-itembtns { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }\n.ztw-quickbtn { appearance: none; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border: 1px solid var(--ztw-line); border-radius: 7px; background: var(--ztw-surface); color: var(--ztw-text-2); font: inherit; font-size: 10.5px; font-weight: 600; line-height: 1; cursor: pointer; }\n.ztw-quickbtn:hover { border-color: color-mix(in srgb, var(--ztw-accent) 38%, var(--ztw-line)); color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 6%, transparent); }\n.ztw-quickbtn.ztw-quick-resolve { color: var(--ztw-success); border-color: color-mix(in srgb, var(--ztw-success) 30%, var(--ztw-line)); }\n.ztw-quickbtn.ztw-quick-resolve:hover { border-color: var(--ztw-success); background: color-mix(in srgb, var(--ztw-success) 8%, transparent); }\n.ztw-searchhint { flex: none; margin-right: 1px; padding: 1px 5px; border: 1px solid var(--ztw-line); border-radius: 5px; color: var(--ztw-text-3); font: 10px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--ztw-surface-2); }\n.ztw-pill { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; line-height: 1; font-weight: 650; letter-spacing: .01em; white-space: nowrap; border: 1px solid transparent; }\n.ztw-tone-neutral { background: color-mix(in srgb, var(--ztw-text) 6%, transparent); color: var(--ztw-text-2); }\n.ztw-tone-muted { background: color-mix(in srgb, var(--ztw-text) 5%, transparent); color: var(--ztw-text-3); }\n.ztw-tone-info { background: color-mix(in srgb, var(--ztw-accent) 10%, transparent); color: var(--ztw-accent); }\n.ztw-tone-success { background: color-mix(in srgb, var(--ztw-success) 10%, transparent); color: var(--ztw-success); }\n.ztw-tone-warn { background: color-mix(in srgb, var(--ztw-warn) 11%, transparent); color: var(--ztw-warn); }\n.ztw-tone-danger { background: color-mix(in srgb, var(--ztw-danger) 10%, transparent); color: var(--ztw-danger); }\n.ztw-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 46px 20px 48px; text-align: center; border: 1px dashed var(--ztw-line-strong); border-radius: 18px; background: color-mix(in srgb, var(--ztw-surface) 75%, transparent); }\n.ztw-empty-art { display: grid; place-items: center; width: 70px; height: 70px; border-radius: 22px; background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); color: var(--ztw-accent); }\n.ztw-empty-title { margin: 8px 0 0; font-size: 15px; font-weight: 650; }\n.ztw-empty-hint { margin: 0 0 8px; max-width: 380px; color: var(--ztw-text-2); font-size: 12px; }\n.ztw-skel { background: linear-gradient(90deg, var(--ztw-surface-2) 25%, color-mix(in srgb, var(--ztw-surface) 70%, var(--ztw-surface-2)) 37%, var(--ztw-surface-2) 63%); background-size: 600px 100%; animation: ztw-shimmer 1.4s linear infinite; border-radius: 8px; }\n@keyframes ztw-shimmer { 0% { background-position: -300px 0; } 100% { background-position: 300px 0; } }\n.ztw-skelitem { display: flex; align-items: flex-start; gap: 12px; padding: 16px; border: 1px solid var(--ztw-line-soft); border-radius: 15px; background: var(--ztw-surface); }\n.ztw-skelsymbol { width: 36px; height: 36px; border-radius: 11px; flex: none; }\n.ztw-skelmain { flex: 1; display: flex; flex-direction: column; gap: 8px; }\n.ztw-skelline { height: 10px; }\n.ztw-detailbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }\n.ztw-link { display: inline-flex; align-items: center; gap: 5px; padding: 6px 10px; border-radius: 9px; font-size: 12px; font-weight: 550; color: var(--ztw-accent); text-decoration: none; }\n.ztw-link:hover { background: color-mix(in srgb, var(--ztw-accent) 8%, transparent); text-decoration: underline; text-underline-offset: 2px; }\n.ztw-herocard { position: relative; overflow: hidden; padding: 24px 26px; border: 1px solid var(--ztw-line); border-radius: 20px; background: linear-gradient(180deg, color-mix(in srgb, var(--ztw-accent) 5%, var(--ztw-surface)) 0%, var(--ztw-surface) 42%); box-shadow: var(--ztw-shadow-sm); }\n.ztw-herocard::after { content: ''; position: absolute; right: -80px; top: -120px; width: 260px; height: 260px; border-radius: 50%; background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); pointer-events: none; }\n.ztw-herocard > * { position: relative; z-index: 1; }\n.ztw-herocard-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.ztw-kindmark { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--kind) 13%, var(--ztw-surface)); color: var(--kind); }\n.ztw-herocard-id { font-size: 12px; font-weight: 650; color: var(--ztw-text-3); letter-spacing: .04em; margin-right: 2px; }\n\n.ztw-herocard-pills { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-left: auto; }\n.ztw-fact { min-width: 0; }\n.ztw-detailtitle { font-size: clamp(20px, 2.2vw, 26px); line-height: 1.35; letter-spacing: -.02em; margin: 14px 0 22px; font-weight: 650; overflow-wrap: anywhere; }\n.ztw-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 18px; padding-top: 18px; border-top: 1px solid var(--ztw-line-soft); }\n.ztw-fact-k { font-size: 11px; color: var(--ztw-text-3); letter-spacing: .03em; }\n.ztw-fact-v { font-size: 12.5px; color: var(--ztw-text); margin-top: 2px; font-weight: 550; overflow-wrap: anywhere; }\n.ztw-actionbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 2px; }\n.ztw-actionbar-label { font-size: 10.5px; letter-spacing: .1em; color: var(--ztw-text-3); font-weight: 700; text-transform: uppercase; margin-right: 4px; }\n.ztw-detailgrid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 16px; align-items: start; }\n.ztw-panel { background: var(--ztw-surface); border: 1px solid var(--ztw-line); border-radius: 18px; padding: 18px 22px 20px; box-shadow: var(--ztw-shadow-sm); }\n.ztw-panel-title { margin: 0 0 12px; font-size: 13px; font-weight: 650; letter-spacing: -.005em; display: flex; align-items: center; gap: 7px; }\n.ztw-desc { font: inherit; font-size: 12.5px; line-height: 1.75; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ztw-text); tab-size: 2; }\n.ztw-timeline { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n.ztw-tl-item { position: relative; display: flex; gap: 10px; padding: 0 0 16px; }\n.ztw-tl-item:not(:last-child)::before { content: ''; position: absolute; left: 13px; top: 28px; bottom: 0; width: 1px; background: var(--ztw-line-soft); }\n.ztw-tl-item:last-child { padding-bottom: 0; }\n.ztw-avatar { flex: none; width: 28px; height: 28px; border-radius: 999px; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 11%, transparent); border: 1px solid color-mix(in srgb, var(--ztw-accent) 16%, transparent); z-index: 1; }\n.ztw-tl-main { min-width: 0; flex: 1; }\n.ztw-tl-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; }\n.ztw-tl-actor { font-weight: 650; font-size: 12.5px; }\n.ztw-tl-action { font-size: 12px; color: var(--ztw-text-2); }\n.ztw-tl-date { margin-left: auto; color: var(--ztw-text-3); font-size: 11px; white-space: nowrap; }\n.ztw-tl-comment { margin-top: 5px; padding: 8px 10px; border-radius: 10px; background: var(--ztw-surface-2); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ztw-text); }\n.ztw-settings { padding: 22px 24px; border: 1px solid var(--ztw-line); border-radius: 18px; background: var(--ztw-surface); box-shadow: var(--ztw-shadow-sm); }\n.ztw-section-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }\n.ztw-section-icon { flex: none; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 10%, transparent); }\n.ztw-section-title { margin: 0; font-size: 15px; font-weight: 650; }\n.ztw-section-desc { margin: 3px 0 0; font-size: 12px; color: var(--ztw-text-2); }\n.ztw-formgrid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 13px 16px; }\n.ztw-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }\n.ztw-field-wide { grid-column: 1 / -1; }\n.ztw-label { font-size: 12px; font-weight: 600; color: var(--ztw-text-2); }\n.ztw-input, .ztw-select, .ztw-textarea { width: 100%; font: inherit; font-size: 12.5px; color: var(--ztw-text); background: var(--ztw-surface); border: 1px solid var(--ztw-line); border-radius: 10px; padding: 9px 11px; min-height: 36px; outline: none; transition: border-color .15s ease, box-shadow .15s ease; }\n.ztw-input:hover, .ztw-select:hover, .ztw-textarea:hover { border-color: var(--ztw-line-strong); }\n.ztw-input:focus, .ztw-select:focus, .ztw-textarea:focus { border-color: color-mix(in srgb, var(--ztw-accent) 50%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ztw-accent) 14%, transparent); }\n.ztw-input::placeholder, .ztw-textarea::placeholder { color: var(--ztw-text-3); }\n.ztw-input:disabled { opacity: .6; }\n.ztw-textarea { min-height: 96px; resize: vertical; line-height: 1.6; }\n.ztw-hint { font-size: 11.5px; line-height: 1.55; color: var(--ztw-text-3); margin: 0; }\n.ztw-formfoot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 18px; }\n.ztw-fineprint { margin: 12px 0 0; font-size: 11px; color: var(--ztw-text-3); }\n.ztw-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding: 6vh 16px 24px; overflow: auto; background: rgb(9 12 20 / 46%); backdrop-filter: blur(5px); }\n.ztw-modal { width: min(580px, 100%); background: var(--ztw-surface); color: var(--ztw-text); border: 1px solid var(--ztw-line); border-radius: 20px; padding: 22px; box-shadow: 0 30px 90px -20px rgb(0 0 0 / 55%), 0 2px 6px rgb(0 0 0 / 15%); }\n.ztw-modal-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; }\n.ztw-modalsymbol { flex: none; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 10%, transparent); }\n.ztw-modalheadcopy { flex: 1; min-width: 0; }\n.ztw-modaltitle { margin: 0; font-size: 17px; font-weight: 650; line-height: 1.35; }\n.ztw-modalclose { flex: none; }\n.ztw-modalitem { padding: 10px 12px; border-radius: 10px; background: var(--ztw-surface-2); color: var(--ztw-text-2); font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.ztw-modalfoot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 16px; }\n.ztw-modalbody { display: flex; flex-direction: column; gap: 12px; }\n.ztw-overview { display: flex; flex-direction: column; gap: 12px; }\n.ztw-ovhead { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin: 4px 2px 0; }\n.ztw-ovtitle { margin: 5px 0 0; font-size: 22px; line-height: 1.25; font-weight: 680; letter-spacing: -.02em; color: var(--ztw-text); }\n.ztw-ovsub { margin: 7px 0 0; max-width: 760px; font-size: 12.5px; line-height: 1.65; color: var(--ztw-text-2); }\n.ztw-ovstamp { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; font-size: 11px; color: var(--ztw-text-3); }\n.ztw-ovstats { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n.ztw-stat-review { --stat: #6d4bd8; }\n.ztw-ovsection-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; margin: 8px 2px 0; }\n.ztw-ovsection-title { margin: 0; display: flex; align-items: center; gap: 7px; font-size: 15px; line-height: 1.3; font-weight: 660; color: var(--ztw-text); }\n.ztw-ovsection-title .ztw-icon { color: var(--ztw-accent); }\n.ztw-ovsection-sub { margin: 5px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--ztw-text-3); }\n.ztw-ovskel { height: 85px; border-radius: 15px; }\n@container ztw-panel (max-width: 980px) { .ztw-ovstats { grid-template-columns: repeat(3, minmax(0, 1fr)); } }\n@media (max-width: 880px) { .ztw-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-detailgrid { grid-template-columns: minmax(0, 1fr); } .ztw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-formgrid { grid-template-columns: 1fr; } }\n@container ztw-panel (max-width: 760px) { .ztw-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-detailgrid { grid-template-columns: minmax(0, 1fr); } .ztw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-formgrid { grid-template-columns: 1fr; } .ztw-toolspacer { display: none; } .ztw-search { flex: 1 1 100%; order: 5; min-width: 0; } .ztw-searchmeta > span:first-of-type { flex-basis: 100%; } }\n@media (prefers-reduced-motion: reduce) { .ztw-spin, .ztw-skel { animation: none !important; } .ztw-item, .ztw-btn { transition: none !important; } }\n"

    const zh = {
      nav: '禅道领航', eyebrow: 'ZENTAO · NAVIGATOR', title: '禅道领航',
      subtitle: '用禅道网页会话，读取我的缺陷、需求与任务，并直接把状态与备注写回禅道。',
      refresh: '刷新', settings: '设置', close: '关闭', cancel: '取消', back: '返回列表',
      save: '保存并测试连接', saving: '正在保存…', loading: '正在读取…',
      noConfig: '还没有配置禅道地址和账号。', configure: '打开设置', backWork: '返回主界面',
      filterLabel: '范围', kindBug: '缺陷', kindStory: '需求', kindTask: '任务', kindOverview: '概览',
      fAssignedTo: '指派给我', fReviewBy: '待我评审',
      fResolvedBy: '由我解决', fClosedBy: '由我关闭', fReviewedBy: '我评审过', fFinishedBy: '由我完成',
      searchPh: '搜索标题或编号…', searchAria: '在当前类型中搜索', searchSubmit: '搜索', searchClear: '清除',
      contributeHint: '我的贡献：禅道原生的完成 / 评审范围',
      searchMeta: '搜索', searchAcross: '我的工作 + 我的贡献', searchScanned: '已扫描',
      searchTruncated: '已达到每范围 500 条扫描上限，结果可能不全，试试更精确的关键词。',
      ovEyebrow: 'MY DAY · OVERVIEW', ovTitle: '我的工作概览',
      ovSub: '按禅道「我的地盘」的原生口径汇总：指派给我、待我评审，再按逾期、优先级和截止日期排出优先队列。',
      ovGenerated: '数据更新于', ovSampled: '部分范围超过已加载的 300 条：服务端总数准确，逾期、高优与优先队列只统计已加载的样本。',
      ovAssigned: '指派给我', ovAssignedSub: '缺陷 + 需求 + 任务', ovReview: '待我评审', ovReviewSub: '评审中的需求',
      ovOverdue: '已逾期', ovOverdueSub: '已过截止且未结束', ovDueSoon: '3 天内到期', ovDueSoonSub: '今天起三天内',
      ovHigh: '高优 P1–P2', ovHighSub: '已加载的待处理条目',
      ovFocus: '接下来先处理这些', ovFocusSub: '已逾期优先，其次高优与更早的截止日；最多 12 条。',
      ovEmpty: '我的地盘没有待处理事项', ovEmptyHint: '当前没有指派给我或待我评审的未结束条目。',
      total: '共', page: '第', of: '页', prev: '上一页', next: '下一页',
      empty: '没有匹配的条目', emptyHint: '换个范围看看，或点刷新再试一次。', loadFailed: '读取失败', listFailed: '列表读取失败',
      dTitle: '标题', dStatus: '状态', dAssignee: '负责人', dOpenedBy: '创建人', dOpenedDate: '创建时间',
      dUpdated: '最后更新', dDeadline: '截止', dProduct: '产品', dType: '类型', dSeverity: '严重度', dPriority: '优先级',
      description: '描述', history: '最近动态', actions: '操作', noDescription: '（没有描述）', noHistory: '还没有动态',
      actComment: '备注', actAssign: '指派', actAssignee: '接收人', actResolve: '解决', actClose: '关闭', actActivate: '重新激活',
      commentPh: '写一条备注…', assignToPh: '接收人账号（如 zhangsan）', senderComment: '备注（可选）', commentContent: '备注内容',
      resolution: '解决方案', resolvedBuild: '解决版本', duplicateBug: '重复 Bug 号', date: '解决日期',
      openedBuild: '影响版本（逗号分隔）', left: '剩余工时', status: '当前状态',
      submit: '确认提交', submitting: '提交中…', confirmHint: '这一步会真的修改禅道里的单据。',
      actDone: '已提交', actFailed: '提交失败', connOk: '连接成功', connFailed: '连接失败',
      baseUrl: '禅道地址', account: '账号', password: '密码', passwordSaved: '已配置（留空保持不变）',
      urlHint: '只填域名也行：会自动从登录页的 webRoot 识别 /biz 这样的子路径。',
      saveHint: '保存后会立即测试一次登录和读取。',
      configuredHint: '查看设置', passwordMissing: '还没有配置密码：请进设置填写，或用环境变量 ZENTAO_WEB_PASSWORD。',
      backToSettings: '修改配置', noUsers: '没有可选的用户', unknownError: '未知错误',
      actMenu: '选择一个操作', none: '没有可执行的操作',
      assignStatus: '当前状态（指派需求时必填）', execId: '执行 ID（指派任务必填）',
      connectionTitle: '连接禅道', connectionDesc: '填写禅道地址和账号，保存后马上测试一次登录与读取。',
      credentialNote: '凭据只保存在本机（~/.zentao-web/config.json，权限 0600）。',
      connected: '网页会话已连接', statTotal: '当前结果', statTotalSub: '当前筛选范围', statOpen: '本页待处理', statOpenSub: '尚未结束',
      statOverdue: '本页逾期', statOverdueSub: '已过截止时间', statHigh: '本页高优', statHighSub: 'P1 – P2',
      overdue: '已逾期', updatedAt: '更新于', deadline: '截止', owner: '负责人', viewInZenTao: '在禅道中打开',
      typeCodeBug: 'BUG', typeCodeStory: 'STORY', typeCodeTask: 'TASK', retry: '重试', filterAria: '筛选范围', kindAria: '单据类型',
    }

    const en = {
      nav: 'ZenTao Navigator', eyebrow: 'ZENTAO · NAVIGATOR', title: 'ZenTao Navigator',
      subtitle: 'Use your ZenTao web session to read bugs, stories and tasks — and write status and comments straight back.',
      refresh: 'Refresh', settings: 'Settings', close: 'Close', cancel: 'Cancel', back: 'Back to list',
      save: 'Save and test connection', saving: 'Saving…', loading: 'Loading…',
      noConfig: 'No ZenTao URL and account configured yet.', configure: 'Open settings', backWork: 'Back to main view',
      filterLabel: 'Scope', kindBug: 'Bugs', kindStory: 'Stories', kindTask: 'Tasks', kindOverview: 'Overview',
      fAssignedTo: 'Assigned to me', fReviewBy: 'Awaiting my review',
      fResolvedBy: 'Resolved by me', fClosedBy: 'Closed by me', fReviewedBy: 'Reviewed by me', fFinishedBy: 'Completed by me',
      searchPh: 'Search title or ID…', searchAria: 'Search this item type', searchSubmit: 'Search', searchClear: 'Clear',
      contributeHint: 'My contributions: native ZenTao completion and review scopes',
      searchMeta: 'Search', searchAcross: 'my work + my contributions', searchScanned: 'scanned',
      searchTruncated: 'Reached the 500-row scan limit per scope; results may be incomplete. Try a more specific keyword.',
      ovEyebrow: 'MY DAY · OVERVIEW', ovTitle: 'My work at a glance',
      ovSub: 'Aggregated from the native ZenTao "My Work" buckets: assigned to me and awaiting my review, then ranked by overdue, priority and deadline.',
      ovGenerated: 'Updated', ovSampled: 'Some buckets exceed the loaded 300 rows: server totals are exact, while overdue, high-priority and queue figures cover only the loaded sample.',
      ovAssigned: 'Assigned to me', ovAssignedSub: 'Bugs + stories + tasks', ovReview: 'Awaiting review', ovReviewSub: 'Stories in review',
      ovOverdue: 'Overdue', ovOverdueSub: 'Past due and still open', ovDueSoon: 'Due in 3 days', ovDueSoonSub: 'From today through day 3',
      ovHigh: 'High P1–P2', ovHighSub: 'Loaded open items',
      ovFocus: 'Up next', ovFocusSub: 'Overdue first, then priority and earlier deadlines; at most 12 items.',
      ovEmpty: 'Nothing on your plate', ovEmptyHint: 'No open items assigned to you or awaiting your review.',
      total: 'Total', page: 'Page', of: 'of', prev: 'Previous', next: 'Next',
      empty: 'No matching items', emptyHint: 'Try another scope, or refresh again.', loadFailed: 'Load failed', listFailed: 'Failed to load the list',
      dTitle: 'Title', dStatus: 'Status', dAssignee: 'Assignee', dOpenedBy: 'Opened by', dOpenedDate: 'Opened',
      dUpdated: 'Last updated', dDeadline: 'Deadline', dProduct: 'Product', dType: 'Type', dSeverity: 'Severity', dPriority: 'Priority',
      description: 'Description', history: 'Recent activity', actions: 'Actions', noDescription: '(no description)', noHistory: 'No activity yet',
      actComment: 'Comment', actAssign: 'Assign', actAssignee: 'Assignee', actResolve: 'Resolve', actClose: 'Close', actActivate: 'Reactivate',
      commentPh: 'Write a comment…', assignToPh: 'Assignee account (e.g. zhangsan)', senderComment: 'Comment (optional)', commentContent: 'Comment',
      resolution: 'Resolution', resolvedBuild: 'Resolved build', duplicateBug: 'Duplicate bug ID', date: 'Resolved date',
      openedBuild: 'Affected builds (comma separated)', left: 'Remaining hours', status: 'Current status',
      submit: 'Confirm', submitting: 'Submitting…', confirmHint: 'This really changes the ZenTao item.',
      actDone: 'Submitted', actFailed: 'Submit failed', connOk: 'Connected', connFailed: 'Connection failed',
      baseUrl: 'ZenTao URL', account: 'Account', password: 'Password', passwordSaved: 'Configured (leave empty to keep)',
      urlHint: 'An origin is enough: the /biz-style web root is detected from the login page webRoot.',
      saveHint: 'Saving immediately tests login and a read request.',
      configuredHint: 'Settings', passwordMissing: 'No password configured: fill it in Settings, or set ZENTAO_WEB_PASSWORD.',
      backToSettings: 'Edit configuration', noUsers: 'No users available', unknownError: 'Unknown error',
      actMenu: 'Pick an action', none: 'No action available',
      assignStatus: 'Current status (required when assigning a story)', execId: 'Execution ID (required when assigning a task)',
      connectionTitle: 'Connect ZenTao', connectionDesc: 'Enter your ZenTao URL and account; saving tests login and a read request right away.',
      credentialNote: 'Credentials stay on this machine (~/.zentao-web/config.json, mode 0600).',
      connected: 'Web session connected', statTotal: 'Results', statTotalSub: 'Current scope', statOpen: 'Open on this page', statOpenSub: 'Still in flow',
      statOverdue: 'Overdue on this page', statOverdueSub: 'Past the deadline', statHigh: 'High priority here', statHighSub: 'P1 – P2',
      overdue: 'Overdue', updatedAt: 'Updated', deadline: 'Deadline', owner: 'Owner', viewInZenTao: 'Open in ZenTao',
      typeCodeBug: 'BUG', typeCodeStory: 'STORY', typeCodeTask: 'TASK', retry: 'Retry', filterAria: 'Filter scope', kindAria: 'Item type',
    }

    const ICONS = {
      logo: ['M8.5 9.5h7a4 4 0 0 1 4 4v4.5a5.5 5.5 0 0 1-11 0v-4.5a4 4 0 0 1 4-4Z', 'M9.6 9.5 7.9 7.8M14.4 9.5l1.7-1.7', 'M4 14.5h4.5M15.5 14.5H20', 'M5 19.5l3.2-1.8M19 19.5l-3.2-1.8', 'M12 13.5v6.5'],
      bug: ['M8 9.5h8a3 3 0 0 1 3 3v.5a7 7 0 0 1-14 0v-.5a3 3 0 0 1 3-3Z', 'M9 9.5 7.6 8.1M15 9.5l1.4-1.4', 'M4 13.5h3M17 13.5h3', 'M5 19l2.8-1.7M19 19l-2.8-1.7', 'M12 12.5v8'],
      story: ['M6 3.5h8.5L18.5 7.5V20.5H6z', 'M14.5 3.5v4h4', 'M9 12h6', 'M9 16h4'],
      task: ['M5 4.5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z', 'M8.5 12l2.5 2.5 4.5-5.5'],
      refresh: ['M20 7v5h-5', 'M20 12a8 8 0 1 0-2.2 5.5'],
      settings: ['M4 7h8M16 7h4', 'M14 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', 'M4 17h4M12 17h8', 'M8 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'],
      search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M21 21l-4.35-4.35'],
      close: ['M6 6l12 12', 'M18 6 6 18'],
      'chevron-left': ['M15 5l-7 7 7 7'],
      'chevron-right': ['M9 5l7 7-7 7'],
      'arrow-left': ['M20 12H5', 'M11 6l-6 6 6 6'],
      external: ['M14 4h6v6M20 4l-9 9', 'M19 14v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5'],
      message: ['M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-2 2V11.5A8.5 8.5 0 0 1 11.5 3h1A8.5 8.5 0 0 1 21 11.5Z'],
      user: ['M20 21a8 8 0 0 0-16 0', 'M12 13a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z'],
      clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3.5 2'],
      history: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5', 'M12 8v5l3 2'],
      check: ['M5 12.5l4.5 4.5L19 7'],
      'check-circle': ['M21 11a9 9 0 1 1-5.3-8.2', 'M8 11.5l3 3L21 4.5'],
      alert: ['M12 3.5 22 20.5H2z', 'M12 9v5', 'M12 17.5h.01'],
      lock: ['M6 10.5h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z', 'M8 10.5V8a4 4 0 0 1 8 0v2.5'],
      inbox: ['M4 5h16l1.5 9H15a3 3 0 0 1-6 0H2.5L4 5Z', 'M4 14v5h16v-5'],
      spark: ['M12 2.5 14 9l6.5 2-6.5 2-2 6.5-2-6.5-6.5-2L10 9z'],
      overview: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    }
    const KIND_META = {
      bug: { label: 'kindBug', code: 'typeCodeBug', icon: 'bug' },
      story: { label: 'kindStory', code: 'typeCodeStory', icon: 'story' },
      task: { label: 'kindTask', code: 'typeCodeTask', icon: 'task' },
    }
    const KIND_TABS = ['bug', 'story', 'task']
    const TAB_VALUES = ['overview', 'bug', 'story', 'task']
    const FILTERS_BY_KIND = { bug: ['assignedTo'], story: ['assignedTo', 'reviewBy'], task: ['assignedTo'] }
    const CONTRIBUTE_FILTERS_BY_KIND = { bug: ['resolvedBy', 'closedBy'], story: ['closedBy', 'reviewedBy'], task: ['finishedBy', 'closedBy'] }
    const FILTER_LABELS = { assignedTo: 'fAssignedTo', reviewBy: 'fReviewBy', resolvedBy: 'fResolvedBy', closedBy: 'fClosedBy', reviewedBy: 'fReviewedBy', finishedBy: 'fFinishedBy' }
    const filtersForKind = (kind) => [...(FILTERS_BY_KIND[kind] || []), ...(CONTRIBUTE_FILTERS_BY_KIND[kind] || [])]
    const filterScope = (kind, filter) => (CONTRIBUTE_FILTERS_BY_KIND[kind] || []).includes(filter) ? 'contribute' : 'work'
    const QUICK_ACTIONS_BY_KIND = { bug: ['comment', 'assign', 'resolve'], story: ['comment', 'assign'], task: ['comment', 'assign'] }
    const RESOLUTIONS = [
      ['fixed', '已解决'], ['bydesign', '设计如此'], ['duplicate', '重复 Bug'], ['external', '外部原因'],
      ['notrepro', '无法重现'], ['tostory', '转需求'], ['willnotfix', '不予解决'], ['postponed', '延期处理'],
    ]
    const FINISHED = new Set(['closed', 'done', 'cancel', 'cancelled', 'rejected', 'resolved', 'duplicate'])
    const STATUS_ZH = { active: '激活', resolved: '已解决', closed: '已关闭', draft: '草稿', reviewing: '评审中', changed: '已变更', wait: '未开始', doing: '进行中', done: '已完成', pause: '已暂停', cancel: '已取消', rejected: '已拒绝', duplicate: '重复', postponed: '延期' }
    const STATUS_EN = { active: 'Active', resolved: 'Resolved', closed: 'Closed', draft: 'Draft', reviewing: 'Reviewing', changed: 'Changed', wait: 'Waiting', doing: 'In progress', done: 'Done', pause: 'Paused', cancel: 'Cancelled', rejected: 'Rejected', duplicate: 'Duplicate', postponed: 'Postponed' }
    const ACTION_ZH = { opened: '创建', created: '创建', edited: '编辑', assigned: '指派', resolved: '解决', closed: '关闭', activated: '激活', commented: '评论', reviewed: '评审', changed: '变更', confirmed: '确认', started: '开始', finished: '完成', paused: '暂停', canceled: '取消', cancelled: '取消', reopened: '重新激活', deleted: '删除', linked: '关联' }
    const ACTION_EN = { opened: 'opened', created: 'created', edited: 'edited', assigned: 'assigned', resolved: 'resolved', closed: 'closed', activated: 'activated', commented: 'commented', reviewed: 'reviewed', changed: 'changed', confirmed: 'confirmed', started: 'started', finished: 'finished', paused: 'paused', canceled: 'canceled', cancelled: 'cancelled', reopened: 'reopened', deleted: 'deleted', linked: 'linked' }

    function ensureStyles() {
      if (typeof document === 'undefined') return () => {}
      const id = 'dsh-zentao-web-style'
      let element = document.getElementById(id)
      if (!element) {
        element = document.createElement('style')
        element.id = id
        element.textContent = CSS
        document.head.appendChild(element)
      }
      return () => { if (element && element.parentNode) element.parentNode.removeChild(element) }
    }

    async function api(path, body) {
      const relative = ('api/zentao-web/' + path).replace(/^\/+/, '')
      const url = typeof document === 'undefined' ? '/' + relative : new URL(relative, document.baseURI).pathname
      const response = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body ?? {}), cache: 'no-store', credentials: 'same-origin',
      })
      const payload = await response.json().catch(() => null)
      if (!payload || payload.ok !== true) {
        const error = new Error(payload?.error?.message || 'HTTP ' + response.status)
        error.code = payload?.error?.code || 'zentao/unknown'
        throw error
      }
      return payload.value
    }

    function today() {
      const d = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
    }
    function dateOnly(value) { return value ? String(value).slice(0, 10) : '' }
    function dateTime(value) { return value ? String(value).slice(0, 16) : '' }
    function hasNumber(value) { return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) }
    function isEnglish(t) { return t('kindBug') === 'Bugs' }
    function statusText(t, status) {
      if (!status) return '—'
      const table = isEnglish(t) ? STATUS_EN : STATUS_ZH
      return table[String(status).toLowerCase()] || String(status)
    }
    function actionText(t, action) {
      const table = isEnglish(t) ? ACTION_EN : ACTION_ZH
      return table[String(action || '').toLowerCase()] || String(action || '')
    }
    function statusTone(status) {
      const s = String(status || '').toLowerCase()
      if (['closed', 'cancel', 'cancelled', 'rejected', 'duplicate', 'postponed'].includes(s)) return 'muted'
      if (['resolved', 'done', 'finished'].includes(s)) return 'success'
      if (['active', 'doing', 'confirmed', 'processing'].includes(s)) return 'info'
      if (['reviewing', 'changed', 'pause', 'paused'].includes(s)) return 'warn'
      return 'neutral'
    }
    function priTone(pri) { const n = Number(pri); return n <= 1 ? 'danger' : n === 2 ? 'warn' : 'neutral' }
    function sevTone(sev) { const n = Number(sev); return n <= 1 ? 'danger' : n <= 3 ? 'warn' : 'neutral' }
    function displayName(users, account) {
      const value = String(account || '').trim()
      if (!value || value.toLowerCase() === 'closed') return ''
      const found = (users || []).find((user) => user.account === value)
      return (found && found.name) || value
    }
    function isFinished(item) { return FINISHED.has(String(item && item.status || '').toLowerCase()) }
    function isOverdue(item) {
      if (!item || !item.deadline || isFinished(item)) return false
      const day = String(item.deadline).slice(0, 10)
      return day.length === 10 && day < today()
    }
    function addDays(day, delta) {
      const parts = String(day).split('-').map(Number)
      if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return day
      const date = new Date(parts[0], parts[1] - 1, parts[2] + delta)
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
    }
    function isDueSoon(item) {
      if (!item || !item.deadline || isFinished(item)) return false
      const day = String(item.deadline).slice(0, 10)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
      const now = today()
      return day >= now && day <= addDays(now, 3)
    }
    function stamp(value) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const pad = (n) => String(n).padStart(2, '0')
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes())
    }
    function statCounts(list) {
      let open = 0, overdue = 0, high = 0
      for (const item of list.items || []) {
        if (!isFinished(item)) open += 1
        if (isOverdue(item)) overdue += 1
        if (hasNumber(item.pri) && Number(item.pri) <= 2) high += 1
      }
      return { total: Number(list.total) || 0, open, overdue, high }
    }
    function hostOf(value) {
      try { const url = new URL(value); return url.host + (url.pathname && url.pathname !== '/' ? url.pathname.replace(/\/$/, '') : '') }
      catch { return String(value || '').replace(/^https?:\/\//, '').replace(/\/$/, '') }
    }

    function Icon(props) {
      const paths = ICONS[props.name] || []
      return h('svg', {
        width: props.size || 16, height: props.size || 16, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: props.name === 'logo' ? 1.9 : 1.8,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        className: 'ztw-icon' + (props.className ? ' ' + props.className : ''),
      }, paths.map((d, index) => h('path', { key: index, d })))
    }

    function Btn(props) {
      const cls = 'ztw-btn' + (props.kind ? ' ztw-btn-' + props.kind : '') + (props.className ? ' ' + props.className : '')
      return h('button', {
        type: 'button', className: cls, disabled: props.disabled, onClick: props.onClick,
        title: props.title, 'aria-label': props.ariaLabel,
      }, props.icon ? h(Icon, { name: props.icon, size: 15, className: props.iconClass }) : null, h('span', null, props.children))
    }

    function Pill(props) {
      return h('span', { className: 'ztw-pill ztw-tone-' + (props.tone || 'neutral'), title: props.title }, props.children)
    }

    function StatCards(props) {
      const t = props.t
      const counts = statCounts(props.list)
      const cards = [
        ['statTotal', counts.total, t('statTotalSub'), 'ztw-stat-accent'],
        ['statOpen', counts.open, t('statOpenSub'), 'ztw-stat-info'],
        ['statOverdue', counts.overdue, t('statOverdueSub'), 'ztw-stat-danger'],
        ['statHigh', counts.high, t('statHighSub'), 'ztw-stat-warn'],
      ]
      return h('div', { className: 'ztw-stats' }, cards.map(([key, value, sub, cls]) =>
        h('div', { key, className: 'ztw-stat ' + cls + (value === 0 ? ' ztw-stat-zero' : '') },
          h('div', { className: 'ztw-stat-k' }, t(key)),
          h('div', { className: 'ztw-stat-v' }, String(value)),
          h('div', { className: 'ztw-stat-s' }, sub))))
    }

    function OverviewSkeleton() {
      return h('div', { className: 'ztw-overview', 'aria-hidden': true },
        h('div', { className: 'ztw-stats ztw-ovstats' }, [0, 1, 2, 3, 4].map((index) =>
          h('div', { key: index, className: 'ztw-skel ztw-ovskel' }))),
        h(ListSkeleton))
    }

    function OverviewView(props) {
      const { t, overview, onOpen } = props
      const totals = overview.totals || {}
      const attention = overview.attention || {}
      const items = overview.items || []
      const cards = [
        ['ovAssigned', Number(totals.assigned) || 0, t('ovAssignedSub'), 'ztw-stat-accent'],
        ['ovReview', Number(totals.review) || 0, t('ovReviewSub'), 'ztw-stat-review'],
        ['ovOverdue', Number(attention.overdue) || 0, t('ovOverdueSub'), 'ztw-stat-danger'],
        ['ovDueSoon', Number(attention.dueSoon) || 0, t('ovDueSoonSub'), 'ztw-stat-warn'],
        ['ovHigh', Number(attention.high) || 0, t('ovHighSub'), 'ztw-stat-info'],
      ]
      return h('div', { className: 'ztw-overview' },
        h('div', { className: 'ztw-ovhead' },
          h('div', null,
            h('div', { className: 'ztw-eyebrow' }, t('ovEyebrow')),
            h('h2', { className: 'ztw-ovtitle' }, t('ovTitle')),
            h('p', { className: 'ztw-ovsub' }, t('ovSub'))),
          overview.generatedAt ? h('span', { className: 'ztw-ovstamp' }, h(Icon, { name: 'clock', size: 13 }), t('ovGenerated') + ' ' + stamp(overview.generatedAt)) : null),
        h('div', { className: 'ztw-stats ztw-ovstats' }, cards.map(([key, value, sub, cls]) =>
          h('div', { key, className: 'ztw-stat ' + cls + (value === 0 ? ' ztw-stat-zero' : '') },
            h('div', { className: 'ztw-stat-k' }, t(key)),
            h('div', { className: 'ztw-stat-v' }, String(value)),
            h('div', { className: 'ztw-stat-s' }, sub)))),
        overview.sampled ? h('div', { className: 'ztw-alert ztw-alert-info', role: 'status' },
          h(Icon, { name: 'alert', size: 16 }), h('span', null, t('ovSampled'))) : null,
        h('div', { className: 'ztw-ovsection-head' },
          h('div', null,
            h('h3', { className: 'ztw-ovsection-title' }, h(Icon, { name: 'spark', size: 15 }), t('ovFocus')),
            h('p', { className: 'ztw-ovsection-sub' }, t('ovFocusSub')))),
        items.length
          ? h('div', { className: 'ztw-list' }, items.map((item) =>
            h(ItemCard, { key: item.kind + ':' + item.id, t, item, users: overview.users || [], onOpen })))
          : h('div', { className: 'ztw-empty' },
            h('div', { className: 'ztw-empty-art' }, h(Icon, { name: 'check-circle', size: 34 })),
            h('h3', { className: 'ztw-empty-title' }, t('ovEmpty')),
            h('p', { className: 'ztw-empty-hint' }, t('ovEmptyHint')))
      )
    }

    function Pager(props) {
      const t = props.t
      const page = Number(props.list.page) || 1
      const pageTotal = Math.max(1, Number(props.list.pageTotal) || 1)
      return h('div', { className: 'ztw-pager', role: 'navigation', 'aria-label': 'Pagination' },
        h('button', { type: 'button', className: 'ztw-pagerbtn', disabled: page <= 1 || props.disabled, 'aria-label': t('prev'),
          onClick: () => props.onPage(page - 1) }, h(Icon, { name: 'chevron-left', size: 17 })),
        h('span', { className: 'ztw-pagelabel' }, page + ' / ' + pageTotal),
        h('button', { type: 'button', className: 'ztw-pagerbtn', disabled: page >= pageTotal || props.disabled, 'aria-label': t('next'),
          onClick: () => props.onPage(page + 1) }, h(Icon, { name: 'chevron-right', size: 17 })))
    }

    function ListSkeleton() {
      const widths = ['34%', '68%', '48%', '78%', '56%']
      return h('div', { className: 'ztw-list', 'aria-hidden': true }, widths.map((width, index) =>
        h('div', { key: index, className: 'ztw-skelitem' },
          h('div', { className: 'ztw-skel ztw-skelsymbol' }),
          h('div', { className: 'ztw-skelmain' },
            h('div', { className: 'ztw-skel ztw-skelline', style: { width: '24%' } }),
            h('div', { className: 'ztw-skel ztw-skelline', style: { width, height: 14 } }),
            h('div', { className: 'ztw-skel ztw-skelline', style: { width: '32%' } })))));
    }

    function EmptyState(props) {
      const t = props.t
      return h('div', { className: 'ztw-empty' },
        h('div', { className: 'ztw-empty-art' }, h(Icon, { name: 'inbox', size: 34 })),
        h('h3', { className: 'ztw-empty-title' }, t('empty')),
        h('p', { className: 'ztw-empty-hint' }, t('emptyHint')),
        h(Btn, { icon: 'refresh', onClick: props.onRefresh }, t('refresh')))
    }

    function ItemCard(props) {
      const { t, item, users, onOpen, onQuickAction } = props
      const meta = KIND_META[item.kind] || KIND_META.bug
      const assignee = displayName(users, item.assignedTo)
      const overdue = isOverdue(item)
      const dueSoon = isDueSoon(item)
      const sources = Array.isArray(item.sources) ? item.sources : []
      const quickActions = onQuickAction ? (FINISHED.has(item.status) ? ['comment'] : (QUICK_ACTIONS_BY_KIND[item.kind] || [])) : []
      const head = [
        h('span', { key: 'id', className: 'ztw-item-id' }, t(meta.code) + ' · #' + item.id),
        sources.includes('reviewBy') ? h(Pill, { key: 'review', tone: 'info' }, t('fReviewBy')) : null,
        h(Pill, { key: 'status', tone: statusTone(item.status) }, statusText(t, item.status)),
        overdue ? h(Pill, { key: 'overdue', tone: 'danger' }, t('overdue')) : null,
        dueSoon ? h(Pill, { key: 'dueSoon', tone: 'warn' }, t('ovDueSoon')) : null,
        hasNumber(item.pri) ? h(Pill, { key: 'pri', tone: priTone(item.pri) }, 'P' + item.pri) : null,
        hasNumber(item.severity) ? h(Pill, { key: 'sev', tone: sevTone(item.severity) }, 'S' + item.severity) : null,
      ]
      const metaRow = [
        assignee ? h('span', { key: 'assignee', className: 'ztw-meta-item' }, h(Icon, { name: 'user', size: 13 }), assignee) : null,
        item.deadline ? h('span', { key: 'deadline', className: 'ztw-meta-item' + (overdue ? ' ztw-meta-danger' : '') }, h(Icon, { name: 'clock', size: 13 }), dateOnly(item.deadline)) : null,
        item.lastEditedDate ? h('span', { key: 'updated', className: 'ztw-meta-item' }, h(Icon, { name: 'history', size: 13 }), t('updatedAt') + ' ' + dateOnly(item.lastEditedDate)) : null,
      ]
      return h('div', { role: 'button', tabIndex: 0, className: 'ztw-item ztw-kind-' + item.kind, onClick: () => onOpen(item),
        onKeyDown: (event) => { if (event.target !== event.currentTarget) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(item) } } },
        h('span', { className: 'ztw-item-icon' }, h(Icon, { name: meta.icon, size: 19 })),
        h('span', { className: 'ztw-item-main' },
          h('span', { className: 'ztw-item-head' }, head),
          h('span', { className: 'ztw-item-title' }, item.title),
          h('span', { className: 'ztw-item-meta' }, metaRow),
          quickActions.length ? h('span', { className: 'ztw-itembtns', role: 'group', 'aria-label': t('actions') },
            quickActions.map((action) => h('button', { key: action, type: 'button', className: 'ztw-quickbtn ztw-quick-' + action,
              onClick: (event) => { event.stopPropagation(); onQuickAction(item, action) },
              onKeyDown: (event) => { event.stopPropagation() } },
            h(Icon, { name: action === 'comment' ? 'message' : action === 'assign' ? 'user' : 'check-circle', size: 12 }),
            t(action === 'comment' ? 'actComment' : action === 'assign' ? 'actAssign' : 'actResolve')))) : null),
        h('span', { className: 'ztw-item-go', 'aria-hidden': true }, h(Icon, { name: 'chevron-right', size: 18 })))
    }

    function Timeline(props) {
      const { t, history, users } = props
      if (!history || history.length === 0) return h('p', { className: 'ztw-muted', style: { margin: 0 } }, t('noHistory'))
      return h('ol', { className: 'ztw-timeline' }, history.slice(0, 12).map((entry, index) => {
        const actor = displayName(users, entry.actor) || entry.actor || '?'
        const initial = String(actor).trim().slice(0, 1).toUpperCase() || '?'
        return h('li', { key: entry.id || index, className: 'ztw-tl-item' },
          h('span', { className: 'ztw-avatar', 'aria-hidden': true }, initial),
          h('div', { className: 'ztw-tl-main' },
            h('div', { className: 'ztw-tl-head' },
              h('span', { className: 'ztw-tl-actor' }, actor),
              h('span', { className: 'ztw-tl-action' }, actionText(t, entry.action)),
              h('time', { className: 'ztw-tl-date' }, dateTime(entry.date))),
            entry.comment ? h('div', { className: 'ztw-tl-comment' }, entry.comment) : null))
      }))
    }

    function SettingsForm(props) {
      const t = props.t
      const initial = (props.state && props.state.settings) || { baseUrl: '', account: '' }
      const [baseUrl, setBaseUrl] = useState(initial.baseUrl || '')
      const [account, setAccount] = useState(initial.account || '')
      const [password, setPassword] = useState('')
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState(null)
      const credential = Boolean(props.state && props.state.passwordConfigured)
      const submitDisabled = busy || !baseUrl.trim() || !account.trim() || (!credential && !password)

      const submit = async () => {
        setBusy(true); setMessage(null)
        try {
          const next = await api('settings', { baseUrl, account, password: password || undefined })
          props.onState(next)
          setPassword('')
          const result = await api('test')
          setMessage({ ok: true, text: t('connOk') + ': ' + result.site.baseUrl + ' · ' + result.account })
        } catch (error) {
          setMessage({ ok: false, text: (error.code ? '[' + error.code + '] ' : '') + (error.message || t('unknownError')) })
        } finally { setBusy(false) }
      }

      return h('section', { className: 'ztw-settings' },
        h('div', { className: 'ztw-section-head' },
          h('div', { className: 'ztw-section-icon' }, h(Icon, { name: 'lock', size: 20 })),
          h('div', null,
            h('h2', { className: 'ztw-section-title' }, t('connectionTitle')),
            h('p', { className: 'ztw-section-desc' }, t('connectionDesc')))),
        h('div', { className: 'ztw-formgrid' },
          h('label', { className: 'ztw-field' },
            h('span', { className: 'ztw-label' }, t('baseUrl')),
            h('input', { className: 'ztw-input', value: baseUrl, placeholder: 'https://zentao.example.com/biz', onChange: (e) => setBaseUrl(e.target.value) })),
          h('label', { className: 'ztw-field' },
            h('span', { className: 'ztw-label' }, t('account')),
            h('input', { className: 'ztw-input', value: account, autoComplete: 'off', onChange: (e) => setAccount(e.target.value) })),
          h('label', { className: 'ztw-field ztw-field-wide' },
            h('span', { className: 'ztw-label' }, t('password')),
            h('input', { className: 'ztw-input', type: 'password', value: password, autoComplete: 'current-password',
              placeholder: credential ? t('passwordSaved') : '', onChange: (e) => setPassword(e.target.value) }))),
        h('p', { className: 'ztw-hint', style: { marginTop: 10 } }, t('urlHint') + ' ' + t('saveHint')),
        h('div', { className: 'ztw-formfoot' },
          h(Btn, { kind: 'primary', disabled: submitDisabled, onClick: () => { void submit() } }, busy ? t('saving') : t('save')),
          props.onClose ? h(Btn, { kind: 'ghost', onClick: props.onClose }, t('backWork')) : null),
        message ? h('div', { className: 'ztw-alert ' + (message.ok ? 'ztw-alert-success' : 'ztw-alert-error'), role: 'status', style: { marginTop: 12 } },
          h(Icon, { name: message.ok ? 'check-circle' : 'alert', size: 16 }), h('span', null, message.text)) : null,
        h('p', { className: 'ztw-fineprint' }, t('credentialNote')))
    }

    function ActionDialog(props) {
      const t = props.t
      const { kind, item, action, users, busy, error } = props
      const [comment, setComment] = useState('')
      const [assignedTo, setAssignedTo] = useState('')
      const [resolution, setResolution] = useState('fixed')
      const [resolvedBuild, setResolvedBuild] = useState('trunk')
      const [resolvedDate, setResolvedDate] = useState(today())
      const [duplicateBug, setDuplicateBug] = useState('')
      const [openedBuild, setOpenedBuild] = useState('trunk')
      const [left, setLeft] = useState('0')

      useEffect(() => {
        if (typeof window === 'undefined') return undefined
        const onKey = (event) => { if (event.key === 'Escape' && !busy) props.onCancel() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [busy, props.onCancel])

      const label = action === 'comment' ? t('actComment') : action === 'assign' ? t('actAssign') : action === 'resolve' ? t('actResolve') : action === 'close' ? t('actClose') : t('actActivate')
      const kindLabel = t(KIND_META[kind] ? KIND_META[kind].label : 'kindBug')
      const actionIcon = action === 'comment' ? 'message' : action === 'assign' || action === 'activate' ? 'user' : action === 'resolve' ? 'check' : 'lock'
      const field = (text, input) => h('label', { className: 'ztw-field' }, h('span', { className: 'ztw-label' }, text), input)
      const hasText = (value) => String(value || '').trim().length > 0
      const duplicateOk = resolution !== 'duplicate' || (hasText(duplicateBug) && Number.isFinite(Number(duplicateBug.trim())))
      const canSubmit = action === 'comment' ? hasText(comment) : action === 'assign' ? hasText(assignedTo) : action === 'resolve' ? (hasText(resolvedBuild) && duplicateOk) : action === 'activate' ? hasText(openedBuild) : true

      const submit = () => {
        if (!canSubmit) return
        const payload = { action, kind: kind || 'bug', id: item.id }
        if (action === 'comment') payload.comment = comment
        if (action === 'assign') {
          payload.assignedTo = assignedTo.trim(); payload.comment = comment
          if (kind === 'story') payload.status = item.status
          if (kind === 'task') { payload.executionId = item.executionId; payload.left = Number(left) }
        }
        if (action === 'resolve') {
          payload.resolution = resolution; payload.resolvedBuild = resolvedBuild.trim() || 'trunk'
          payload.resolvedDate = resolvedDate; payload.comment = comment
          if (resolution === 'duplicate') payload.duplicateBug = Number(duplicateBug)
        }
        if (action === 'close') payload.comment = comment
        if (action === 'activate') {
          payload.openedBuild = openedBuild.split(/[,，]/).map((s) => s.trim()).filter(Boolean)
          payload.assignedTo = assignedTo.trim(); payload.comment = comment
        }
        props.onSubmit(payload)
      }

      const fields = []
      if (action === 'assign' || action === 'activate') {
        fields.push(field(t('actAssignee'), h('input', { className: 'ztw-input', list: 'ztw-users-' + item.id, value: assignedTo, placeholder: t('assignToPh'), onChange: (e) => setAssignedTo(e.target.value) })));
        if (users && users.length) fields.push(h('datalist', { id: 'ztw-users-' + item.id }, users.slice(0, 500).map((u) => h('option', { key: u.account, value: u.account }, u.name))));
        if (kind === 'task' && action === 'assign') {
          fields.push(field(t('left'), h('input', { className: 'ztw-input', type: 'number', min: 0, step: '0.5', value: left, onChange: (e) => setLeft(e.target.value) })));
          if (!item.executionId) fields.push(h('p', { className: 'ztw-hint' }, t('execId')));
        }
      }
      if (action === 'resolve') {
        fields.push(field(t('resolution'), h('select', { className: 'ztw-select', value: resolution, onChange: (e) => setResolution(e.target.value) },
          RESOLUTIONS.map(([value, text]) => h('option', { key: value, value }, text + ' (' + value + ')')))));
        fields.push(field(t('resolvedBuild'), h('input', { className: 'ztw-input', value: resolvedBuild, onChange: (e) => setResolvedBuild(e.target.value) })));
        fields.push(field(t('date'), h('input', { className: 'ztw-input', value: resolvedDate, onChange: (e) => setResolvedDate(e.target.value) })));
        if (resolution === 'duplicate') fields.push(field(t('duplicateBug'), h('input', { className: 'ztw-input', inputMode: 'numeric', value: duplicateBug, onChange: (e) => setDuplicateBug(e.target.value) })));
      }
      if (action === 'activate') fields.push(field(t('openedBuild'), h('input', { className: 'ztw-input', value: openedBuild, onChange: (e) => setOpenedBuild(e.target.value) })));
      fields.push(field(action === 'comment' ? t('commentContent') : t('senderComment'), h('textarea', { className: 'ztw-textarea', value: comment, placeholder: t('commentPh'), autoFocus: action === 'comment', onChange: (e) => setComment(e.target.value) })));

      return h('div', { className: 'ztw-overlay', role: 'presentation', onClick: (event) => { if (event.target === event.currentTarget && !busy) props.onCancel() } },
        h('div', { className: 'ztw-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': label },
          h('div', { className: 'ztw-modal-head' },
            h('div', { className: 'ztw-modalsymbol' }, h(Icon, { name: actionIcon, size: 20 })),
            h('div', { className: 'ztw-modalheadcopy' }, h('h2', { className: 'ztw-modaltitle' }, label + ' · ' + kindLabel + ' #' + item.id)),
            h('button', { type: 'button', className: 'ztw-iconbtn ztw-modalclose', 'aria-label': t('close'), disabled: busy, onClick: props.onCancel }, h(Icon, { name: 'close', size: 16 }))),
          h('div', { className: 'ztw-modalbody' },
            h('div', { className: 'ztw-modalitem' }, item.title),
            h('div', { className: 'ztw-alert ztw-alert-warn' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('confirmHint'))),
            ...fields),
          error ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert', style: { marginTop: 12 } }, h(Icon, { name: 'alert', size: 16 }), h('span', null, error)) : null,
          h('div', { className: 'ztw-modalfoot' },
            h(Btn, { disabled: busy, onClick: props.onCancel }, t('cancel')),
            h(Btn, { kind: 'primary', disabled: busy || !canSubmit, onClick: submit }, busy ? t('submitting') : t('submit')))))
    }

    function DetailView(props) {
      const { t, detail, notice, onBack, onAction, actionDialog, actionBusy, actionError, onCloseAction, onSubmitAction } = props
      const item = detail.item
      const users = detail.users || []
      const meta = KIND_META[item.kind] || KIND_META.bug
      const overdue = isOverdue(item)
      const facts = [
        [t('dAssignee'), displayName(users, item.assignedTo) || '—'],
        [t('dOpenedBy'), displayName(users, item.openedBy) || '—'],
        [t('dOpenedDate'), dateTime(item.openedDate) || '—'],
        [t('dUpdated'), dateTime(item.lastEditedDate) || '—'],
        [t('dDeadline'), item.deadline ? dateOnly(item.deadline) : '—'],
        [t('dProduct'), item.productName || '—'],
      ]
      const chips = [
        h(Pill, { key: 'status', tone: statusTone(item.status) }, statusText(t, item.status)),
        overdue ? h(Pill, { key: 'overdue', tone: 'danger' }, t('overdue')) : null,
        hasNumber(item.severity) ? h(Pill, { key: 'sev', tone: sevTone(item.severity) }, 'S' + item.severity) : null,
        hasNumber(item.pri) ? h(Pill, { key: 'pri', tone: priTone(item.pri) }, 'P' + item.pri) : null,
      ]
      const actionButtons = [
        h(Btn, { key: 'comment', kind: 'primary', icon: 'message', onClick: () => onAction('comment') }, t('actComment')),
        h(Btn, { key: 'assign', kind: 'ghost', icon: 'user', onClick: () => onAction('assign') }, t('actAssign')),
      ]
      if (item.kind === 'bug') {
        actionButtons.push(h(Btn, { key: 'resolve', kind: 'ghost', icon: 'check-circle', onClick: () => onAction('resolve') }, t('actResolve')));
        actionButtons.push(h(Btn, { key: 'close', kind: 'ghost', icon: 'lock', onClick: () => onAction('close') }, t('actClose')));
        actionButtons.push(h(Btn, { key: 'activate', kind: 'ghost', icon: 'refresh', onClick: () => onAction('activate') }, t('actActivate')));
      }

      return h('div', { className: 'ztw-detail' },
        h('div', { className: 'ztw-detailbar' },
          h(Btn, { kind: 'ghost', icon: 'arrow-left', onClick: onBack }, t('back')),
          item.url ? h('a', { className: 'ztw-link', href: item.url, target: '_blank', rel: 'noreferrer' }, h(Icon, { name: 'external', size: 15 }), t('viewInZenTao')) : null),
        notice ? h('div', { className: 'ztw-alert ztw-alert-success', role: 'status' }, h(Icon, { name: 'check-circle', size: 16 }), h('span', null, notice)) : null,
        h('section', { className: 'ztw-herocard ztw-kind-' + item.kind },
          h('div', { className: 'ztw-herocard-top' },
            h('span', { className: 'ztw-kindmark' }, h(Icon, { name: meta.icon, size: 20 })),
            h('span', { className: 'ztw-herocard-id' }, t(meta.code) + ' · #' + item.id),
            h('span', { className: 'ztw-herocard-pills' }, chips)),
          h('h1', { className: 'ztw-detailtitle' }, item.title),
          h('div', { className: 'ztw-facts' }, facts.map(([key, value], index) =>
            h('div', { key: index, className: 'ztw-fact' }, h('div', { className: 'ztw-fact-k' }, key), h('div', { className: 'ztw-fact-v' }, value))))),
        h('div', { className: 'ztw-actionbar' },
          h('span', { className: 'ztw-actionbar-label' }, t('actions')),
          ...actionButtons),
        h('div', { className: 'ztw-detailgrid' },
          h('section', { className: 'ztw-panel' },
            h('h3', { className: 'ztw-panel-title' }, h(Icon, { name: 'message', size: 15 }), t('description')),
            detail.description ? h('pre', { className: 'ztw-desc' }, detail.description) : h('p', { className: 'ztw-muted' }, t('noDescription'))),
          h('section', { className: 'ztw-panel' },
            h('h3', { className: 'ztw-panel-title' }, h(Icon, { name: 'history', size: 15 }), t('history')),
            h(Timeline, { t, history: detail.history, users }))),
        actionDialog ? h(ActionDialog, { key: actionDialog, t, kind: item.kind, item, action: actionDialog, users, busy: actionBusy, error: actionError, onCancel: onCloseAction, onSubmit: onSubmitAction }) : null)
    }

    function Panel(props) {
      const t = props.t
      const [boot, setBoot] = useState(null)
      const [bootError, setBootError] = useState('')
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [kind, setKind] = useState('overview')
      const [filter, setFilter] = useState('assignedTo')
      const [searchInput, setSearchInput] = useState('')
      const [searchQuery, setSearchQuery] = useState('')
      const [page, setPage] = useState(1)
      const [list, setList] = useState(null)
      const [loading, setLoading] = useState(false)
      const [listError, setListError] = useState('')
      const [overview, setOverview] = useState(null)
      const [overviewLoading, setOverviewLoading] = useState(false)
      const [overviewError, setOverviewError] = useState('')
      const [detail, setDetail] = useState(null)
      const [detailError, setDetailError] = useState('')
      const [detailLoading, setDetailLoading] = useState(false)
      const [actionDialog, setActionDialog] = useState(null)
      const [actionBusy, setActionBusy] = useState(false)
      const [actionError, setActionError] = useState('')
      const [notice, setNotice] = useState('')
      const [tick, setTick] = useState(0)
      const searchRef = useRef(null)

      const errorText = (error) => (error && error.code ? '[' + error.code + '] ' : '') + (error && error.message ? error.message : String(error || t('unknownError')))

      const loadState = useCallback(async () => {
        try { const value = await api('state'); setBoot(value); setBootError('') }
        catch (error) { setBootError(errorText(error)) }
      }, [t])

      useEffect(() => { void loadState() }, [loadState])

      const hasDetail = Boolean(detail)
      useEffect(() => {
        if (kind === 'overview' || !boot?.settings?.baseUrl || !boot.passwordConfigured || settingsOpen || hasDetail) return undefined
        let alive = true
        setLoading(true); setListError('')
        api('list', searchQuery
          ? { kind, query: searchQuery, page, pageSize: 20 }
          : { kind, filter, scope: filterScope(kind, filter), page, pageSize: 20 })
          .then((value) => { if (alive) setList(value) })
          .catch((error) => { if (alive) setListError(errorText(error)) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [boot, boot?.settings?.baseUrl, boot?.passwordConfigured, kind, filter, searchQuery, page, tick, settingsOpen, hasDetail, t])

      useEffect(() => {
        if (kind !== 'overview' || !boot?.settings?.baseUrl || !boot.passwordConfigured || settingsOpen || hasDetail) return undefined
        let alive = true
        setOverviewLoading(true); setOverviewError('')
        api('overview')
          .then((value) => { if (alive) setOverview(value) })
          .catch((error) => { if (alive) setOverviewError(errorText(error)) })
          .finally(() => { if (alive) setOverviewLoading(false) })
        return () => { alive = false }
      }, [boot, boot?.settings?.baseUrl, boot?.passwordConfigured, kind, tick, settingsOpen, hasDetail, t])

      const openDetail = async (item, initialAction) => {
        setDetail(null); setDetailError(''); setDetailLoading(true); setNotice(''); setActionDialog(null); setActionError('')
        try { setDetail(await api('detail', { kind: item.kind, id: item.id })); if (initialAction) setActionDialog(initialAction) }
        catch (error) { setDetailError(errorText(error)) }
        finally { setDetailLoading(false) }
      }

      const reloadDetail = async () => {
        if (!detail) return
        try { setDetail(await api('detail', { kind: detail.item.kind, id: detail.item.id })) } catch { /* keep the stale detail */ }
      }

      const runAction = async (payload) => {
        setActionBusy(true); setActionError('')
        try {
          const result = await api('act', payload)
          setActionDialog(null)
          const message = result && typeof result.message === 'string' ? result.message.trim() : ''
          setNotice(t('actDone') + (message && message !== '成功' ? ': ' + message : ''))
          await reloadDetail()
          setTick((n) => n + 1)
        } catch (error) { setActionError(errorText(error)) }
        finally { setActionBusy(false) }
      }

      const handleSettingsState = (next) => {
        setBoot(next); setBootError(''); setSettingsOpen(true)
        setDetail(null); setDetailError(''); setDetailLoading(false); setActionDialog(null); setActionError(''); setNotice('')
        setSearchInput(''); setSearchQuery('')
        setList(null); setOverview(null); setOverviewError(''); setOverviewLoading(false); setPage(1); setTick((n) => n + 1)
      }

      const configured = Boolean(boot?.settings?.baseUrl)
      const ready = configured && Boolean(boot?.passwordConfigured)
      const refreshing = loading || overviewLoading

      useEffect(() => {
        if (kind === 'overview' || settingsOpen || !ready) return undefined
        const onKeyDown = (event) => {
          if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return
          const target = event.target
          const tag = target && target.tagName ? String(target.tagName).toLowerCase() : ''
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return
          event.preventDefault()
          if (searchRef.current) searchRef.current.focus()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [kind, settingsOpen, ready])

      const hero = h('header', { className: 'ztw-hero' },
        h('div', { className: 'ztw-brand' },
          h('span', { className: 'ztw-mark' }, h(Icon, { name: 'logo', size: 26 })),
          h('div', null,
            h('div', { className: 'ztw-eyebrow' }, t('eyebrow')),
            h('h1', { className: 'ztw-title' }, t('title')),
            h('p', { className: 'ztw-sub' }, t('subtitle')))),
        h('div', { className: 'ztw-hero-actions' },
          configured ? h('span', { className: 'ztw-conn', title: t('connected') },
            h('span', { className: 'ztw-dot' }),
            h('span', { className: 'ztw-conntext' }, hostOf(boot.settings.baseUrl)),
            h('span', { className: 'ztw-conntail' }, '· ' + (boot.settings.account || ''))) : null,
          configured ? h('button', { type: 'button', className: 'ztw-iconbtn', title: t('refresh'), 'aria-label': t('refresh'), disabled: refreshing,
            onClick: () => { setNotice(''); if (detail) { void reloadDetail() } else { setTick((n) => n + 1) } } },
            h(Icon, { name: 'refresh', size: 17, className: refreshing ? 'ztw-spin' : '' })) : null,
          boot ? h(Btn, { kind: 'ghost', icon: 'settings', onClick: () => setSettingsOpen(true) }, t('settings')) : null))

      const frame = (...children) => h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, hero, ...children))

      if (bootError) return frame(
        h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + bootError)),
        h('div', null, h(Btn, { icon: 'refresh', onClick: () => { void loadState() } }, t('retry'))))

      if (!boot) return frame(h(ListSkeleton))

      if (settingsOpen || !ready) return frame(
        !configured ? h('div', { className: 'ztw-alert ztw-alert-info' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('noConfig'))) : null,
        configured && !boot.passwordConfigured ? h('div', { className: 'ztw-alert ztw-alert-warn' }, h(Icon, { name: 'lock', size: 16 }), h('span', null, t('passwordMissing'))) : null,
        h(SettingsForm, { t, state: boot, onState: handleSettingsState, onClose: ready ? () => setSettingsOpen(false) : undefined }))

      if (detailLoading) return frame(h('div', { className: 'ztw-muted', style: { padding: '44px 0', textAlign: 'center' } }, t('loading')))

      if (detail) return frame(h(DetailView, {
        t, detail, notice,
        onBack: () => { setDetail(null); setNotice(''); setActionDialog(null); setActionError(''); setDetailError('') },
        onAction: (name) => { setActionError(''); setActionDialog(name) },
        actionDialog, actionBusy, actionError,
        onCloseAction: () => { if (!actionBusy) setActionDialog(null) },
        onSubmitAction: (payload) => { void runAction(payload) },
      }))

      const selectTab = (value) => {
        if (value === kind) return
        setKind(value); setPage(1); setNotice(''); setDetailError(''); setListError(''); setOverviewError('')
        if (value === 'overview' || !filtersForKind(value).includes(filter)) setFilter('assignedTo')
        setList(null); setOverview(null)
      }

      const clearSearch = () => {
        setSearchInput('')
        if (!searchQuery) return
        setSearchQuery(''); setPage(1); setListError(''); setList(null); setLoading(true)
      }

      const submitSearch = (event) => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault()
        const next = searchInput.trim()
        if (!next) { clearSearch(); return }
        setSearchQuery(next); setPage(1); setListError(''); setDetailError(''); setList(null); setLoading(true)
        if (next === searchQuery) setTick((n) => n + 1)
      }

      const tabs = h('div', { className: 'ztw-tabs', role: 'tablist', 'aria-label': t('kindAria') },
        TAB_VALUES.map((value) => {
          const meta = value === 'overview' ? { label: 'kindOverview', icon: 'overview' } : KIND_META[value]
          return h('button', { key: value, type: 'button', role: 'tab', 'aria-selected': kind === value, className: 'ztw-tab',
            onClick: () => selectTab(value) },
          h(Icon, { name: meta.icon, size: 15 }), t(meta.label))
        }))

      const filterOptions = kind === 'overview' ? [] : filtersForKind(kind)
      const filters = kind === 'overview' ? null : h('div', { className: 'ztw-filters', role: 'group', 'aria-label': t('filterAria') },
        filterOptions.map((value) => h('button', { key: value, type: 'button', className: 'ztw-chipbtn' + ((CONTRIBUTE_FILTERS_BY_KIND[kind] || []).includes(value) ? ' ztw-chip-contrib' : ''),
          title: (CONTRIBUTE_FILTERS_BY_KIND[kind] || []).includes(value) ? t('contributeHint') : undefined,
          'aria-pressed': !searchQuery && filter === value,
          onClick: () => {
            if (!searchQuery && filter === value) return
            setFilter(value); setSearchQuery(''); setSearchInput(''); setPage(1); setDetailError(''); setListError(''); setList(null); setLoading(true)
          } }, t(FILTER_LABELS[value]))))

      const searchBox = kind === 'overview' ? null : h('form', { className: 'ztw-search', role: 'search', onSubmit: submitSearch },
        h(Icon, { name: 'search', size: 15, className: 'ztw-searchicon' }),
        h('input', { ref: searchRef, className: 'ztw-searchinput', type: 'search', value: searchInput, onChange: (event) => setSearchInput(event.target.value),
          placeholder: t('searchPh'), 'aria-label': t('searchAria'), 'aria-keyshortcuts': '/' }),
        searchInput || searchQuery ? null : h('kbd', { className: 'ztw-searchhint', 'aria-hidden': true }, '/'),
        searchInput || searchQuery ? h('button', { type: 'button', className: 'ztw-searchclear', title: t('searchClear'), 'aria-label': t('searchClear'), onClick: clearSearch },
          h(Icon, { name: 'close', size: 12 })) : null,
        h('button', { type: 'submit', className: 'ztw-searchgo' }, t('searchSubmit')))

      const pagerList = list || { page, pageTotal: 1, total: 0, items: [] }
      const toolbar = h('div', { className: 'ztw-toolbar' },
        tabs, filters, searchBox, h('span', { className: 'ztw-toolspacer' }),
        kind === 'overview' ? null : h(Pager, { t, list: pagerList, disabled: loading || !list, onPage: setPage }))

      if (kind === 'overview') {
        const view = []
        if (overviewError) view.push(h('div', { key: 'overviewError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + overviewError)))
        if (detailError) view.push(h('div', { key: 'detailError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + detailError)))
        if (overview) view.push(h(OverviewView, { key: 'overview', t, overview, onOpen: (it) => { void openDetail(it) } }))
        else if (overviewLoading || !overviewError) view.push(h(OverviewSkeleton, { key: 'overviewSkeleton' }))
        return frame(toolbar, ...view)
      }

      const content = []
      if (detailError) content.push(h('div', { key: 'detailError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + detailError)))
      if (listError) content.push(h('div', { key: 'listError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('listFailed') + ': ' + listError)))
      if (loading && !list) content.push(h(ListSkeleton, { key: 'skeleton' }))
      else if (list && list.items.length === 0) content.push(h(EmptyState, { key: 'empty', t, onRefresh: () => setTick((n) => n + 1) }))
      else if (list) content.push(h('div', { key: 'list', className: 'ztw-list' }, list.items.map((item) =>
        h(ItemCard, { key: item.kind + ':' + item.id, t, item, users: list.users || [], onOpen: (it) => { void openDetail(it) },
          onQuickAction: (it, action) => { void openDetail(it, action) } }))))

      const searchInfo = list && list.search ? h('div', { key: 'searchInfo', className: 'ztw-searchmeta', role: 'status' },
        h(Icon, { name: 'search', size: 14, className: 'ztw-searchicon' }),
        h('span', null, t('searchMeta') + ' “' + list.search.query + '” · ' + t('searchAcross') + ' · ' + t('searchScanned') + ' ' + list.search.scanned + ' / ' + list.search.totalInScope),
        list.search.truncated ? h('span', { className: 'ztw-searchwarn' }, t('searchTruncated')) : null) : null

      return frame(toolbar, searchInfo, list ? h(StatCards, { t, list }) : null, ...content)
    }

    function SidebarIcon(props) {
      const size = props.size || 16
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        h('path', { d: 'M7 9h10M7 13h6M7 17h4' }))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ensureStyles(), 'dsh-zentao-web: styles')
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-zentao-web: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('main', () => ctx.slots.register(
          { name: 'main', key: PANEL_ID, locale: NS, inject: () => ({ t }) },
          Panel,
        ))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
          { name: 'sidebar.panellist', id: PANEL_ID, order: 26, label: () => t('nav'), locale: NS },
          (owner = {}) => h('span', { style: { display: 'inline-flex', alignItems: 'center' } }, h(SidebarIcon, { size: owner.size || 16 })),
        ))
      },
    }
  },
})

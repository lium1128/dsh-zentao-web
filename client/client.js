window.__ModuleLoader__.load({
  id: 'dsh-zentao-web',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React
    const NS = 'dsh-zentao-web'
    const PANEL_ID = 'dsh-zentao-web'
    const CSS = ".ztw-required { color: var(--ztw-danger); font-weight: 700; }\n.ztw-root, .ztw-root * { box-sizing: border-box; }\n.ztw-root {\n  --ztw-accent: var(--dsw-alias-state-business-primary, #0a66d6);\n  --ztw-accent-strong: var(--dsw-alias-button-primary-fill, #0a66d6);\n  --ztw-on-accent: var(--dsw-alias-label-primary-foreground, #fff);\n  --ztw-bg: var(--dsw-alias-bg-base, #f6f7f9);\n  --ztw-surface: var(--dsw-alias-bg-layer-1, #fff);\n  --ztw-surface-2: var(--dsw-alias-bg-layer-2, #f1f3f5);\n  --ztw-text: var(--dsw-alias-label-primary, #17181c);\n  --ztw-text-2: var(--dsw-alias-label-secondary, #5b6270);\n  --ztw-text-3: var(--dsw-alias-label-tertiary, #6b7280);\n  --ztw-line: var(--dsw-alias-border-l3, rgba(20, 28, 45, .14));\n  --ztw-line-soft: var(--dsw-alias-border-l2, rgba(20, 28, 45, .08));\n  --ztw-line-strong: color-mix(in srgb, var(--ztw-text) 26%, transparent);\n  --ztw-hover: var(--dsw-alias-interactive-bg-hover, rgba(20, 28, 45, .045));\n  --ztw-success: var(--dsw-alias-state-success-primary, #0b7d50);\n  --ztw-warn: var(--dsw-alias-state-warning-primary, #a15c07);\n  --ztw-danger: var(--dsw-alias-state-error-primary, #b42318);\n  --ztw-kind-bug: var(--ztw-danger);\n  --ztw-kind-story: var(--ztw-accent);\n  --ztw-kind-task: var(--ztw-success);\n  --ztw-radius-sm: 4px;\n  --ztw-radius: 6px;\n  --ztw-radius-lg: 8px;\n  --ztw-shadow-sm: 0 1px 2px rgb(16 24 40 / 4%);\n  --ztw-shadow: 0 18px 48px -20px rgb(10 16 28 / 32%), 0 4px 12px rgb(10 16 28 / 10%);\n  position: relative; height: 100%; overflow: auto; container-type: inline-size; container-name: ztw-panel;\n  background: var(--ztw-bg); color: var(--ztw-text);\n  font: 13px/1.5 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;\n}\n.ztw-root button, .ztw-root input, .ztw-root select, .ztw-root textarea { font-family: inherit; }\n.ztw-root button { touch-action: manipulation; }\n.ztw-root a { color: var(--ztw-accent); text-decoration: none; }\n.ztw-root a:hover { text-decoration: underline; text-underline-offset: 2px; }\n.ztw-root :is(button, a, input, select, textarea, summary):focus-visible { outline: 2px solid color-mix(in srgb, var(--ztw-accent) 75%, transparent); outline-offset: 2px; }\n.ztw-icon { flex: none; display: block; }\n.ztw-accent { color: var(--ztw-accent); } .ztw-success { color: var(--ztw-success); } .ztw-warn { color: var(--ztw-warn); } .ztw-danger { color: var(--ztw-danger); }\n.ztw-muted { color: var(--ztw-text-3); } .ztw-hover { color: var(--ztw-text-2); }\n.ztw-shell { width: 100%; max-width: 1680px; margin: 0 auto; padding: 0 clamp(12px, 1.5vw, 16px) 36px; display: flex; flex-direction: column; }\n.ztw-hero { display: flex; align-items: center; gap: 12px 20px; flex-wrap: wrap; padding: 18px 0 16px; border-bottom: 1px solid var(--ztw-line); }\n.ztw-brand { flex: 1 1 320px; min-width: 0; display: flex; align-items: center; gap: 11px; }\n.ztw-mark { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: var(--ztw-radius-lg); color: var(--ztw-on-accent); background: var(--ztw-accent); }\n.ztw-eyebrow { font-size: 9.5px; line-height: 1.4; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--ztw-text-3); }\n.ztw-title { margin: 1px 0 0; font-size: 20px; line-height: 1.25; font-weight: 680; letter-spacing: -.02em; }\n.ztw-sub { margin: 2px 0 0; font-size: 12px; line-height: 1.5; color: var(--ztw-text-2); overflow-wrap: anywhere; }\n.ztw-hero-actions { flex: none; display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: wrap; }\n.ztw-accountmenu { position: relative; }\n.ztw-conn { display: inline-flex; align-items: center; gap: 7px; max-width: 280px; min-height: 34px; padding: 5px 10px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text-2); font-size: 12px; line-height: 1.35; cursor: pointer; }\n.ztw-conn:hover { border-color: var(--ztw-line-strong); color: var(--ztw-text); }\n.ztw-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--ztw-success); }\n.ztw-conntext { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 650; color: var(--ztw-text); }\n.ztw-conntail { flex: none; color: var(--ztw-text-3); }\n.ztw-accountpop { position: absolute; right: 0; top: calc(100% + 6px); z-index: 40; width: 288px; padding: 8px; background: var(--ztw-surface); border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); box-shadow: var(--ztw-shadow); }\n.ztw-accountpophead { padding: 3px 8px 7px; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--ztw-text-3); }\n.ztw-accountitem { display: block; width: 100%; text-align: left; padding: 8px 9px; border: 1px solid transparent; border-radius: var(--ztw-radius); background: transparent; color: var(--ztw-text); cursor: pointer; }\n.ztw-accountitem:hover { background: var(--ztw-hover); }\n.ztw-accountitem-active { background: color-mix(in srgb, var(--ztw-accent) 7%, transparent); border-color: color-mix(in srgb, var(--ztw-accent) 28%, transparent); }\n.ztw-accountitemname { font-size: 12.5px; font-weight: 650; overflow-wrap: anywhere; }\n.ztw-accountitemmeta { margin-top: 2px; font-size: 11px; color: var(--ztw-text-3); overflow-wrap: anywhere; }\n.ztw-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 6px 12px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text); font-size: 12.5px; line-height: 1.35; font-weight: 600; white-space: nowrap; cursor: pointer; transition: background-color .16s ease, border-color .16s ease, color .16s ease; }\n.ztw-btn:hover:not(:disabled) { background: var(--ztw-hover); border-color: var(--ztw-line-strong); }\n.ztw-btn:active:not(:disabled) { background: color-mix(in srgb, var(--ztw-text) 8%, transparent); }\n.ztw-btn:disabled { opacity: .45; cursor: default; }\n.ztw-btn-primary { border-color: var(--ztw-accent-strong); background: var(--ztw-accent-strong); color: var(--ztw-on-accent); }\n.ztw-btn-primary:hover:not(:disabled) { border-color: color-mix(in srgb, var(--ztw-accent-strong) 86%, #000); background: color-mix(in srgb, var(--ztw-accent-strong) 86%, #000); }\n.ztw-btn-ghost { border-color: transparent; background: transparent; color: var(--ztw-text-2); }\n.ztw-btn-ghost:hover:not(:disabled) { border-color: transparent; background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-btn-danger { color: var(--ztw-danger); }\n.ztw-btn-danger:hover:not(:disabled) { border-color: color-mix(in srgb, var(--ztw-danger) 35%, transparent); background: color-mix(in srgb, var(--ztw-danger) 7%, transparent); }\n.ztw-iconbtn { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; flex: none; border: 1px solid transparent; border-radius: var(--ztw-radius); background: transparent; color: var(--ztw-text-2); cursor: pointer; transition: background-color .16s ease, color .16s ease; }\n.ztw-iconbtn:hover:not(:disabled) { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-iconbtn:disabled { opacity: .45; cursor: default; }\n.ztw-spin { animation: ztw-spin .8s linear infinite; }\n@keyframes ztw-spin { to { transform: rotate(360deg); } }\n.ztw-pill { display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border-radius: var(--ztw-radius-sm); font-size: 10.5px; line-height: 1; font-weight: 650; white-space: nowrap; color: var(--ztw-text-2); background: var(--ztw-surface-2); }\n.ztw-tone-neutral { color: var(--ztw-text-2); background: color-mix(in srgb, var(--ztw-text) 6%, transparent); }\n.ztw-tone-info { color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 10%, transparent); }\n.ztw-tone-success { color: var(--ztw-success); background: color-mix(in srgb, var(--ztw-success) 10%, transparent); }\n.ztw-tone-warn { color: var(--ztw-warn); background: color-mix(in srgb, var(--ztw-warn) 11%, transparent); }\n.ztw-tone-danger { color: var(--ztw-danger); background: color-mix(in srgb, var(--ztw-danger) 10%, transparent); }\n.ztw-tone-muted { color: var(--ztw-text-3); background: color-mix(in srgb, var(--ztw-text) 5%, transparent); }\n.ztw-tabs, .ztw-filters { display: inline-flex; align-items: center; flex-wrap: wrap; align-self: flex-start; max-width: 100%; gap: 2px; padding: 3px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius); background: var(--ztw-surface-2); }\n.ztw-tab { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 12px; border: 1px solid transparent; border-radius: var(--ztw-radius-sm); background: transparent; color: var(--ztw-text-2); font-size: 12.5px; font-weight: 550; white-space: nowrap; cursor: pointer; transition: background-color .16s ease, color .16s ease, border-color .16s ease; }\n.ztw-tab:hover { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-tab[aria-selected='true'] { border-color: var(--ztw-line); background: var(--ztw-surface); color: var(--ztw-text); font-weight: 650; box-shadow: var(--ztw-shadow-sm); }\n.ztw-tablabel { overflow: hidden; text-overflow: ellipsis; }\n.ztw-filters { gap: 1px; }\n.ztw-chipbtn { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px; border: 0; border-radius: var(--ztw-radius-sm); background: transparent; color: var(--ztw-text-2); font-size: 12px; font-weight: 550; white-space: nowrap; cursor: pointer; }\n.ztw-chipbtn:hover { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-chipbtn[aria-pressed='true'] { background: var(--ztw-surface); color: var(--ztw-text); font-weight: 650; box-shadow: var(--ztw-shadow-sm); }\n.ztw-filters .ztw-linkbtn { display: inline-flex; align-items: center; height: 28px; padding: 0 8px; border-radius: var(--ztw-radius-sm); font-size: 12px; font-weight: 600; text-decoration: none; }\n.ztw-filters .ztw-linkbtn:hover { background: var(--ztw-hover); text-decoration: none; }\n.ztw-chip-contrib { margin-left: 5px; box-shadow: inset 1px 0 0 var(--ztw-line); border-radius: 0 var(--ztw-radius-sm) var(--ztw-radius-sm) 0; }\n.ztw-chip-contrib[aria-pressed='true'] { box-shadow: inset 1px 0 0 var(--ztw-line), var(--ztw-shadow-sm); }\n.ztw-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid var(--ztw-line-soft); }\n.ztw-toolspacer { flex: 1 1 auto; }\n.ztw-search { display: flex; align-items: center; gap: 6px; flex: 0 1 280px; min-width: 190px; height: 34px; padding: 0 4px 0 10px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text-3); transition: border-color .16s ease, box-shadow .16s ease; }\n.ztw-search:focus-within { border-color: var(--ztw-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ztw-accent) 12%, transparent); }\n.ztw-searchicon { flex: none; }\n.ztw-searchinput { flex: 1; min-width: 0; height: 30px; border: 0; outline: none; background: transparent; color: var(--ztw-text); font-size: 12.5px; }\n.ztw-searchinput::placeholder { color: var(--ztw-text-3); }\n.ztw-searchhint { flex: none; border: 1px solid var(--ztw-line-soft); border-radius: 3px; padding: 0 4px; font-size: 10px; color: var(--ztw-text-3); }\n.ztw-searchclear { flex: none; }\n.ztw-searchgo { flex: none; height: 26px; min-height: 0; padding: 0 8px; border: 0; border-radius: var(--ztw-radius-sm); background: transparent; color: var(--ztw-accent); font-size: 12px; font-weight: 600; cursor: pointer; }\n.ztw-searchgo:hover { background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); }\n.ztw-searchmeta { display: flex; align-items: center; gap: 6px 10px; flex-wrap: wrap; padding: 8px 11px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius); background: var(--ztw-surface); font-size: 12px; color: var(--ztw-text-2); }\n.ztw-searchmeta > span:first-of-type { font-weight: 600; color: var(--ztw-text); }\n.ztw-searchwarn { display: flex; gap: 6px; align-items: center; margin-top: 4px; font-size: 11.5px; color: var(--ztw-warn); }\n.ztw-pager { display: flex; align-items: center; gap: 5px; margin-left: auto; }\n.ztw-pagerbtn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-sm); background: var(--ztw-surface); color: var(--ztw-text-2); cursor: pointer; }\n.ztw-pagerbtn:hover:not(:disabled) { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-pagerbtn:disabled { opacity: .4; cursor: default; }\n.ztw-pagelabel { min-width: 54px; text-align: center; font-size: 11.5px; font-variant-numeric: tabular-nums; color: var(--ztw-text-2); }\n.ztw-alert { display: flex; align-items: flex-start; gap: 7px; padding: 9px 11px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); font-size: 12px; line-height: 1.55; color: var(--ztw-text-2); }\n.ztw-alert-info { border-color: color-mix(in srgb, var(--ztw-accent) 25%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-accent) 5%, var(--ztw-surface)); color: color-mix(in srgb, var(--ztw-accent) 75%, var(--ztw-text)); }\n.ztw-alert-success { border-color: color-mix(in srgb, var(--ztw-success) 28%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-success) 5%, var(--ztw-surface)); color: color-mix(in srgb, var(--ztw-success) 78%, var(--ztw-text)); }\n.ztw-alert-warn { border-color: color-mix(in srgb, var(--ztw-warn) 30%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-warn) 5%, var(--ztw-surface)); color: color-mix(in srgb, var(--ztw-warn) 78%, var(--ztw-text)); }\n.ztw-alert-error { border-color: color-mix(in srgb, var(--ztw-danger) 30%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-danger) 5%, var(--ztw-surface)); color: color-mix(in srgb, var(--ztw-danger) 78%, var(--ztw-text)); }\n.ztw-alertclose { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 0; border-radius: var(--ztw-radius-sm); background: transparent; color: currentColor; cursor: pointer; opacity: .75; }\n.ztw-alertclose:hover { background: color-mix(in srgb, currentColor 12%, transparent); opacity: 1; }\n.ztw-scenenotice { align-items: center; }\n.ztw-body { display: grid; grid-template-columns: 108px minmax(0, 1fr); gap: 10px; align-items: start; padding-top: 14px; }\n.ztw-side { position: sticky; top: 0; min-width: 0; display: flex; flex-direction: column; gap: 7px; }\n.ztw-sidenavlabel { padding: 1px 8px 3px; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--ztw-text-3); }\n.ztw-side .ztw-tabs { display: flex; flex-direction: column; align-items: stretch; gap: 2px; width: 100%; align-self: stretch; padding: 0; border: 0; border-radius: 0; background: transparent; }\n.ztw-side .ztw-tab { width: 100%; height: 36px; justify-content: flex-start; gap: 8px; padding: 0 8px; border-color: transparent; border-radius: var(--ztw-radius); color: var(--ztw-text-2); font-size: 12.5px; }\n.ztw-side .ztw-tab .ztw-icon { color: var(--ztw-text-3); }\n.ztw-side .ztw-tab:hover { background: var(--ztw-hover); color: var(--ztw-text); }\n.ztw-side .ztw-tab[aria-selected='true'] { border-color: transparent; background: color-mix(in srgb, var(--ztw-accent) 8%, transparent); color: var(--ztw-text); box-shadow: inset 2px 0 0 var(--ztw-accent); }\n.ztw-side .ztw-tab[aria-selected='true'] .ztw-icon { color: var(--ztw-accent); }\n.ztw-main { min-width: 0; display: flex; flex-direction: column; gap: 16px; }\n.ztw-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); overflow: hidden; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); }\n.ztw-stat { --stat: var(--ztw-text-3); position: relative; overflow: hidden; min-width: 0; padding: 13px 16px 12px; border: 0; border-right: 1px solid var(--ztw-line-soft); border-radius: 0; background: transparent; box-shadow: none; }\n.ztw-stat:last-child { border-right: 0; }\n.ztw-stat::after { display: none; }\n.ztw-stat-k { display: flex; align-items: center; gap: 6px; font-size: 11.5px; line-height: 1.35; font-weight: 600; color: var(--ztw-text-2); }\n.ztw-stat-k::before { content: ''; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--stat); }\n.ztw-stat-v { margin-top: 4px; font-size: 24px; line-height: 1.1; font-weight: 680; letter-spacing: -.02em; color: var(--ztw-text); font-variant-numeric: tabular-nums; }\n.ztw-stat-s { margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; line-height: 1.35; color: var(--ztw-text-3); }\n.ztw-stat-zero .ztw-stat-v { color: var(--ztw-text-3); }\n.ztw-stat-accent { --stat: var(--ztw-accent); }\n.ztw-stat-info { --stat: var(--ztw-accent); }\n.ztw-stat-review { --stat: color-mix(in srgb, var(--ztw-accent) 55%, var(--ztw-warn)); }\n.ztw-stat-danger { --stat: var(--ztw-danger); }\n.ztw-stat-warn { --stat: var(--ztw-warn); }\n.ztw-ovstats { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n.ztw-list { display: flex; flex-direction: column; gap: 0; overflow: hidden; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); }\n.ztw-item { position: relative; display: flex; width: 100%; align-items: flex-start; gap: 10px; padding: 12px 12px 11px 14px; border: 0; border-bottom: 1px solid var(--ztw-line-soft); border-radius: 0; background: transparent; color: var(--ztw-text); font: inherit; text-align: left; cursor: pointer; box-shadow: none; transition: background-color .16s ease; }\n.ztw-item:last-child { border-bottom: 0; }\n.ztw-item::before { display: none; }\n.ztw-item:hover { border-color: var(--ztw-line-soft); background: var(--ztw-surface-2); box-shadow: none; transform: none; }\n.ztw-item:focus-visible { outline-offset: -2px; }\n.ztw-kind-bug { --kind: var(--ztw-kind-bug); } .ztw-kind-story { --kind: var(--ztw-kind-story); } .ztw-kind-task { --kind: var(--ztw-kind-task); }\n.ztw-item-icon { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--kind, var(--ztw-text-2)); background: color-mix(in srgb, var(--kind, var(--ztw-text-2)) 9%, var(--ztw-surface)); }\n.ztw-item-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }\n.ztw-item-head { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; min-width: 0; }\n.ztw-item-id { font-size: 10.5px; font-weight: 700; letter-spacing: .03em; color: var(--ztw-text-3); white-space: nowrap; }\n.ztw-item-title { margin: 0; font-size: 13.5px; line-height: 1.45; font-weight: 600; color: var(--ztw-text); overflow-wrap: anywhere; }\n.ztw-item-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 11px; margin-top: 3px; font-size: 11.5px; line-height: 1.45; color: var(--ztw-text-3); }\n.ztw-meta-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }\n.ztw-meta-danger { color: var(--ztw-danger); }\n.ztw-item-go { flex: none; align-self: center; color: var(--ztw-text-3); opacity: 0; transition: opacity .16s ease; }\n.ztw-item:hover .ztw-item-go, .ztw-item:focus-visible .ztw-item-go, .ztw-item-active .ztw-item-go { opacity: 1; }\n.ztw-item-check { flex: none; margin: 7px 0 0; width: 14px; height: 14px; accent-color: var(--ztw-accent); }\n.ztw-item-active { border-color: var(--ztw-line-soft); background: color-mix(in srgb, var(--ztw-accent) 6%, var(--ztw-surface)); box-shadow: inset 2px 0 0 var(--ztw-accent); }\n.ztw-itembtns { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-top: 3px; }\n.ztw-quickbtn { display: inline-flex; align-items: center; gap: 4px; min-height: 24px; height: 24px; padding: 0 7px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius-sm); background: transparent; color: var(--ztw-text-2); font-size: 11px; font-weight: 550; cursor: pointer; }\n.ztw-quickbtn:hover { border-color: var(--ztw-line); background: var(--ztw-surface); color: var(--ztw-text); }\n.ztw-quick-resolve { color: var(--ztw-success); }\n.ztw-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 42px 20px; border: 1px dashed var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); text-align: center; }\n.ztw-empty-art { width: 48px; height: 48px; display: grid; place-items: center; border-radius: var(--ztw-radius-lg); background: var(--ztw-surface-2); color: var(--ztw-text-2); }\n.ztw-empty-title { margin: 6px 0 0; font-size: 14px; font-weight: 650; color: var(--ztw-text); }\n.ztw-empty-hint { max-width: 360px; margin: 0 0 6px; font-size: 12px; line-height: 1.55; color: var(--ztw-text-2); }\n.ztw-skel, .ztw-shimmer { background: linear-gradient(90deg, var(--ztw-surface-2) 25%, color-mix(in srgb, var(--ztw-text) 5%, var(--ztw-surface-2)) 37%, var(--ztw-surface-2) 63%); background-size: 400% 100%; animation: ztw-shimmer 1.4s ease infinite; border-radius: var(--ztw-radius); }\n@keyframes ztw-shimmer { 0% { background-position: 100% 0; } 100% { background-position: 0 0; } }\n.ztw-list > .ztw-skelitem { border-radius: 0; box-shadow: none; }\n.ztw-skelitem { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--ztw-line-soft); border-bottom: 0; background: var(--ztw-surface); }\n.ztw-list > .ztw-skelitem:last-child { border-bottom: 0; }\n.ztw-skelsymbol { flex: none; width: 30px; height: 30px; border-radius: var(--ztw-radius); }\n.ztw-skelmain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; }\n.ztw-skelline { height: 10px; border-radius: 3px; }\n.ztw-skel { height: 12px; }\n.ztw-ovskel { height: 72px; border-radius: 0; border-right: 1px solid var(--ztw-line-soft); }\n.ztw-ovskel:last-child { border-right: 0; }\n.ztw-ovhead { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin: 0; }\n.ztw-ovtitle { margin: 3px 0 0; font-size: 21px; line-height: 1.25; font-weight: 680; letter-spacing: -.02em; color: var(--ztw-text); }\n.ztw-ovsub { margin: 5px 0 0; max-width: 760px; font-size: 12px; line-height: 1.6; color: var(--ztw-text-2); }\n.ztw-ovstamp { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; font-size: 11px; color: var(--ztw-text-3); }\n.ztw-ovsection-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; margin: 4px 0 0; }\n.ztw-ovsection-title { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 13px; line-height: 1.35; font-weight: 650; color: var(--ztw-text); }\n.ztw-ovsection-title .ztw-icon { color: var(--ztw-text-2); }\n.ztw-ovsection-sub { margin: 4px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--ztw-text-3); }\n.ztw-overview { display: flex; flex-direction: column; gap: 12px; }\n.ztw-workspace { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }\n.ztw-master { min-width: 0; display: flex; flex-direction: column; gap: 14px; container-type: inline-size; container-name: ztw-master; }\n.ztw-detailpane { min-width: 0; }\n.ztw-detailpane .ztw-detailgrid { grid-template-columns: minmax(0, 1fr); }\n.ztw-detailpane .ztw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.ztw-detailback { display: none; }\n.ztw-detailclose { display: inline-flex; }\n.ztw-detailstate { display: flex; flex-direction: column; gap: 12px; padding: 14px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); }\n.ztw-detailstatebar { display: flex; align-items: center; gap: 8px; }\n.ztw-detail { display: flex; flex-direction: column; gap: 12px; min-width: 0; }\n.ztw-detailbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\n.ztw-herocard { position: relative; overflow: hidden; padding: 15px 17px 16px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); box-shadow: none; }\n.ztw-herocard::after { display: none; }\n.ztw-herocard > * { position: static; z-index: auto; }\n.ztw-herocard.ztw-kind-bug { border-top: 2px solid var(--ztw-danger); } .ztw-herocard.ztw-kind-story { border-top: 2px solid var(--ztw-accent); } .ztw-herocard.ztw-kind-task { border-top: 2px solid var(--ztw-success); }\n.ztw-herocard-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }\n.ztw-kindmark { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--kind, var(--ztw-text-2)); background: color-mix(in srgb, var(--kind, var(--ztw-text-2)) 9%, var(--ztw-surface)); }\n.ztw-herocard-id { font-size: 11.5px; font-weight: 700; letter-spacing: .03em; color: var(--ztw-text-2); }\n.ztw-herocard-pills { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }\n.ztw-detailtitle { margin: 11px 0 14px; font-size: clamp(17px, 1.5vw, 20px); line-height: 1.4; font-weight: 650; letter-spacing: -.01em; color: var(--ztw-text); overflow-wrap: anywhere; }\n.ztw-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px 16px; padding-top: 13px; border-top: 1px solid var(--ztw-line-soft); }\n.ztw-fact { min-width: 0; }\n.ztw-fact-k { font-size: 10.5px; line-height: 1.4; font-weight: 550; color: var(--ztw-text-3); }\n.ztw-fact-v { margin-top: 2px; font-size: 12px; line-height: 1.45; font-weight: 550; color: var(--ztw-text); overflow-wrap: anywhere; }\n.ztw-actionbar { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; padding: 7px 9px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); }\n.ztw-actionbar-label { margin-right: 2px; font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--ztw-text-3); }\n.ztw-actionbar .ztw-btn { min-height: 29px; padding: 4px 9px; font-size: 12px; }\n.ztw-actionbar .ztw-btn-ghost { border-color: transparent; }\n.ztw-actionbar .ztw-btn-ghost:hover:not(:disabled) { border-color: transparent; background: var(--ztw-hover); }\n.ztw-detailgrid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 12px; align-items: start; }\n.ztw-panel { min-width: 0; padding: 14px 16px 15px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); box-shadow: none; }\n.ztw-panel-title { display: flex; align-items: center; gap: 6px; margin: 0 0 11px; font-size: 11.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--ztw-text-2); }\n.ztw-desc { margin: 0; font-size: 12.5px; line-height: 1.75; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ztw-text); tab-size: 2; }\n.ztw-timeline { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n.ztw-tl-item { position: relative; display: flex; gap: 9px; padding: 0 0 14px; }\n.ztw-tl-item:not(:last-child)::before { content: ''; position: absolute; left: 11px; top: 26px; bottom: 0; width: 1px; background: var(--ztw-line-soft); }\n.ztw-tl-item:last-child { padding-bottom: 0; }\n.ztw-avatar { flex: none; width: 24px; height: 24px; border-radius: var(--ztw-radius-sm); display: grid; place-items: center; font-size: 10px; font-weight: 700; color: var(--ztw-text-2); background: var(--ztw-surface-2); border: 1px solid var(--ztw-line-soft); z-index: 1; }\n.ztw-tl-main { flex: 1; min-width: 0; }\n.ztw-tl-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 3px 7px; }\n.ztw-tl-actor { font-size: 12px; font-weight: 650; }\n.ztw-tl-action { font-size: 11.5px; color: var(--ztw-text-2); }\n.ztw-tl-date { margin-left: auto; font-size: 10.5px; color: var(--ztw-text-3); white-space: nowrap; }\n.ztw-tl-comment { margin-top: 5px; padding: 7px 9px; border-radius: var(--ztw-radius); background: var(--ztw-surface-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ztw-text); }\n.ztw-tl-files { display: flex; flex-wrap: wrap; gap: 4px 8px; margin-top: 5px; }\n.ztw-tl-file { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; color: var(--ztw-accent); }\n.ztw-link { display: inline-flex; align-items: center; gap: 5px; padding: 4px 6px; border-radius: var(--ztw-radius-sm); font-size: 11.5px; color: var(--ztw-accent); }\n.ztw-link:hover { background: color-mix(in srgb, var(--ztw-accent) 8%, transparent); text-decoration: none; }\n.ztw-linkbtn { padding: 0 2px; border: 0; background: none; color: var(--ztw-accent); font: inherit; font-size: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }\n.ztw-hint { margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--ztw-text-3); }\n.ztw-settings { display: flex; flex-direction: column; gap: 18px; }\n.ztw-section-head { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 14px; }\n.ztw-section-icon { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); }\n.ztw-section-title { margin: 0; font-size: 15px; font-weight: 650; }\n.ztw-section-desc { margin: 3px 0 0; font-size: 12px; line-height: 1.55; color: var(--ztw-text-2); }\n.ztw-acctgrid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: 18px 22px; align-items: start; }\n.ztw-acctheading { margin: 0; font-size: 13px; font-weight: 650; }\n.ztw-acctdesc { margin: 4px 0 10px; font-size: 11.5px; line-height: 1.55; color: var(--ztw-text-3); }\n.ztw-acctlist { display: flex; flex-direction: column; gap: 6px; }\n.ztw-acctrow { padding: 10px 12px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); }\n.ztw-acctrow-active { border-color: color-mix(in srgb, var(--ztw-accent) 35%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-accent) 4%, var(--ztw-surface)); box-shadow: inset 2px 0 0 var(--ztw-accent); }\n.ztw-acctrow-editing { border-color: var(--ztw-accent); }\n.ztw-acctrowtop { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\n.ztw-acctmain { min-width: 0; flex: 1 1 150px; }\n.ztw-acctname { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--ztw-text); overflow-wrap: anywhere; }\n.ztw-acctbadge { flex: none; display: inline-flex; align-items: center; padding: 1px 6px; border-radius: var(--ztw-radius-sm); font-size: 10px; font-weight: 650; color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 10%, transparent); }\n.ztw-acctmeta { margin-top: 4px; font-size: 11px; line-height: 1.45; color: var(--ztw-text-3); overflow-wrap: anywhere; }\n.ztw-acctactions { display: flex; align-items: center; flex-wrap: wrap; gap: 3px; }\n.ztw-acctactions .ztw-btn { min-height: 27px; padding: 3px 7px; font-size: 11px; }\n.ztw-acctconfirm { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 9px; padding-top: 9px; border-top: 1px dashed var(--ztw-line); font-size: 11.5px; line-height: 1.5; color: var(--ztw-text-2); }\n.ztw-acctconfirmactions { display: flex; gap: 6px; }\n.ztw-acctempty { padding: 15px 13px; border: 1px dashed var(--ztw-line-strong); border-radius: var(--ztw-radius); color: var(--ztw-text-3); font-size: 12px; line-height: 1.55; }\n.ztw-acctform { padding: 13px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface-2); }\n.ztw-acctformhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }\n.ztw-acctfields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; }\n.ztw-acctfields .ztw-field-wide { grid-column: 1 / -1; }\n.ztw-formgrid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 12px 16px; }\n.ztw-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }\n.ztw-field-wide { grid-column: 1 / -1; }\n.ztw-label { font-size: 11.5px; font-weight: 600; color: var(--ztw-text-2); }\n.ztw-input, .ztw-select, .ztw-textarea { width: 100%; min-height: 36px; padding: 7px 10px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text); font: inherit; font-size: 12.5px; line-height: 1.5; outline: none; transition: border-color .16s ease, box-shadow .16s ease; }\n.ztw-input:hover, .ztw-select:hover, .ztw-textarea:hover { border-color: var(--ztw-line-strong); }\n.ztw-input:focus, .ztw-select:focus, .ztw-textarea:focus { border-color: color-mix(in srgb, var(--ztw-accent) 55%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ztw-accent) 12%, transparent); }\n.ztw-input::placeholder, .ztw-textarea::placeholder { color: var(--ztw-text-3); }\n.ztw-input:disabled, .ztw-select:disabled { opacity: .55; }\n.ztw-textarea { min-height: 96px; resize: vertical; line-height: 1.65; }\n.ztw-checkrow { display: flex; align-items: center; gap: 8px; grid-column: 1 / -1; padding: 7px 0; font-size: 12.5px; color: var(--ztw-text-2); cursor: pointer; }\n.ztw-checkrow input { width: 15px; height: 15px; accent-color: var(--ztw-accent); }\n.ztw-formfoot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 16px; }\n.ztw-fineprint { margin: 12px 0 0; font-size: 11px; color: var(--ztw-text-3); }\n.ztw-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding: 6vh 16px 24px; overflow: auto; background: rgb(9 12 20 / 44%); backdrop-filter: blur(3px); }\n.ztw-modal { width: min(580px, 100%); padding: 20px 22px 22px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); color: var(--ztw-text); box-shadow: var(--ztw-shadow); }\n.ztw-modal.ztw-modallg { width: min(720px, 100%); }\n.ztw-modal.ztw-modalxl { width: min(900px, 100%); }\n.ztw-modal-head { position: sticky; top: 0; z-index: 2; display: flex; align-items: flex-start; gap: 10px; margin: -20px -22px 14px; padding: 16px 22px 13px; border-bottom: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius-lg) var(--ztw-radius-lg) 0 0; background: var(--ztw-surface); }\n.ztw-modalsymbol { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); }\n.ztw-modalheadcopy { flex: 1; min-width: 0; }\n.ztw-modaltitle { margin: 0; font-size: 16px; line-height: 1.35; font-weight: 650; }\n.ztw-modalclose { flex: none; }\n.ztw-modalitem { padding: 8px 10px; border-radius: var(--ztw-radius); background: var(--ztw-surface-2); color: var(--ztw-text-2); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }\n.ztw-modalbody { display: flex; flex-direction: column; gap: 11px; }\n.ztw-modalfoot { position: sticky; bottom: 0; z-index: 2; display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin: 16px -22px -22px; padding: 13px 22px 15px; border-top: 1px solid var(--ztw-line-soft); border-radius: 0 0 var(--ztw-radius-lg) var(--ztw-radius-lg); background: var(--ztw-surface); }\n.ztw-dformgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px 14px; }\n.ztw-dformgrid .ztw-field-wide { grid-column: 1 / -1; }\n.ztw-dformgrid .ztw-textarea { min-height: 108px; }\n.ztw-more { padding: 9px 11px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius); background: color-mix(in srgb, var(--ztw-surface-2) 55%, var(--ztw-surface)); }\n.ztw-moresummary { font-size: 12px; font-weight: 650; color: var(--ztw-text-2); cursor: pointer; }\n.ztw-more[open] > .ztw-moresummary { color: var(--ztw-text); }\n.ztw-moregrid { margin-top: 11px; }\n.ztw-attach { display: flex; flex-direction: column; gap: 7px; margin-top: 2px; padding-top: 12px; border-top: 1px solid var(--ztw-line-soft); }\n.ztw-attachtitle { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 12.5px; font-weight: 650; }\n.ztw-filedrop { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px 12px; border: 1px dashed var(--ztw-line-strong); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text-2); font-size: 12px; cursor: pointer; transition: border-color .16s ease, color .16s ease, background-color .16s ease; }\n.ztw-filedrop:hover, .ztw-filedrop.ztw-dragging { border-color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 5%, var(--ztw-surface)); color: var(--ztw-accent); }\n.ztw-fileinput { display: none; }\n.ztw-filelist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }\n.ztw-fileitem { display: flex; align-items: center; gap: 7px; padding: 5px 8px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius); background: var(--ztw-surface); font-size: 12px; }\n.ztw-filename { flex: 1; min-width: 0; overflow-wrap: anywhere; }\n.ztw-filemeta { flex: none; font-size: 11px; color: var(--ztw-text-3); }\n.ztw-fileremove { flex: none; width: 26px; height: 26px; min-height: 0; border-radius: var(--ztw-radius-sm); }\n.ztw-creategrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 4px; }\n.ztw-createcard { display: flex; align-items: flex-start; gap: 9px; padding: 12px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius); background: var(--ztw-surface); color: var(--ztw-text); text-align: left; cursor: pointer; transition: border-color .16s ease, background-color .16s ease; }\n.ztw-createcard:hover { border-color: color-mix(in srgb, var(--ztw-accent) 45%, var(--ztw-line)); background: color-mix(in srgb, var(--ztw-accent) 4%, var(--ztw-surface)); }\n.ztw-createicon { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 9%, transparent); }\n.ztw-createcopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.ztw-createtitle { font-size: 12.5px; font-weight: 650; }\n.ztw-createdesc { font-size: 11px; line-height: 1.45; color: var(--ztw-text-3); }\n.ztw-wsbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0 2px; }\n.ztw-wsgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 4px; }\n.ztw-wscard { display: flex; flex-direction: column; gap: 8px; padding: 14px; border: 1px solid var(--ztw-line); border-radius: var(--ztw-radius-lg); background: var(--ztw-surface); transition: border-color .16s ease; }\n.ztw-wscard:hover { border-color: var(--ztw-line-strong); }\n.ztw-wscardhead { display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; }\n.ztw-wsicon { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border-radius: var(--ztw-radius); color: var(--ztw-accent); background: color-mix(in srgb, var(--ztw-accent) 8%, transparent); }\n.ztw-wsname { flex: 1 1 200px; min-width: 0; margin: 0; font-size: 13.5px; line-height: 1.4; font-weight: 650; overflow-wrap: anywhere; }\n.ztw-wsdesc { margin: 0; display: -webkit-box; overflow: hidden; -webkit-line-clamp: 3; -webkit-box-orient: vertical; font-size: 11.5px; line-height: 1.55; color: var(--ztw-text-2); }\n.ztw-wsstats { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11.5px; color: var(--ztw-text-2); }\n.ztw-wsstat b { font-weight: 650; color: var(--ztw-text); }\n.ztw-wsact { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--ztw-line-soft); }\n.ztw-wsact .ztw-btn { min-height: 29px; padding: 4px 9px; font-size: 11.5px; }\n.ztw-wsfoot { margin: 4px 0 0; }\n@container ztw-panel (min-width: 1000px) {\n  .ztw-workspace.ztw-has-detail { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.15fr); gap: 0; }\n  .ztw-workspace.ztw-has-detail .ztw-master { padding-right: 18px; }\n  .ztw-workspace.ztw-has-detail .ztw-detailpane { position: sticky; top: 0; max-height: var(--ztw-detail-height, calc(100vh - 120px)); overflow: auto; padding-left: 18px; border-left: 1px solid var(--ztw-line); scrollbar-gutter: stable; }\n}\n@container ztw-panel (max-width: 999px) {\n  .ztw-workspace.ztw-has-detail .ztw-master { display: none; }\n  .ztw-workspace.ztw-has-detail .ztw-detailback { display: inline-flex; }\n  .ztw-workspace.ztw-has-detail .ztw-detailclose { display: none; }\n}\n@container ztw-panel (max-width: 1199px) {\n  .ztw-body { grid-template-columns: 54px minmax(0, 1fr); gap: 12px; }\n  .ztw-sidenavlabel { display: none; }\n  .ztw-side .ztw-tabs { align-items: center; }\n  .ztw-side .ztw-tab { width: 38px; height: 36px; padding: 0; justify-content: center; }\n  .ztw-side .ztw-tablabel { display: none; }\n}\n@container ztw-panel (max-width: 820px) {\n  .ztw-body { display: block; padding-top: 14px; }\n  .ztw-side { position: static; margin-bottom: 14px; }\n  .ztw-side .ztw-tabs { flex-direction: row; align-items: center; gap: 2px; width: auto; align-self: flex-start; overflow-x: auto; padding: 3px; border: 1px solid var(--ztw-line-soft); border-radius: var(--ztw-radius); background: var(--ztw-surface-2); }\n  .ztw-side .ztw-tab { flex: 0 0 auto; width: auto; height: 30px; padding: 0 11px; justify-content: flex-start; }\n  .ztw-side .ztw-tablabel { display: inline; }\n  .ztw-side .ztw-tab[aria-selected='true'] { border-color: var(--ztw-line); background: var(--ztw-surface); box-shadow: var(--ztw-shadow-sm); }\n}\n@container ztw-panel (max-width: 980px) { .ztw-ovstats { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ztw-ovstats .ztw-stat:nth-child(3) { border-right: 0; } .ztw-ovstats .ztw-stat:nth-child(n+4) { border-top: 1px solid var(--ztw-line-soft); } }\n@media (max-width: 880px) { .ztw-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-stats .ztw-stat:nth-child(2n) { border-right: 0; } .ztw-stats .ztw-stat:nth-child(n+3) { border-top: 1px solid var(--ztw-line-soft); } .ztw-detailgrid { grid-template-columns: minmax(0, 1fr); } .ztw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztw-formgrid { grid-template-columns: 1fr; } .ztw-acctgrid { grid-template-columns: 1fr; } }\n@container ztw-panel (max-width: 760px) {\n  .ztw-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-stats .ztw-stat:nth-child(2n) { border-right: 0; }\n  .ztw-stats .ztw-stat:nth-child(n+3) { border-top: 1px solid var(--ztw-line-soft); }\n  .ztw-ovstats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-ovstats .ztw-stat { border-right: 1px solid var(--ztw-line-soft); border-top: 1px solid var(--ztw-line-soft); }\n  .ztw-ovstats .ztw-stat:nth-child(-n+2) { border-top: 0; }\n  .ztw-ovstats .ztw-stat:nth-child(2n) { border-right: 0; }\n  .ztw-ovstats .ztw-stat:last-child:nth-child(odd) { grid-column: 1 / -1; border-right: 0; }\n  .ztw-detailgrid { grid-template-columns: minmax(0, 1fr); }\n  .ztw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-formgrid { grid-template-columns: 1fr; }\n  .ztw-acctgrid { grid-template-columns: 1fr; }\n  .ztw-toolspacer { display: none; }\n  .ztw-search { flex: 1 1 100%; order: 5; min-width: 0; }\n  .ztw-searchmeta > span:first-of-type { flex-basis: 100%; }\n  .ztw-hero { padding: 14px 0 12px; }\n  .ztw-hero-actions { justify-content: flex-start; }\n  .ztw-title { font-size: 18px; }\n  .ztw-creategrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-wsgrid { grid-template-columns: 1fr; }\n  .ztw-dformgrid { grid-template-columns: 1fr; }\n  .ztw-acctfields { grid-template-columns: 1fr; }\n}\n@container ztw-master (max-width: 620px) {\n  .ztw-master .ztw-ovstats, .ztw-master .ztw-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-master .ztw-ovstats .ztw-stat, .ztw-master .ztw-stats .ztw-stat { border-right: 1px solid var(--ztw-line-soft); border-top: 1px solid var(--ztw-line-soft); }\n  .ztw-master .ztw-ovstats .ztw-stat:nth-child(-n+2), .ztw-master .ztw-stats .ztw-stat:nth-child(-n+2) { border-top: 0; }\n  .ztw-master .ztw-ovstats .ztw-stat:nth-child(2n), .ztw-master .ztw-stats .ztw-stat:nth-child(2n) { border-right: 0; }\n  .ztw-master .ztw-ovstats .ztw-stat:last-child:nth-child(odd) { grid-column: 1 / -1; border-right: 0; }\n}\n@media (max-width: 760px) {\n  .ztw-creategrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .ztw-wsgrid { grid-template-columns: 1fr; }\n  .ztw-dformgrid { grid-template-columns: 1fr; }\n  .ztw-acctfields { grid-template-columns: 1fr; }\n  .ztw-overlay { padding-top: 24px; }\n  .ztw-modal { padding: 16px 16px 18px; }\n  .ztw-modal-head { margin: -16px -16px 12px; padding: 14px 16px 12px; }\n  .ztw-modalfoot { margin: 14px -16px -18px; padding: 12px 16px 14px; }\n}\n@media (max-width: 520px) { .ztw-acctfields { grid-template-columns: 1fr; } .ztw-hero-actions { width: 100%; } .ztw-conn { max-width: 100%; } }\n@media (prefers-reduced-motion: reduce) { .ztw-spin, .ztw-skel, .ztw-shimmer { animation: none !important; } .ztw-item, .ztw-btn { transition: none !important; } }\n";

    const zh = {
      nav: '观止', eyebrow: 'ZENTAO · VANTAGE', title: '观止',
      subtitle: '用禅道网页会话，读取我的缺陷、需求与任务，并直接把状态与备注写回禅道。',
      refresh: '刷新', settings: '设置', close: '关闭', cancel: '取消', back: '返回列表', closeDetail: '关闭详情', detailPane: '详情',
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
      dUpdated: '最后更新', dCompleted: '完成时间', completedAt: '完成于', dDeadline: '截止', dProduct: '产品', dType: '类型', dSeverity: '严重度', dPriority: '优先级',
      description: '描述', history: '最近动态', actions: '操作', noDescription: '（没有描述）', noHistory: '还没有动态',
      actComment: '备注', actAssign: '指派', actAssignee: '接收人', actResolve: '解决', actClose: '关闭', actActivate: '重新激活',
      actConfirm: '确认', actReview: '评审', actChange: '变更', actStart: '开始', actFinish: '完成', actPause: '暂停', actRestart: '继续', actCancel: '取消', actRecordEstimate: '记录工时', actDelete: '删除', deleteHint: '删除后不可恢复，请再次确认。',
      workflowActionTitle: '流程动作', workflowActionHint: '字段来自禅道当前动作表单，提交前请确认。',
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
      credentialNote: '账号与密码只保存在本机（~/.zentao-web/config.json，权限 0600），页面与工具不会返回密码。',
      updateTitle: '插件更新', updateCurrent: '当前版本', updateCheck: '检查更新', updateChecking: '正在检查…', updateLatest: '已是最新版本', updateFound: '发现新版本', updateNow: '立即更新', updateLater: '暂不更新', updateApplying: '正在更新…', updateDone: '更新已完成，正在重新加载…', updateDoneManual: '更新已完成，请刷新或重启 DSH。', updateError: '检查更新失败：', updateHint: '更新会从 GitHub 拉取新版本并重新加载插件。',
      connected: '网页会话已连接', statTotal: '当前结果', statTotalSub: '当前筛选范围', statOpen: '本页待处理', statOpenSub: '尚未结束',
      statOverdue: '本页逾期', statOverdueSub: '已过截止时间', statHigh: '本页高优', statHighSub: 'P1 – P2',
      overdue: '已逾期', updatedAt: '更新于', deadline: '截止', owner: '负责人', viewInZenTao: '在禅道中打开',
      typeCodeBug: '缺陷', typeCodeStory: '需求', typeCodeTask: '任务', retry: '重试', filterAria: '筛选范围', kindAria: '单据类型',
      pageFilterAll: '全部', pageFilterOpen: '未完成', pageFilterDone: '已结束', pageFilterHigh: '高优', pageFilterEmpty: '当前页没有符合筛选条件的条目。', batchSelected: '已选', batchActionPrefix: '批量', selectAll: '全选本页', clearSelection: '清空选择', batchDone: '批量操作完成',
    }

    const en = {
      nav: 'Vantage', eyebrow: 'ZENTAO · VANTAGE', title: 'Vantage',
      subtitle: 'Use your ZenTao web session to read bugs, stories and tasks — and write status and comments straight back.',
      refresh: 'Refresh', settings: 'Settings', close: 'Close', cancel: 'Cancel', back: 'Back to list', closeDetail: 'Close detail', detailPane: 'Details',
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
      dUpdated: 'Last updated', dCompleted: 'Completed at', completedAt: 'Completed', dDeadline: 'Deadline', dProduct: 'Product', dType: 'Type', dSeverity: 'Severity', dPriority: 'Priority',
      description: 'Description', history: 'Recent activity', actions: 'Actions', noDescription: '(no description)', noHistory: 'No activity yet',
      actComment: 'Comment', actAssign: 'Assign', actAssignee: 'Assignee', actResolve: 'Resolve', actClose: 'Close', actActivate: 'Reactivate',
      actConfirm: 'Confirm', actReview: 'Review', actChange: 'Change', actStart: 'Start', actFinish: 'Finish', actPause: 'Pause', actRestart: 'Restart', actCancel: 'Cancel', actRecordEstimate: 'Log effort', actDelete: 'Delete', deleteHint: 'This cannot be undone. Confirm again to delete.',
      workflowActionTitle: 'Workflow action', workflowActionHint: 'Fields come from the live ZenTao action form. Check before submitting.',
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
      credentialNote: 'Accounts and passwords stay on this machine (~/.zentao-web/config.json, mode 0600); the UI and tools never return passwords.',
      updateTitle: 'Plugin updates', updateCurrent: 'Current version', updateCheck: 'Check for updates', updateChecking: 'Checking…', updateLatest: 'You are on the latest version.', updateFound: 'New version available', updateNow: 'Update now', updateLater: 'Not now', updateApplying: 'Updating…', updateDone: 'Update complete. Reloading plugin…', updateDoneManual: 'Update complete. Refresh or restart DSH.', updateError: 'Update check failed: ', updateHint: 'The update pulls the new release from GitHub and reloads the plugin.',
      connected: 'Web session connected', statTotal: 'Results', statTotalSub: 'Current scope', statOpen: 'Open on this page', statOpenSub: 'Still in flow',
      statOverdue: 'Overdue on this page', statOverdueSub: 'Past the deadline', statHigh: 'High priority here', statHighSub: 'P1 – P2',
      overdue: 'Overdue', updatedAt: 'Updated', deadline: 'Deadline', owner: 'Owner', viewInZenTao: 'Open in ZenTao',
      typeCodeBug: 'Bug', typeCodeStory: 'Story', typeCodeTask: 'Task', retry: 'Retry', filterAria: 'Filter scope', kindAria: 'Item type',
      pageFilterAll: 'All', pageFilterOpen: 'Open', pageFilterDone: 'Finished', pageFilterHigh: 'High priority', pageFilterEmpty: 'No items on this page match this filter.', batchSelected: 'Selected', batchActionPrefix: 'Batch', selectAll: 'Select page', clearSelection: 'Clear selection', batchDone: 'Batch action finished',
    }

    Object.assign(zh, {
      create: '新建', workspace: '产品与项目', workspaceTitle: '产品与项目',
      workspaceSub: '浏览禅道里的产品和项目，从卡片直接进入新建或查看。',
      tabProducts: '产品', tabProjects: '项目', loadWorkspace: '正在读取产品与项目…',
      wsEmpty: '暂时没有可查看的条目。', wsStories: '活跃需求', wsBugs: '未解决缺陷', wsProgress: '进度', wsTeam: '团队',
      wsPartial: '这里显示已加载的条目；完整列表请在禅道中查看。', wsSearchPlaceholder: '搜索已加载的产品或项目…', wsCreateStory: '提需求', wsCreateBug: '提 Bug',
      wsCreateTask: '提任务', createTitle: '新建一条记录',
      createHint: '选择要新建的禅道记录类型。将读取禅道自身的真实表单与字段权限。',
      createBugDesc: '带截图、视频与复现步骤', createStoryDesc: '选中产品后直接提需求',
      createTaskDesc: '需要指定执行 ID', createFeedbackDesc: '反馈问题并上传附件',
      createProductDesc: '新建产品并维护负责人', createProjectDesc: '新建项目并设置周期',
      kindFeedback: '反馈', kindProduct: '产品', kindProject: '项目',
      formCreateTitle: '新建', formEditTitle: '编辑', formLoading: '正在读取禅道表单…',
      formFieldsHint: '字段、必填与上传方式来自禅道当前表单；提交结果以禅道返回为准。',
      formSubmit: '提交到禅道', formSubmitting: '正在提交…', formMore: '更多字段',
      formNoChoices: '禅道没有预载选项；可填写 ID 或值（不确定就留空）。',
      formMultiHint: '按住 Ctrl / ⌘ 可多选。', formAttach: '附件',
      formAttachHint: '支持图片、视频和常见文档：单个 ≤ 20MB，总计 ≤ 40MB，最多 8 个。',
      formDrop: '点击选择文件，或把文件拖到这里', formRemove: '移除', formReq: '必填',
      formReqMissing: '还有必填项没填：', formSaved: '已保存到禅道', formNoFields: '这个表单没有可编辑字段。',
      formNeedExec: '新建任务需要一个执行 ID。请填写后加载表单。', execContext: '执行 ID', loadForm: '加载表单',
      formInvalidExec: '请填写数字形式的执行 ID。',
      createNoPerm: '当前禅道账号没有可新建的类型。', noActions: '当前禅道账号对此条目没有可执行的操作。',
      permissionHint: '只显示当前禅道账号有权使用的入口与操作，权限规则与禅道一致。',
      fileTooBig: '单个文件不能超过 20MB：', tooManyFiles: '最多添加 8 个附件。', totalTooBig: '附件总计不能超过 40MB。',
      accountManagerTitle: '禅道账号',
      accountManagerDesc: '保存多个禅道账号，随时切换。列表、详情与可执行操作都会按当前账号的权限重新读取。',
      accountsTitle: '已保存账号', accountsEmpty: '还没有保存的账号，请添加一个。',
      accountsDesc: '切换后，列表、详情与可执行操作都会按当前账号的禅道权限重新读取。',
      accountCurrent: '当前', accountSwitch: '切换', accountSwitching: '切换中…', accountSwitchTitle: '切换禅道账号', accountSwitchHint: '点击切换账号',
      navLabel: '工作区',
      accountEdit: '编辑', accountDelete: '删除', accountDeleteYes: '确认删除',
      accountDeleteConfirm: '确认删除这个账号？', accountDeleteActive: '删除当前账号后会自动切换到下一个账号。',
      accountAddTitle: '添加账号', accountEditTitle: '编辑账号',
      accountLabel: '显示名称（可选）', accountLabelPh: '例如：工作账号 / 测试环境',
      accountPasswordKeep: '留空保留已保存密码', accountPasswordRequired: '请填写密码',
      accountSave: '保存并切换', accountSaveEdit: '保存修改',
      accountSaved: '账号已保存，当前账号已更新', accountSavedTestFailed: '账号已保存，但连接测试失败',
      accountSwitched: '已切换到该账号', accountSwitchTestFailed: '已切换，但连接测试失败',
      accountDeleted: '账号已删除', accountDeleteTestFailed: '账号已删除，但新当前账号的连接测试失败',
    })
    Object.assign(en, {
      create: 'New', workspace: 'Products & projects', workspaceTitle: 'Products & projects',
      workspaceSub: 'Browse ZenTao products and projects, then create or open from a card.',
      tabProducts: 'Products', tabProjects: 'Projects', loadWorkspace: 'Loading products and projects…',
      wsEmpty: 'Nothing to show yet.', wsStories: 'Active stories', wsBugs: 'Open bugs', wsProgress: 'Progress', wsTeam: 'Team',
      wsPartial: 'Showing the loaded rows; open ZenTao for the full list.', wsSearchPlaceholder: 'Search loaded products or projects…', wsCreateStory: 'New story', wsCreateBug: 'New bug',
      wsCreateTask: 'New task', createTitle: 'Create a record',
      createHint: 'Pick a ZenTao record type. We load ZenTao\'s own form and field permissions.',
      createBugDesc: 'With screenshots, video and reproduction steps', createStoryDesc: 'New story for a selected product',
      createTaskDesc: 'Needs an execution ID', createFeedbackDesc: 'Feedback with attachments',
      createProductDesc: 'Create a product and its owners', createProjectDesc: 'Create a project and its dates',
      kindFeedback: 'Feedback', kindProduct: 'Product', kindProject: 'Project',
      formCreateTitle: 'New', formEditTitle: 'Edit', formLoading: 'Loading the ZenTao form…',
      formFieldsHint: 'Fields, requirements and upload rules come from the live ZenTao form; ZenTao validates the save.',
      formSubmit: 'Submit to ZenTao', formSubmitting: 'Submitting…', formMore: 'More fields',
      formNoChoices: 'ZenTao preloaded no choices; enter an ID or value (leave blank if unsure).',
      formMultiHint: 'Hold Ctrl / ⌘ to select more than one.', formAttach: 'Attachments',
      formAttachHint: 'Images, video and common documents: ≤ 20MB each, ≤ 40MB total, up to 8 files.',
      formDrop: 'Choose files, or drop them here', formRemove: 'Remove', formReq: 'Required',
      formReqMissing: 'Still required:', formSaved: 'Saved to ZenTao', formNoFields: 'This form has no editable fields.',
      formNeedExec: 'Creating a task needs an execution ID. Enter one to load the form.', execContext: 'Execution ID', loadForm: 'Load form',
      formInvalidExec: 'Enter a numeric execution ID.',
      createNoPerm: 'This ZenTao account has no permissions to create any record type.', noActions: 'This ZenTao account has no available actions for this item.',
      permissionHint: 'Only entry points and actions this ZenTao account may use are shown, using the same rules as ZenTao.',
      fileTooBig: 'Each file must be 20MB or smaller: ', tooManyFiles: 'You can add at most 8 attachments.', totalTooBig: 'Attachments must total 40MB or less.',
      accountManagerTitle: 'ZenTao accounts',
      accountManagerDesc: 'Save multiple ZenTao accounts and switch any time. Lists, detail and available actions reload with the current account\'s permissions.',
      accountsTitle: 'Saved accounts', accountsEmpty: 'No saved accounts yet. Add one to get started.',
      accountsDesc: 'Switching changes the active ZenTao login; lists, detail and available actions reload with that account\'s permissions.',
      accountCurrent: 'Current', accountSwitch: 'Switch', accountSwitching: 'Switching…', accountSwitchTitle: 'Switch ZenTao account', accountSwitchHint: 'Click to switch account',
      navLabel: 'Workspace',
      accountEdit: 'Edit', accountDelete: 'Delete', accountDeleteYes: 'Delete account',
      accountDeleteConfirm: 'Delete this account?', accountDeleteActive: 'Deleting the current account automatically switches to the next one.',
      accountAddTitle: 'Add an account', accountEditTitle: 'Edit account',
      accountLabel: 'Display name (optional)', accountLabelPh: 'e.g. Work / Staging',
      accountPasswordKeep: 'Leave blank to keep the saved password', accountPasswordRequired: 'Enter a password',
      accountSave: 'Save and switch', accountSaveEdit: 'Save changes',
      accountSaved: 'Account saved and set as current', accountSavedTestFailed: 'Account saved, but the connection test failed',
      accountSwitched: 'Switched to this account', accountSwitchTestFailed: 'Switched, but the connection test failed',
      accountDeleted: 'Account deleted', accountDeleteTestFailed: 'Account deleted, but the new current account failed its connection test',
    })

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
      plus: ['M12 5v14', 'M5 12h14'],
      folder: ['M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
      box: ['M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z', 'M4 7.5 12 12l8-4.5', 'M12 12v9'],
      paperclip: ['M21 11.5 12.3 20.2a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.9 1.9 0 0 1-2.7-2.7l8.2-8.2'],
      edit: ['M4 20h4L20 8l-4-4L4 16v4Z', 'M13.5 6.5 17.5 10.5'],
      upload: ['M12 16V4', 'M6 10l6-6 6 6', 'M4 20h16'],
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
    const WORKFLOW_ACTION_LABELS = {
      confirm: 'actConfirm', confirmBug: 'actConfirm', review: 'actReview', change: 'actChange',
      start: 'actStart', finish: 'actFinish', pause: 'actPause', restart: 'actRestart', cancel: 'actCancel', recordEstimate: 'actRecordEstimate',
      close: 'actClose', activate: 'actActivate',
    }
    const WORKFLOW_ACTION_NAMES_BY_KIND = {
      bug: ['confirm', 'confirmBug'],
      story: ['review', 'change', 'close', 'activate'],
      task: ['start', 'finish', 'pause', 'restart', 'cancel', 'close', 'activate', 'recordEstimate'],
    }
    const CREATE_PERMISSION_KEY = { bug: 'bugCreate', story: 'storyCreate', task: 'taskCreate', feedback: 'feedbackCreate', product: 'productCreate', project: 'projectCreate' }
    function canUseCapability(capabilities, action) {
      if (!capabilities) return false
      if (action === 'comment') return capabilities.comment === true
      const name = action === 'assign' ? 'assignTo' : action
      return Array.isArray(capabilities.actions) && capabilities.actions.includes(name)
    }
    function canCreateKind(permissions, kind) {
      if (!permissions) return false
      return permissions[CREATE_PERMISSION_KEY[kind]] !== false
    }
    const RESOLUTIONS = [
      ['fixed', '已解决'], ['bydesign', '设计如此'], ['duplicate', '重复 Bug'], ['external', '外部原因'],
      ['notrepro', '无法重现'], ['tostory', '转需求'], ['willnotfix', '不予解决'], ['postponed', '延期处理'],
    ]
    const FINISHED = new Set(['closed', 'done', 'cancel', 'cancelled', 'rejected', 'resolved', 'duplicate'])
    const STATUS_ZH = { normal: '正常', active: '激活', resolved: '已解决', closed: '已关闭', draft: '草稿', reviewing: '评审中', changed: '已变更', wait: '未开始', doing: '进行中', done: '已完成', pause: '已暂停', cancel: '已取消', rejected: '已拒绝', duplicate: '重复', postponed: '延期' }
    const STATUS_EN = { normal: 'Normal', active: 'Active', resolved: 'Resolved', closed: 'Closed', draft: 'Draft', reviewing: 'Reviewing', changed: 'Changed', wait: 'Waiting', doing: 'In progress', done: 'Done', pause: 'Paused', cancel: 'Cancelled', rejected: 'Rejected', duplicate: 'Duplicate', postponed: 'Postponed' }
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
    const VIEW_STORAGE_KEY = 'dsh-zentao-web:view:v1'
    function viewStorage() {
      try { return typeof window !== 'undefined' ? window.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null) } catch { return null }
    }
    function readViewSnapshot() {
      try {
        const storage = viewStorage()
        if (!storage) return {}
        const value = JSON.parse(storage.getItem(VIEW_STORAGE_KEY) || '{}')
        return value && typeof value === 'object' ? value : {}
      } catch { return {} }
    }
    function writeViewSnapshot(snapshot) {
      try { const storage = viewStorage(); if (storage) storage.setItem(VIEW_STORAGE_KEY, JSON.stringify(snapshot)) } catch { /* storage unavailable */ }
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
      const { t, overview, onOpen, onCreate, onWorkspace, activeKey } = props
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
            h(ItemCard, { key: item.kind + ':' + item.id, t, item, users: overview.users || [], onOpen, active: activeKey === item.kind + ':' + item.id })))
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
      const { t, item, users, onOpen, onQuickAction, selected, onToggleSelect, active } = props
      const meta = KIND_META[item.kind] || KIND_META.bug
      const assignee = displayName(users, item.assignedTo)
      const overdue = isOverdue(item)
      const dueSoon = isDueSoon(item)
      const sources = Array.isArray(item.sources) ? item.sources : []
      const quickActions = onQuickAction ? (QUICK_ACTIONS_BY_KIND[item.kind] || []).filter((action) => canUseCapability(item.capabilities, action)) : []
      const completionDate = item.closedDate || item.finishedDate || item.resolvedDate || ''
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
        completionDate ? h('span', { key: 'completed', className: 'ztw-meta-item' }, h(Icon, { name: 'check-circle', size: 13 }), t('completedAt') + ' ' + dateOnly(completionDate)) : null,
      ]
      return h('div', { role: 'button', tabIndex: 0, className: 'ztw-item ztw-kind-' + item.kind + (active ? ' ztw-item-active' : ''), 'aria-current': active ? 'true' : undefined, onClick: () => onOpen(item),
        onKeyDown: (event) => { if (event.target !== event.currentTarget) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(item) } } },
        onToggleSelect ? h('input', { type: 'checkbox', className: 'ztw-item-check', checked: Boolean(selected), 'aria-label': t('batchSelected') + ' #' + item.id,
          onClick: (event) => event.stopPropagation(), onChange: () => onToggleSelect(item) }) : null,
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
            entry.comment ? h('div', { className: 'ztw-tl-comment' }, entry.comment) : null,
            Array.isArray(entry.files) && entry.files.length ? h('div', { className: 'ztw-tl-files', style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' } },
              entry.files.map((file, fileIndex) => file.url ? h('a', { key: file.id || fileIndex, className: 'ztw-tl-file', href: file.url, target: '_blank', rel: 'noreferrer',
                style: { display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '12px' } }, h(Icon, { name: 'paperclip', size: 12 }), file.name || ('附件 ' + file.id)) : h('span', { key: file.id || fileIndex, className: 'ztw-tl-file' }, file.name || ('附件 ' + file.id)))) : null))
      }))
    }

    const EMPTY_ACCOUNT_DRAFT = { id: '', label: '', baseUrl: '', account: '', password: '' }

    function SettingsForm(props) {
      const t = props.t
      const accounts = Array.isArray(props.state?.accounts) ? props.state.accounts : []
      const activeAccountId = props.state?.activeAccountId || ''
      const [draft, setDraft] = useState(EMPTY_ACCOUNT_DRAFT)
      const [busy, setBusy] = useState('')
      const [message, setMessage] = useState(null)
      const [deleteConfirmId, setDeleteConfirmId] = useState('')
      const [update, setUpdate] = useState(null)
      const [updateBusy, setUpdateBusy] = useState('')
      const editingId = draft.id
      const draftAccount = accounts.find((item) => item.id === editingId)
      const passwordRequired = !editingId || !draftAccount?.passwordStored
      const submitDisabled = Boolean(busy) || !draft.baseUrl.trim() || !draft.account.trim() || (passwordRequired && !draft.password)

      const setField = (key) => (event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }))
      const failureText = (error) => (error && error.code ? '[' + error.code + '] ' : '') + (error && error.message ? error.message : String(error || t('unknownError')))
      const checkUpdate = async () => {
        setUpdateBusy('check')
        try { setUpdate(await api('update/check')) }
        catch (error) { setUpdate({ error: failureText(error) }) }
        finally { setUpdateBusy('') }
      }
      const applyUpdate = async () => {
        if (!update?.hasUpdate) return
        setUpdateBusy('apply')
        try {
          const applied = await api('update/apply', { version: update.latest })
          setUpdate((prev) => ({ ...prev, hasUpdate: false, applied }))
          setMessage({ ok: true, text: applied.reloading ? t('updateDone') : t('updateDoneManual') })
          if (applied.reloading && typeof window !== 'undefined') setTimeout(() => window.location.reload(), 1600)
        } catch (error) { setUpdate((prev) => ({ ...prev, error: failureText(error) })) }
        finally { setUpdateBusy('') }
      }
      useEffect(() => {
        let alive = true
        api('update/check').then((value) => { if (alive) setUpdate(value) }).catch((error) => { if (alive) setUpdate({ error: failureText(error) }) })
        return () => { alive = false }
      }, [])

      const testActive = async (successText, failedText) => {
        try {
          const result = await api('test')
          setMessage({ ok: true, text: successText + ' · ' + t('connOk') + ': ' + result.site.baseUrl + ' · ' + result.account })
        } catch (error) {
          setMessage({ ok: false, text: failedText + ': ' + failureText(error) })
        }
      }

      const save = async () => {
        if (submitDisabled) return
        setBusy('save'); setMessage(null)
        try {
          const next = await api('accounts/save', {
            ...(editingId ? { id: editingId } : {}),
            label: draft.label.trim(), baseUrl: draft.baseUrl.trim(), account: draft.account.trim(),
            password: draft.password || undefined,
          })
          props.onState(next)
          setDraft(EMPTY_ACCOUNT_DRAFT)
          await testActive(t('accountSaved'), t('accountSavedTestFailed'))
        } catch (error) { setMessage({ ok: false, text: failureText(error) }) }
        finally { setBusy('') }
      }

      const switchTo = async (id) => {
        setBusy('switch:' + id); setMessage(null); setDeleteConfirmId('')
        try {
          const next = await api('accounts/switch', { id })
          props.onState(next)
          setDraft(EMPTY_ACCOUNT_DRAFT)
          await testActive(t('accountSwitched'), t('accountSwitchTestFailed'))
        } catch (error) { setMessage({ ok: false, text: failureText(error) }) }
        finally { setBusy('') }
      }

      const remove = async (id) => {
        setBusy('delete:' + id); setMessage(null)
        try {
          const wasActive = id === activeAccountId
          const next = await api('accounts/delete', { id })
          props.onState(next)
          if (draft.id === id) setDraft(EMPTY_ACCOUNT_DRAFT)
          setDeleteConfirmId('')
          if (wasActive && next.accounts?.length) await testActive(t('accountDeleted'), t('accountDeleteTestFailed'))
          else setMessage({ ok: true, text: t('accountDeleted') })
        } catch (error) { setMessage({ ok: false, text: failureText(error) }) }
        finally { setBusy('') }
      }

      const accountList = accounts.length ? h('div', { className: 'ztw-acctlist' },
        accounts.map((item) => {
          const active = item.id === activeAccountId
          const confirming = deleteConfirmId === item.id
          const name = item.label || item.account
          return h('div', { key: item.id, className: 'ztw-acctrow' + (active ? ' ztw-acctrow-active' : '') + (editingId === item.id ? ' ztw-acctrow-editing' : '') },
            h('div', { className: 'ztw-acctrowtop' },
              h('div', { className: 'ztw-acctmain' },
                h('div', { className: 'ztw-acctname' }, name, active ? h('span', { className: 'ztw-acctbadge' }, t('accountCurrent')) : null),
                h('div', { className: 'ztw-acctmeta', title: item.baseUrl }, (item.label ? item.account + ' · ' : '') + hostOf(item.baseUrl))),
              h('div', { className: 'ztw-acctactions' },
                active ? null : h(Btn, { kind: 'ghost', disabled: Boolean(busy), onClick: () => { void switchTo(item.id) } }, busy === 'switch:' + item.id ? t('accountSwitching') : t('accountSwitch')),
                h(Btn, { kind: 'ghost', disabled: Boolean(busy), onClick: () => { setDraft({ id: item.id, label: item.label || '', baseUrl: item.baseUrl, account: item.account, password: '' }); setMessage(null); setDeleteConfirmId('') } }, t('accountEdit')),
                confirming ? null : h(Btn, { kind: 'ghost', disabled: Boolean(busy), onClick: () => { setDeleteConfirmId(item.id); setMessage(null) } }, t('accountDelete')))),
            confirming ? h('div', { className: 'ztw-acctconfirm' },
              h('span', null, t('accountDeleteConfirm') + (active ? ' ' + t('accountDeleteActive') : '')),
              h('div', { className: 'ztw-acctconfirmactions' },
                h(Btn, { kind: 'danger', disabled: Boolean(busy), onClick: () => { void remove(item.id) } }, t('accountDeleteYes')),
                h(Btn, { disabled: Boolean(busy), onClick: () => setDeleteConfirmId('') }, t('cancel')))) : null)
        })) : h('div', { className: 'ztw-acctempty' }, t('accountsEmpty'))

      const updatePanel = h('div', { className: 'ztw-panel', style: { marginTop: 20, padding: 16 } },
        h('div', { className: 'ztw-section-head' },
          h('div', { className: 'ztw-section-icon' }, h(Icon, { name: 'refresh', size: 20 })),
          h('div', null, h('h3', { className: 'ztw-section-title' }, t('updateTitle')), h('p', { className: 'ztw-section-desc' }, t('updateHint')))),
        h('p', { className: 'ztw-muted' }, t('updateCurrent') + ' ' + (props.state?.version || '—')),
        update?.error ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('updateError') + update.error)) : null,
        update?.hasUpdate ? h('div', { className: 'ztw-alert ztw-alert-warn', role: 'status' }, h(Icon, { name: 'spark', size: 16 }), h('span', null, t('updateFound') + ' · v' + update.latest),
          h('div', { className: 'ztw-formfoot' },
            h(Btn, { kind: 'primary', disabled: updateBusy !== '', onClick: () => { void applyUpdate() } }, updateBusy === 'apply' ? t('updateApplying') : t('updateNow')),
            h(Btn, { disabled: updateBusy !== '', onClick: () => setUpdate((prev) => ({ ...prev, hasUpdate: false, dismissed: true })) }, t('updateLater')))) : null,
        update && !update.error && !update.hasUpdate ? h('div', { className: 'ztw-alert ztw-alert-success', role: 'status' }, h(Icon, { name: 'check-circle', size: 16 }), h('span', null, t('updateLatest'))) : null,
        h('div', { className: 'ztw-formfoot' }, h(Btn, { disabled: updateBusy !== '', onClick: () => { void checkUpdate() } }, updateBusy === 'check' ? t('updateChecking') : t('updateCheck'))))

      return h('section', { className: 'ztw-settings' },
        h('div', { className: 'ztw-section-head' },
          h('div', { className: 'ztw-section-icon' }, h(Icon, { name: 'user', size: 20 })),
          h('div', null,
            h('h2', { className: 'ztw-section-title' }, t('accountManagerTitle')),
            h('p', { className: 'ztw-section-desc' }, t('accountManagerDesc')))),
        h('div', { className: 'ztw-acctgrid' },
          h('div', null,
            h('h3', { className: 'ztw-acctheading' }, t('accountsTitle')),
            h('p', { className: 'ztw-acctdesc' }, t('accountsDesc')),
            accountList),
          h('div', { className: 'ztw-acctform' },
            h('div', { className: 'ztw-acctformhead' },
              h('h3', { className: 'ztw-acctheading' }, editingId ? t('accountEditTitle') : t('accountAddTitle')),
              editingId ? h('button', { type: 'button', className: 'ztw-linkbtn', onClick: () => { setDraft(EMPTY_ACCOUNT_DRAFT); setMessage(null) } }, t('cancel')) : null),
            h('div', { className: 'ztw-acctfields' },
              h('label', { className: 'ztw-field ztw-field-wide' },
                h('span', { className: 'ztw-label' }, t('accountLabel')),
                h('input', { className: 'ztw-input', value: draft.label, placeholder: t('accountLabelPh'), onChange: setField('label') })),
              h('label', { className: 'ztw-field ztw-field-wide' },
                h('span', { className: 'ztw-label' }, t('baseUrl')),
                h('input', { className: 'ztw-input', value: draft.baseUrl, placeholder: 'https://zentao.example.com/biz', onChange: setField('baseUrl') })),
              h('label', { className: 'ztw-field' },
                h('span', { className: 'ztw-label' }, t('account')),
                h('input', { className: 'ztw-input', value: draft.account, autoComplete: 'off', onChange: setField('account') })),
              h('label', { className: 'ztw-field' },
                h('span', { className: 'ztw-label' }, t('password')),
                h('input', { className: 'ztw-input', type: 'password', value: draft.password, autoComplete: 'new-password',
                  placeholder: editingId ? (draftAccount?.passwordStored ? t('passwordSaved') : t('accountPasswordRequired')) : '',
                  onChange: setField('password') }))),
            h('p', { className: 'ztw-hint', style: { marginTop: 10 } }, t('urlHint') + ' ' + t('saveHint')),
            h('div', { className: 'ztw-formfoot' },
              h(Btn, { kind: 'primary', disabled: submitDisabled, onClick: () => { void save() } },
                busy === 'save' ? t('saving') : (editingId && editingId === activeAccountId ? t('accountSaveEdit') : t('accountSave')))))),
        message ? h('div', { className: 'ztw-alert ' + (message.ok ? 'ztw-alert-success' : 'ztw-alert-error'), role: 'status', style: { marginTop: 12 } },
          h(Icon, { name: message.ok ? 'check-circle' : 'alert', size: 16 }), h('span', null, message.text)) : null,
        updatePanel,
        h('div', { className: 'ztw-formfoot' },
          props.onClose ? h(Btn, { kind: 'ghost', onClick: props.onClose }, t('backWork')) : null),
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

      const label = action === 'comment' ? t('actComment') : action === 'assign' ? t('actAssign') : action === 'resolve' ? t('actResolve') : action === 'close' ? t('actClose') : action === 'delete' ? t('actDelete') : t('actActivate')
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
        if (action === 'delete' && kind === 'task') {
          payload.projectId = item.projectId
          payload.executionId = item.executionId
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
      if (action !== 'delete') fields.push(field(action === 'comment' ? t('commentContent') : t('senderComment'), h('textarea', { className: 'ztw-textarea', value: comment, placeholder: t('commentPh'), autoFocus: action === 'comment', onChange: (e) => setComment(e.target.value) })));

      return h('div', { className: 'ztw-overlay', role: 'presentation', onClick: (event) => { if (event.target === event.currentTarget && !busy) props.onCancel() } },
        h('div', { className: 'ztw-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': label },
          h('div', { className: 'ztw-modal-head' },
            h('div', { className: 'ztw-modalsymbol' }, h(Icon, { name: actionIcon, size: 20 })),
            h('div', { className: 'ztw-modalheadcopy' }, h('h2', { className: 'ztw-modaltitle' }, label + ' · ' + kindLabel + (props.batchCount ? ' ×' + props.batchCount : ' #' + item.id))),
            h('button', { type: 'button', className: 'ztw-iconbtn ztw-modalclose', 'aria-label': t('close'), disabled: busy, onClick: props.onCancel }, h(Icon, { name: 'close', size: 16 }))),
          h('div', { className: 'ztw-modalbody' },
            h('div', { className: 'ztw-modalitem' }, props.batchCount ? t('batchSelected') + ' ' + props.batchCount + ' · ' + item.title : item.title),
            h('div', { className: 'ztw-alert ztw-alert-warn' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, action === 'delete' ? t('deleteHint') : t('confirmHint'))),
            ...fields),
          error ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert', style: { marginTop: 12 } }, h(Icon, { name: 'alert', size: 16 }), h('span', null, error)) : null,
          h('div', { className: 'ztw-modalfoot' },
            h(Btn, { disabled: busy, onClick: props.onCancel }, t('cancel')),
            h(Btn, { kind: 'primary', disabled: busy || !canSubmit, onClick: submit }, busy ? t('submitting') : t('submit')))))
    }

    function DetailView(props) {
      const { t, detail, notice, onBack, onAction, onWorkflowAction, actionDialog, actionBusy, actionError, onCloseAction, onSubmitAction, onEdit } = props
      const item = detail.item
      const users = detail.users || []
      const meta = KIND_META[item.kind] || KIND_META.bug
      const overdue = isOverdue(item)
      const facts = [
        [t('dAssignee'), displayName(users, item.assignedTo) || '—'],
        [t('dOpenedBy'), displayName(users, item.openedBy) || '—'],
        [t('dOpenedDate'), dateTime(item.openedDate) || '—'],
        [t('dUpdated'), dateTime(item.lastEditedDate) || '—'],
        [t('dCompleted'), dateTime(item.closedDate || item.finishedDate || item.resolvedDate) || '—'],
        [t('dDeadline'), item.deadline ? dateOnly(item.deadline) : '—'],
        [t('dProduct'), item.productName || '—'],
      ]
      const chips = [
        h(Pill, { key: 'status', tone: statusTone(item.status) }, statusText(t, item.status)),
        overdue ? h(Pill, { key: 'overdue', tone: 'danger' }, t('overdue')) : null,
        hasNumber(item.severity) ? h(Pill, { key: 'sev', tone: sevTone(item.severity) }, 'S' + item.severity) : null,
        hasNumber(item.pri) ? h(Pill, { key: 'pri', tone: priTone(item.pri) }, 'P' + item.pri) : null,
      ]
      const capabilities = detail.capabilities
      const actionButtons = []
      if (canUseCapability(capabilities, 'comment')) actionButtons.push(h(Btn, { key: 'comment', kind: 'primary', icon: 'message', onClick: () => onAction('comment') }, t('actComment')))
      if (canUseCapability(capabilities, 'assign')) actionButtons.push(h(Btn, { key: 'assign', kind: 'ghost', icon: 'user', onClick: () => onAction('assign') }, t('actAssign')))
      if (onEdit && canUseCapability(capabilities, 'edit')) actionButtons.push(h(Btn, { key: 'edit', kind: 'ghost', icon: 'edit', onClick: () => onEdit(item) }, t('formEditTitle')))
      const workflowNames = WORKFLOW_ACTION_NAMES_BY_KIND[item.kind] || []
      const workflowSeen = new Set()
      for (const name of workflowNames) {
        if (!Array.isArray(capabilities.actions) || !capabilities.actions.includes(name)) continue
        const label = t(WORKFLOW_ACTION_LABELS[name] || 'workflowActionTitle')
        if (workflowSeen.has(label)) continue
        workflowSeen.add(label)
        actionButtons.push(h(Btn, { key: 'wf:' + name, kind: 'ghost', onClick: () => onWorkflowAction(name) }, label))
      }
      if (item.kind === 'bug') {
        if (canUseCapability(capabilities, 'resolve')) actionButtons.push(h(Btn, { key: 'resolve', kind: 'ghost', icon: 'check-circle', onClick: () => onAction('resolve') }, t('actResolve')))
        if (canUseCapability(capabilities, 'close')) actionButtons.push(h(Btn, { key: 'close', kind: 'ghost', icon: 'lock', onClick: () => onAction('close') }, t('actClose')))
        if (canUseCapability(capabilities, 'activate')) actionButtons.push(h(Btn, { key: 'activate', kind: 'ghost', icon: 'refresh', onClick: () => onAction('activate') }, t('actActivate')))
      }

      if (canUseCapability(capabilities, 'delete')) actionButtons.push(h(Btn, { key: 'delete', kind: 'ghost', icon: 'close', onClick: () => onAction('delete') }, t('actDelete')))
      return h('div', { className: 'ztw-detail' },
        h('div', { className: 'ztw-detailbar' },
          h(Btn, { kind: 'ghost', icon: 'arrow-left', className: 'ztw-detailback', onClick: onBack }, t('back')),
          h(Btn, { kind: 'ghost', icon: 'close', className: 'ztw-detailclose', onClick: onBack }, t('closeDetail')),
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
        actionButtons.length ? h('div', { className: 'ztw-actionbar' },
          h('span', { className: 'ztw-actionbar-label' }, t('actions')),
          ...actionButtons)
          : h('div', { className: 'ztw-alert ztw-alert-info' }, h(Icon, { name: 'lock', size: 16 }), h('span', null, t('noActions'))),
        h('div', { className: 'ztw-detailgrid' },
          h('section', { className: 'ztw-panel' },
            h('h3', { className: 'ztw-panel-title' }, h(Icon, { name: 'message', size: 15 }), t('description')),
            detail.description ? h('pre', { className: 'ztw-desc' }, detail.description) : h('p', { className: 'ztw-muted' }, t('noDescription'))),
          h('section', { className: 'ztw-panel' },
            h('h3', { className: 'ztw-panel-title' }, h(Icon, { name: 'history', size: 15 }), t('history')),
            h(Timeline, { t, history: detail.history, users }))),
        actionDialog ? h(ActionDialog, { key: actionDialog, t, kind: item.kind, item, action: actionDialog, users, busy: actionBusy, error: actionError, onCancel: onCloseAction, onSubmit: onSubmitAction }) : null)
    }

    const FORM_KIND_LABEL = { bug: 'kindBug', story: 'kindStory', task: 'kindTask', feedback: 'kindFeedback', product: 'kindProduct', project: 'kindProject' }
    const FORM_KIND_ICON = { bug: 'bug', story: 'story', task: 'task', feedback: 'message', product: 'box', project: 'folder' }
    const CREATE_CHOICES = [
      ['bug', 'createBugDesc'], ['story', 'createStoryDesc'], ['task', 'createTaskDesc'],
      ['feedback', 'createFeedbackDesc'], ['product', 'createProductDesc'], ['project', 'createProjectDesc'],
    ]
    const CORE_FORM_FIELDS = new Set([
      'title', 'product', 'project', 'execution', 'module', 'type', 'severity', 'pri', 'steps', 'desc',
      'assignedTo', 'openedBuild', 'deadline', 'executionID', 'name', 'code', 'start', 'end',
      'story', 'task', 'plan', 'branch', 'spec', 'verify', 'feedbackBy', 'source', 'content', 'begin', 'endDate', 'model',
    ])
    const baseFieldName = (name) => String(name || '').replace(/\[\]$/, '')
    const fieldValueEmpty = (value) => {
      if (value === undefined || value === null) return true
      if (Array.isArray(value)) return value.filter((v) => String(v).trim() !== '').length === 0
      if (typeof value === 'boolean') return false
      return String(value).trim() === ''
    }
    function fieldErrorText(t, error) {
      return (error && error.code ? '[' + error.code + '] ' : '') + (error && error.message ? error.message : String(error || t('unknownError')))
    }
    function plainText(value) {
      return String(value || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
    }
    function formatBytes(value) {
      const n = Number(value) || 0
      if (n >= 1048576) return (n / 1048576).toFixed(n >= 10485760 ? 0 : 1) + ' MB'
      if (n >= 1024) return Math.round(n / 1024) + ' KB'
      return n + ' B'
    }
    function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => { const value = String(reader.result || ''); const comma = value.indexOf(','); resolve(comma >= 0 ? value.slice(comma + 1) : value) }
        reader.onerror = () => reject(new Error('FileReader: ' + (reader.error && reader.error.message ? reader.error.message : 'read failed')))
        reader.readAsDataURL(file)
      })
    }

    function CreateMenu(props) {
      const { t, onClose, onPick, permissions, permissionError } = props
      const choices = permissions ? CREATE_CHOICES.filter(([kind]) => canCreateKind(permissions, kind)) : []
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      return h('div', { className: 'ztw-overlay', role: 'presentation', onClick: (event) => { if (event.target === event.currentTarget) onClose() } },
        h('div', { className: 'ztw-modal ztw-modallg', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('createTitle') },
          h('div', { className: 'ztw-modal-head' },
            h('div', { className: 'ztw-modalsymbol' }, h(Icon, { name: 'plus', size: 20 })),
            h('div', { className: 'ztw-modalheadcopy' }, h('h2', { className: 'ztw-modaltitle' }, t('createTitle')), h('p', { className: 'ztw-hint' }, t('createHint'))),
            h('button', { type: 'button', className: 'ztw-iconbtn ztw-modalclose', 'aria-label': t('close'), onClick: onClose }, h(Icon, { name: 'close', size: 16 }))),
          permissionError ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, permissionError)) : null,
          !permissions && !permissionError ? h('p', { className: 'ztw-muted' }, t('formLoading')) : null,
          permissions && choices.length === 0 ? h('p', { className: 'ztw-muted' }, t('createNoPerm')) : null,
          choices.length ? h('div', { className: 'ztw-creategrid' }, choices.map(([kind, desc]) =>
            h('button', { key: kind, type: 'button', className: 'ztw-createcard ztw-kind-' + kind, onClick: () => onPick(kind) },
              h('span', { className: 'ztw-createicon' }, h(Icon, { name: FORM_KIND_ICON[kind], size: 20 })),
              h('span', { className: 'ztw-createcopy' },
                h('span', { className: 'ztw-createtitle' }, t(FORM_KIND_LABEL[kind])),
                h('span', { className: 'ztw-createdesc' }, t(desc)))))) : null,
          h('p', { className: 'ztw-hint', style: { marginTop: 14 } }, t('permissionHint'))))
    }

    function FormField(props) {
      const { t, field: f, value, onChange, index, kind } = props
      const id = 'ztw-form-' + kind + '-' + index
      const label = f.label || f.name
      const choices = Array.isArray(f.choices) ? f.choices : []
      const choiceText = (choice) => {
        const text = choice ? (choice.label ?? choice.text) : null
        return text == null || String(text).trim() === '' ? String(choice?.value ?? '') : String(text)
      }
      const wide = f.type === 'textarea' || f.type === 'multi' || f.type === 'boxgroup' || ['title', 'steps', 'desc', 'content'].includes(f.name)
      const set = (next) => onChange(f.name, next)
      const req = f.required ? h('span', { className: 'ztw-required', title: t('formReq') }, ' *') : null
      if (f.type === 'boolean') {
        return h('label', { className: 'ztw-checkrow', htmlFor: id },
          h('input', { id, type: 'checkbox', checked: Boolean(value), onChange: (event) => set(event.target.checked) }),
          h('span', null, label), req)
      }
      let control = null
      if (f.type === 'textarea') {
        control = h('textarea', { id, className: 'ztw-textarea', rows: f.name === 'steps' ? 5 : 4, value: value == null ? '' : String(value), onChange: (event) => set(event.target.value) })
      } else if ((f.type === 'multi' || f.type === 'boxgroup') && choices.length > 0 && choices.length <= 40) {
        const current = Array.isArray(value) ? value.map(String) : (fieldValueEmpty(value) ? [] : String(value).split(/[,，]/).map((v) => v.trim()).filter(Boolean))
        control = h('select', { id, className: 'ztw-select', multiple: true, size: Math.min(6, Math.max(2, choices.length)), value: current,
          onChange: (event) => set(Array.from(event.target.selectedOptions).map((option) => option.value)) },
          choices.map((choice) => h('option', { key: String(choice.value), value: String(choice.value) }, choiceText(choice))))
      } else if ((f.type === 'multi' || f.type === 'boxgroup') && choices.length > 40) {
        const current = Array.isArray(value) ? value.join(', ') : String(value || '')
        control = h('input', { id, className: 'ztw-input', value: current, placeholder: t('formMultiHint'), onChange: (event) => set(event.target.value) })
      } else if (f.type === 'select' && choices.length > 0) {
        const current = value == null ? '' : String(value)
        const options = choices.map((choice) => h('option', { key: String(choice.value), value: String(choice.value) }, choiceText(choice)))
        if (current && !choices.some((choice) => String(choice.value) === current)) options.unshift(h('option', { key: '__current', value: current }, current))
        options.unshift(h('option', { key: '__empty', value: '' }, '—'))
        control = h('select', { id, className: 'ztw-select', value: current, onChange: (event) => set(event.target.value) }, options)
      } else if (f.type === 'select' || f.type === 'multi' || f.type === 'boxgroup') {
        control = h('input', { id, className: 'ztw-input', value: Array.isArray(value) ? value.join(', ') : (value == null ? '' : String(value)), placeholder: t('formNoChoices'), onChange: (event) => set(f.type === 'select' ? event.target.value : event.target.value) })
      } else {
        control = h('input', { id, className: 'ztw-input', type: 'text', value: value == null ? '' : String(value), autoFocus: f.name === 'title' && kind !== 'task', onChange: (event) => set(event.target.value) })
      }
      return h('div', { className: 'ztw-field' + (wide ? ' ztw-field-wide' : '') },
        h('label', { className: 'ztw-label', htmlFor: id }, label, req),
        control,
        (choices.length === 0 && (f.type === 'select' || f.type === 'multi')) ? h('p', { className: 'ztw-hint' }, t('formNoChoices')) : null,
        f.type === 'multi' && choices.length > 0 && choices.length <= 40 ? h('p', { className: 'ztw-hint' }, t('formMultiHint')) : null)
    }

    function FormDialog(props) {
      const { t, kind, id, onClose, onSaved } = props
      const actionName = props.action ? String(props.action) : ''
      const [schema, setSchema] = useState(null)
      const [values, setValues] = useState({})
      const [files, setFiles] = useState([])
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const [moreOpen, setMoreOpen] = useState(false)
      const [dragOver, setDragOver] = useState(false)
      const [cascadeBusy, setCascadeBusy] = useState(false)
      const [execInput, setExecInput] = useState(props.executionId ? String(props.executionId) : '')
      const [execCtx, setExecCtx] = useState(props.executionId ? String(props.executionId) : '')
      const fileRef = useRef(null)
      const cascadeSeq = useRef(0)
      const needsExec = !actionName && kind === 'task' && !id && !execCtx

      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape' && !busy) onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [busy, onClose])

      useEffect(() => {
        if (needsExec) { setLoading(false); setSchema(null); setError(''); return undefined }
        let alive = true
        setLoading(true); setError(''); setSchema(null); setValues({})
        const request = actionName
          ? api('actionForm', { kind, id, action: actionName })
          : api('form', { kind, id: id || undefined, productId: props.productId || undefined, executionId: execCtx || undefined })
        request
          .then((data) => {
            if (!alive) return
            const loaded = data.schema || null
            setSchema(loaded)
            const next = {}
            for (const f of (loaded && loaded.fields) || []) {
              next[f.name] = f.type === 'boolean' ? Boolean(f.value) : (f.value === undefined || f.value === null ? (f.type === 'multi' ? [] : '') : f.value)
            }
            setValues(next)
          })
          .catch((err) => { if (alive) setError(fieldErrorText(t, err)) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [kind, id, props.productId, execCtx, needsExec, actionName])

      const applyExec = () => {
        const next = String(execInput || '').trim()
        if (!/^\d+$/.test(next) || Number(next) <= 0) { setError(t('formInvalidExec')); return }
        setError(''); setExecCtx(next)
      }

      const refreshProduct = async (productId) => {
        if (actionName || id || (kind !== 'bug' && kind !== 'story')) return
        const seq = ++cascadeSeq.current
        setCascadeBusy(true)
        setError('')
        try {
          const data = await api('form', { kind, productId: String(productId ?? '') })
          if (seq !== cascadeSeq.current || !data.schema) return
          setSchema(data.schema)
          setValues((previous) => {
            const next = {}
            for (const f of data.schema.fields) {
              const old = previous[f.name]
              if (f.type === 'multi' || f.type === 'boxgroup') {
                const allowed = new Set((f.choices || []).map((choice) => String(choice.value)))
                if (Array.isArray(old) && allowed.size) next[f.name] = old.map(String).filter((value) => allowed.has(value))
                else next[f.name] = old === undefined ? (f.value ?? []) : old
              } else if (f.type === 'select' && Array.isArray(f.choices) && f.choices.length) {
                const allowed = new Set(f.choices.map((choice) => String(choice.value)))
                next[f.name] = allowed.has(String(old)) ? old : (f.value ?? '')
              } else if (old !== undefined) next[f.name] = old
              else next[f.name] = f.type === 'boolean' ? Boolean(f.value) : (f.value ?? (f.type === 'multi' ? [] : ''))
            }
            return next
          })
        } catch (err) { if (seq === cascadeSeq.current) setError(fieldErrorText(t, err)) }
        finally { if (seq === cascadeSeq.current) setCascadeBusy(false) }
      }
      const setField = (name, next) => {
        setValues((previous) => ({ ...previous, [name]: next }))
        if (name === 'product' && kind !== 'task') void refreshProduct(next)
      }

      const addFiles = (list) => {
        const incoming = Array.from(list || [])
        if (incoming.length === 0) return
        const next = files.slice()
        let failure = ''
        for (const file of incoming) {
          if (next.length >= 8) { failure = t('tooManyFiles'); break }
          if (file.size > 20 * 1024 * 1024) { failure = t('fileTooBig') + file.name; continue }
          const total = next.reduce((sum, item) => sum + item.size, 0) + file.size
          if (total > 40 * 1024 * 1024) { failure = t('totalTooBig'); continue }
          next.push(file)
        }
        setFiles(next)
        if (failure) setError(failure)
      }

      const submit = async () => {
        if (busy || !schema) return
        if (needsExec) return
        const missing = schema.fields.filter((f) => f.required && f.type !== 'boolean' && !(Array.isArray(f.choices) && f.choices.length === 0) && fieldValueEmpty(values[f.name]))
        if (missing.length) { setError(t('formReqMissing') + ' ' + missing.map((f) => f.label || f.name).join('、')); setMoreOpen(true); return }
        setBusy(true); setError('')
        try {
          const payload = { kind, id: id || undefined, values, files: [] }
          if (actionName) payload.action = actionName
          if (files.length) payload.files = await Promise.all(files.map(async (file) => ({ name: file.name, type: file.type || 'application/octet-stream', size: file.size, data: await fileToBase64(file) })))
          const result = await api(actionName ? 'actionSave' : 'save', payload)
          onSaved(result)
        } catch (err) { setError(fieldErrorText(t, err)); setMoreOpen(true) }
        finally { setBusy(false) }
      }

      const heading = actionName
        ? t(WORKFLOW_ACTION_LABELS[actionName] || 'workflowActionTitle') + ' · ' + t(FORM_KIND_LABEL[kind] || 'kindBug') + ' #' + id
        : (id ? t('formEditTitle') : t('formCreateTitle')) + ' ' + t(FORM_KIND_LABEL[kind] || 'kindBug')
      const header = h('div', { className: 'ztw-modal-head' },
        h('div', { className: 'ztw-modalsymbol' }, h(Icon, { name: FORM_KIND_ICON[kind] || 'bug', size: 20 })),
        h('div', { className: 'ztw-modalheadcopy' }, h('h2', { className: 'ztw-modaltitle' }, heading), h('p', { className: 'ztw-hint' }, actionName ? t('workflowActionHint') : t('formFieldsHint'))),
        h('button', { type: 'button', className: 'ztw-iconbtn ztw-modalclose', 'aria-label': t('close'), disabled: busy, onClick: () => { if (!busy) onClose() } }, h(Icon, { name: 'close', size: 16 })))

      const fields = schema ? schema.fields : []
      const primary = actionName ? fields : fields.filter((f) => (f.required && !(Array.isArray(f.choices) && f.choices.length === 0)) || f.type === 'textarea' || CORE_FORM_FIELDS.has(baseFieldName(f.name)))
      const rest = actionName ? [] : fields.filter((f) => !primary.includes(f))
      const body = []
      if (error) body.push(h('div', { key: 'formError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, error)))
      if (cascadeBusy) body.push(h('div', { key: 'cascadeLoading', className: 'ztw-muted' }, t('formLoading')))
      if (needsExec) {
        body.push(h('div', { key: 'needExec', className: 'ztw-alert ztw-alert-info' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('formNeedExec'))))
        body.push(h('div', { key: 'execBox', className: 'ztw-field' },
          h('label', { className: 'ztw-label', htmlFor: 'ztw-exec-input' }, t('execContext')),
          h('input', { id: 'ztw-exec-input', className: 'ztw-input', inputMode: 'numeric', value: execInput, onChange: (event) => setExecInput(event.target.value),
            onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); applyExec() } } }),
          h('div', { className: 'ztw-formfoot' }, h(Btn, { kind: 'primary', icon: 'refresh', disabled: !execInput.trim(), onClick: applyExec }, t('loadForm')))))
      } else if (loading) {
        body.push(h('div', { key: 'formLoading', className: 'ztw-muted', style: { padding: '30px 0', textAlign: 'center' } }, t('formLoading')))
      } else if (schema) {
        if (kind === 'task' && !id && execCtx) {
          body.push(h('div', { key: 'execCtx', className: 'ztw-muted' }, t('execContext') + ' #' + execCtx + ' · ',
            h('button', { type: 'button', className: 'ztw-linkbtn', onClick: () => { setExecCtx(''); setError('') } }, t('formEditTitle'))))
        }
        if (fields.length === 0) body.push(h('div', { key: 'noFields', className: 'ztw-alert ztw-alert-info' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('formNoFields'))))
        if (primary.length) body.push(h('div', { key: 'formPrimary', className: 'ztw-dformgrid' }, primary.map((f, index) => h(FormField, { key: f.name, t, kind, field: f, index, value: values[f.name], onChange: setField }))))
        if (rest.length) body.push(h('details', { key: 'formMore', className: 'ztw-more', open: moreOpen, onToggle: (event) => setMoreOpen(event.currentTarget.open) },
          h('summary', { className: 'ztw-moresummary' }, t('formMore') + ' (' + rest.length + ')'),
          h('div', { className: 'ztw-dformgrid ztw-moregrid' }, rest.map((f, index) => h(FormField, { key: f.name, t, kind, field: f, index: primary.length + index, value: values[f.name], onChange: setField })))))
        body.push(h('section', { key: 'formAttach', className: 'ztw-attach' },
          h('h3', { className: 'ztw-attachtitle' }, h(Icon, { name: 'paperclip', size: 14 }), ' ' + t('formAttach')),
          h('p', { className: 'ztw-hint' }, t('formAttachHint')),
          h('div', { role: 'button', tabIndex: 0, className: 'ztw-filedrop' + (dragOver ? ' ztw-dragging' : ''),
            onClick: () => { if (fileRef.current) fileRef.current.click() },
            onKeyDown: (event) => { if ((event.key === 'Enter' || event.key === ' ') && fileRef.current) { event.preventDefault(); fileRef.current.click() } },
            onDragOver: (event) => { event.preventDefault(); setDragOver(true) }, onDragLeave: () => setDragOver(false),
            onDrop: (event) => { event.preventDefault(); setDragOver(false); addFiles(event.dataTransfer.files) } },
            h(Icon, { name: 'upload', size: 20 }), h('span', null, t('formDrop'))),
          h('input', { ref: fileRef, type: 'file', multiple: true, className: 'ztw-fileinput', style: { display: 'none' }, accept: 'image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.txt',
            onChange: (event) => { const input = event.target; addFiles(input.files); input.value = '' } }),
          files.length ? h('ul', { className: 'ztw-filelist' }, files.map((file, index) =>
            h('li', { key: index, className: 'ztw-fileitem' }, h(Icon, { name: 'paperclip', size: 14 }), h('span', { className: 'ztw-filename' }, file.name),
              h('span', { className: 'ztw-filemeta' }, formatBytes(file.size)),
              h('button', { type: 'button', className: 'ztw-iconbtn ztw-fileremove', title: t('formRemove'), 'aria-label': t('formRemove') + ' ' + file.name,
                onClick: () => setFiles(files.filter((_, i) => i !== index)) }, h(Icon, { name: 'close', size: 12 }))))) : null))
      }
      const footer = needsExec ? null : h('div', { className: 'ztw-modalfoot' },
        h(Btn, { disabled: busy, onClick: () => { if (!busy) onClose() } }, t('cancel')),
        h(Btn, { kind: 'primary', disabled: busy || cascadeBusy || loading || !schema || fields.length === 0, onClick: () => { void submit() } }, busy ? t('formSubmitting') : t('formSubmit')))

      return h('div', { className: 'ztw-overlay', role: 'presentation', onClick: (event) => { if (event.target === event.currentTarget && !busy) onClose() } },
        h('div', { className: 'ztw-modal ztw-modalxl', role: 'dialog', 'aria-modal': 'true', 'aria-label': heading },
          header, h('div', { className: 'ztw-modalbody' }, ...body), footer))
    }

    function WorkspaceDialog(props) {
      const { t, onClose, onCreate } = props
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [tab, setTab] = useState('products')
      const [reload, setReload] = useState(0)
      const [query, setQuery] = useState('')
      const [wsPage, setWsPage] = useState({ products: 1, projects: 1 })
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      useEffect(() => {
        let alive = true
        setLoading(true); setError('')
        api('workspace', { productPage: wsPage.products, projectPage: wsPage.projects }).then((value) => { if (alive) setData(value) }).catch((err) => { if (alive) setError(fieldErrorText(t, err)) }).finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [reload, wsPage.products, wsPage.projects])
      const allItems = data ? (tab === 'products' ? data.products.items : data.projects.items) : []
      const term = query.trim().toLowerCase()
      const items = term ? allItems.filter((item) => [item.name, item.desc, item.code, item.PM, item.PO].filter(Boolean).join(' ').toLowerCase().includes(term)) : allItems
      const total = data ? (tab === 'products' ? data.products.total : data.projects.total) : 0
      const tabPage = data ? (tab === 'products' ? data.products.page : data.projects.page) || 1 : 1
      const tabPageTotal = data ? Math.max(1, (tab === 'products' ? data.products.pageTotal : data.projects.pageTotal) || 1) : 1
      const warnings = data && Array.isArray(data.warnings) ? data.warnings : []
      const permissions = data ? data.permissions : null

      const productCard = (item) => h('article', { key: 'product-' + item.id, className: 'ztw-wscard' },
        h('div', { className: 'ztw-wscardhead' },
          h('span', { className: 'ztw-wsicon' }, h(Icon, { name: 'box', size: 17 })),
          h('h3', { className: 'ztw-wsname' }, item.name),
          h(Pill, { tone: statusTone(item.status) }, statusText(t, item.status))),
        item.desc ? h('p', { className: 'ztw-wsdesc' }, plainText(item.desc)) : null,
        h('div', { className: 'ztw-wsstats' },
          h('span', { className: 'ztw-wsstat' }, h('b', null, String(item.activeStories == null ? 0 : item.activeStories)), ' ' + t('wsStories')),
          h('span', { className: 'ztw-wsstat' }, h('b', null, String(item.unresolvedBugs == null ? 0 : item.unresolvedBugs)), ' ' + t('wsBugs'))),
        h('div', { className: 'ztw-wsact' },
          canCreateKind(permissions, 'story') ? h(Btn, { icon: 'story', onClick: () => onCreate('story', { productId: item.id }) }, t('wsCreateStory')) : null,
          canCreateKind(permissions, 'bug') ? h(Btn, { icon: 'bug', onClick: () => onCreate('bug', { productId: item.id }) }, t('wsCreateBug')) : null,
          item.url ? h('a', { className: 'ztw-link', href: item.url, target: '_blank', rel: 'noreferrer' }, h(Icon, { name: 'external', size: 14 }), t('viewInZenTao')) : null))

      const projectCard = (item) => h('article', { key: 'project-' + item.id, className: 'ztw-wscard' },
        h('div', { className: 'ztw-wscardhead' },
          h('span', { className: 'ztw-wsicon' }, h(Icon, { name: 'folder', size: 17 })),
          h('h3', { className: 'ztw-wsname' }, item.name),
          h(Pill, { tone: statusTone(item.status) }, statusText(t, item.status))),
        item.desc ? h('p', { className: 'ztw-wsdesc' }, plainText(item.desc)) : null,
        h('div', { className: 'ztw-wsstats' },
          item.percent ? h('span', { className: 'ztw-wsstat' }, t('wsProgress') + ' ' + item.percent) : null,
          item.teamCount != null ? h('span', { className: 'ztw-wsstat' }, t('wsTeam') + ' ' + item.teamCount) : null,
          item.begin || item.end ? h('span', { className: 'ztw-wsstat' }, dateOnly(item.begin) + ' → ' + dateOnly(item.end)) : null),
        h('div', { className: 'ztw-wsact' },
          item.url ? h('a', { className: 'ztw-link', href: item.url, target: '_blank', rel: 'noreferrer' }, h(Icon, { name: 'external', size: 14 }), t('viewInZenTao')) : null))

      return h('div', { className: 'ztw-overlay', role: 'presentation', onClick: (event) => { if (event.target === event.currentTarget) onClose() } },
        h('div', { className: 'ztw-modal ztw-modalxl', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('workspaceTitle') },
          h('div', { className: 'ztw-modal-head' },
            h('div', { className: 'ztw-modalsymbol' }, h(Icon, { name: 'folder', size: 20 })),
            h('div', { className: 'ztw-modalheadcopy' }, h('h2', { className: 'ztw-modaltitle' }, t('workspaceTitle')), h('p', { className: 'ztw-hint' }, t('workspaceSub'))),
            h('button', { type: 'button', className: 'ztw-iconbtn ztw-modalclose', 'aria-label': t('close'), onClick: onClose }, h(Icon, { name: 'close', size: 16 }))),
          h('div', { className: 'ztw-wsbar' },
            h('div', { className: 'ztw-tabs', role: 'tablist' },
              h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'products', className: 'ztw-tab', onClick: () => { setTab('products'); setQuery('') } }, h(Icon, { name: 'box', size: 15 }), t('tabProducts')),
              h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'projects', className: 'ztw-tab', onClick: () => { setTab('projects'); setQuery('') } }, h(Icon, { name: 'folder', size: 15 }), t('tabProjects'))),
            h('span', { className: 'ztw-toolspacer' }),
            h('input', { className: 'ztw-input', type: 'search', value: query, placeholder: t('wsSearchPlaceholder'), 'aria-label': t('wsSearchPlaceholder'), style: { maxWidth: 240 },
              onChange: (event) => setQuery(event.target.value) }),
            data ? h(Pager, { t, list: { page: tabPage, pageTotal: tabPageTotal, total }, disabled: loading, onPage: (next) => { setQuery(''); setWsPage((prev) => ({ ...prev, [tab]: next })) } }) : null,
            canCreateKind(permissions, tab === 'products' ? 'product' : 'project') ? h(Btn, { icon: 'plus', kind: 'primary', onClick: () => onCreate(tab === 'products' ? 'product' : 'project') }, t('createTitle') + ' ' + t(tab === 'products' ? 'kindProduct' : 'kindProject')) : null),
          h('p', { className: 'ztw-hint', style: { margin: '0 0 12px' } }, t('permissionHint')),
          ...warnings.map((warning, index) => h('div', { key: 'ws-warning-' + index, className: 'ztw-alert ztw-alert-warn', role: 'status' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, warning))),
          error ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, error)) : null,
          loading ? h('div', { className: 'ztw-muted', style: { padding: '30px 0', textAlign: 'center' } }, t('loadWorkspace')) : null,
          !loading && !error && data ? h('div', null,
            h('div', { className: 'ztw-wsgrid' }, items.length ? items.map(tab === 'products' ? productCard : projectCard) : h('p', { className: 'ztw-muted' }, t('wsEmpty'))),
            h('p', { className: 'ztw-hint ztw-wsfoot' }, t('total') + ' ' + total + (total > items.length ? ' · ' + t('wsPartial') : ''))) : null,
          h('div', { className: 'ztw-modalfoot' },
            h(Btn, { icon: 'refresh', disabled: loading, onClick: () => setReload((n) => n + 1) }, t('refresh')),
            h(Btn, { onClick: onClose }, t('close')))))
    }

    function Panel(props) {
      const t = props.t
      const [boot, setBoot] = useState(null)
      const [bootError, setBootError] = useState('')
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [savedView] = useState(readViewSnapshot)
      const [kind, setKind] = useState(() => ['overview', 'bug', 'story', 'task'].includes(savedView.kind) ? savedView.kind : 'overview')
      const [filter, setFilter] = useState(() => filtersForKind(savedView.kind).includes(savedView.filter) ? savedView.filter : 'assignedTo')
      const [searchInput, setSearchInput] = useState(() => typeof savedView.searchQuery === 'string' ? savedView.searchQuery : '')
      const [searchQuery, setSearchQuery] = useState(() => typeof savedView.searchQuery === 'string' ? savedView.searchQuery : '')
      const [page, setPage] = useState(() => Math.max(1, Math.floor(Number(savedView.page) || 1)))
      const [pageFilter, setPageFilter] = useState(() => ['all', 'open', 'done', 'overdue', 'high'].includes(savedView.pageFilter) ? savedView.pageFilter : 'all')
      const [selected, setSelected] = useState(new Set())
      const [batchAction, setBatchAction] = useState(null)
      const [batchBusy, setBatchBusy] = useState(false)
      const [batchError, setBatchError] = useState('')
      const [accountMenuOpen, setAccountMenuOpen] = useState(false)
      const [accountSwitchBusy, setAccountSwitchBusy] = useState('')
      const [accountSwitchError, setAccountSwitchError] = useState('')
      const [list, setList] = useState(null)
      const [loading, setLoading] = useState(false)
      const [listError, setListError] = useState('')
      const [overview, setOverview] = useState(null)
      const [overviewLoading, setOverviewLoading] = useState(false)
      const [overviewError, setOverviewError] = useState('')
      const [detail, setDetail] = useState(null)
      const [detailError, setDetailError] = useState('')
      const [detailLoading, setDetailLoading] = useState(false)
      const [detailTarget, setDetailTarget] = useState(null)
      const [actionDialog, setActionDialog] = useState(null)
      const [actionBusy, setActionBusy] = useState(false)
      const [actionError, setActionError] = useState('')
      const [notice, setNotice] = useState('')
      const [createMenu, setCreateMenu] = useState(false)
      const [workspaceOpen, setWorkspaceOpen] = useState(false)
      const [formCtx, setFormCtx] = useState(null)
      const [sceneNotice, setSceneNotice] = useState('')
      const [permissions, setPermissions] = useState(null)
      const [permissionError, setPermissionError] = useState('')
      const [tick, setTick] = useState(0)
      const searchRef = useRef(null)
      const rootRef = useRef(null)
      const detailPaneRef = useRef(null)
      const detailRequestRef = useRef(0)

      useEffect(() => {
        if (detailPaneRef.current) detailPaneRef.current.scrollTop = 0
      }, [detailTarget?.kind, detailTarget?.id])

      useEffect(() => {
        const node = rootRef.current
        if (!node) return undefined
        const update = () => {
          if (!node.clientHeight) return
          node.style.setProperty('--ztw-detail-height', Math.max(280, node.clientHeight - 36) + 'px')
        }
        update()
        if (typeof ResizeObserver === 'undefined') return undefined
        const observer = new ResizeObserver(update)
        observer.observe(node)
        return () => observer.disconnect()
      }, [])

      const scopeResetRef = useRef(null)
      useEffect(() => {
        const key = [kind, filter, searchQuery, page].join('|')
        if (scopeResetRef.current === null) { scopeResetRef.current = key; return }
        if (scopeResetRef.current === key) return
        scopeResetRef.current = key
        setPageFilter('all'); setSelected(new Set()); setBatchAction(null); setBatchError('')
        detailRequestRef.current += 1
        setDetail(null); setDetailError(''); setDetailLoading(false); setDetailTarget(null)
        setNotice(''); setActionDialog(null); setActionError('')
      }, [kind, filter, searchQuery, page])
      useEffect(() => {
        if (!boot || !boot.passwordConfigured) return
        writeViewSnapshot({ kind, filter, searchQuery, page, pageFilter, detail: detail ? { kind: detail.item.kind, id: detail.item.id } : null })
      }, [boot, kind, filter, searchQuery, page, pageFilter, detail])

      const errorText = (error) => (error && error.code ? '[' + error.code + '] ' : '') + (error && error.message ? error.message : String(error || t('unknownError')))

      const loadState = useCallback(async () => {
        try { const value = await api('state'); setBoot(value); setBootError('') }
        catch (error) { setBootError(errorText(error)) }
      }, [t])

      useEffect(() => { void loadState() }, [loadState])

      useEffect(() => {
        if (kind === 'overview' || !boot?.settings?.baseUrl || !boot.passwordConfigured || settingsOpen) return undefined
        let alive = true
        setLoading(true); setListError('')
        api('list', searchQuery
          ? { kind, query: searchQuery, page, pageSize: 20, withCapabilities: true }
          : { kind, filter, scope: filterScope(kind, filter), page, pageSize: 20, withCapabilities: true })
          .then((value) => { if (alive) setList(value) })
          .catch((error) => { if (alive) setListError(errorText(error)) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [boot, boot?.settings?.baseUrl, boot?.passwordConfigured, kind, filter, searchQuery, page, tick, settingsOpen, t])

      useEffect(() => {
        if (kind !== 'overview' || !boot?.settings?.baseUrl || !boot.passwordConfigured || settingsOpen) return undefined
        let alive = true
        setOverviewLoading(true); setOverviewError('')
        api('overview')
          .then((value) => { if (alive) setOverview(value) })
          .catch((error) => { if (alive) setOverviewError(errorText(error)) })
          .finally(() => { if (alive) setOverviewLoading(false) })
        return () => { alive = false }
      }, [boot, boot?.settings?.baseUrl, boot?.passwordConfigured, kind, tick, settingsOpen, t])

      const closeDetail = () => {
        detailRequestRef.current += 1
        setDetail(null); setDetailError(''); setDetailLoading(false); setDetailTarget(null)
        setNotice(''); setActionDialog(null); setActionError('')
      }

      const openDetail = async (item, initialAction) => {
        const requestId = detailRequestRef.current + 1
        detailRequestRef.current = requestId
        setDetailTarget({ kind: item.kind, id: String(item.id) })
        setDetail(null); setDetailError(''); setDetailLoading(true); setNotice(''); setActionDialog(null); setActionError('')
        try {
          const loaded = await api('detail', { kind: item.kind, id: item.id })
          if (requestId !== detailRequestRef.current) return
          setDetail(loaded)
          if (initialAction && canUseCapability(loaded.capabilities, initialAction)) setActionDialog(initialAction)
        }
        catch (error) { if (requestId === detailRequestRef.current) setDetailError(errorText(error)) }
        finally { if (requestId === detailRequestRef.current) setDetailLoading(false) }
      }

      const resumedDetailRef = useRef(false)
      useEffect(() => {
        if (resumedDetailRef.current || !boot || !boot.passwordConfigured || !savedView.detail) return
        const saved = savedView.detail
        if (!saved || !['bug', 'story', 'task'].includes(saved.kind) || !/^\d+$/.test(String(saved.id ?? ''))) { resumedDetailRef.current = true; return }
        resumedDetailRef.current = true
        void openDetail({ kind: saved.kind, id: String(saved.id) })
      }, [boot, savedView])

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
          if (payload.action === 'delete') {
            closeDetail()
            setSceneNotice(t('actDone') + ' · #' + payload.id)
            setTick((n) => n + 1); return
          }
          setNotice(t('actDone') + (message && message !== '成功' ? ': ' + message : ''))
          await reloadDetail()
          setTick((n) => n + 1)
        } catch (error) { setActionError(errorText(error)) }
        finally { setActionBusy(false) }
      }

      const pickCreate = (kind, context) => {
        setCreateMenu(false)
        setWorkspaceOpen(false)
        setFormCtx({ kind, ...(context || {}) })
      }

      const handleFormSaved = async (result) => {
        const savedMsg = t('formSaved') + (result && result.id ? ' · #' + result.id : '')
        setFormCtx(null)
        setSceneNotice(savedMsg)
        setNotice(savedMsg)
        if (result && result.mode === 'action') {
          await reloadDetail()
          setTick((n) => n + 1)
          return
        }
        if (result && result.mode === 'edit' && detail) {
          await reloadDetail()
          setTick((n) => n + 1)
          return
        }
        if (result && result.kind === 'feedback') {
          setTick((n) => n + 1)
          return
        }
        if (result && (result.kind === 'product' || result.kind === 'project')) {
          setWorkspaceOpen(true)
          return
        }
        if (result && FORM_KIND_LABEL[result.kind]) {
          detailRequestRef.current += 1
          setDetail(null); setDetailError(''); setDetailLoading(false); setDetailTarget(null); setActionDialog(null); setActionError('')
          setKind(result.kind); setPage(1); setFilter('assignedTo'); setSearchInput(''); setSearchQuery('')
          setList(null); setOverview(null); setListError(''); setOverviewError(''); setLoading(true)
        }
        setTick((n) => n + 1)
      }

      const resetForAccountChange = (next) => {
        setBoot(next); setBootError('')
        detailRequestRef.current += 1
        setDetail(null); setDetailError(''); setDetailLoading(false); setDetailTarget(null); setActionDialog(null); setActionError(''); setNotice('')
        setSearchInput(''); setSearchQuery('')
        setList(null); setOverview(null); setOverviewError(''); setOverviewLoading(false); setPage(1); setTick((n) => n + 1)
        setCreateMenu(false); setWorkspaceOpen(false); setFormCtx(null); setSceneNotice('')
        setPermissions(null); setPermissionError('')
      }
      const handleSettingsState = (next) => { resetForAccountChange(next); setSettingsOpen(true) }
      const switchAccountFromHero = async (id) => {
        if (!id || id === boot?.activeAccountId) { setAccountMenuOpen(false); return }
        setAccountSwitchBusy(String(id)); setAccountSwitchError('')
        try {
          const next = await api('accounts/switch', { id })
          resetForAccountChange(next)
          setSceneNotice(t('accountSwitched') + ' · ' + (next.settings?.account || ''))
          setAccountMenuOpen(false)
        } catch (error) { setAccountSwitchError(errorText(error)) }
        finally { setAccountSwitchBusy('') }
      }
      useEffect(() => {
        if (!accountMenuOpen) return undefined
        const onPointer = (event) => { if (!(event.target && event.target.closest && event.target.closest('.ztw-accountmenu'))) setAccountMenuOpen(false) }
        document.addEventListener('pointerdown', onPointer)
        return () => document.removeEventListener('pointerdown', onPointer)
      }, [accountMenuOpen])

      const activeAccount = (boot?.accounts || []).find((item) => item.id === boot?.activeAccountId) || null
      const activeAccountName = activeAccount?.label || activeAccount?.account || boot?.settings?.account || ''
      const activeAccountSub = activeAccount?.label && activeAccount?.account && activeAccount.account !== activeAccount.label ? ' · ' + activeAccount.account : ''
      const configured = Boolean(boot?.settings?.baseUrl)
      const ready = configured && Boolean(boot?.passwordConfigured)
      const refreshing = loading || overviewLoading

      const selectTab = (value) => {
        setSettingsOpen(false)
        if (value === kind) return
        closeDetail()
        setKind(value); setPage(1); setNotice(''); setSceneNotice(''); setDetailError(''); setListError(''); setOverviewError('')
        if (value === 'overview' || !filtersForKind(value).includes(filter)) setFilter('assignedTo')
        setList(null); setOverview(null)
      }

      const tabs = h('div', { className: 'ztw-tabs', role: 'tablist', 'aria-label': t('kindAria') },
        TAB_VALUES.map((value) => {
          const meta = value === 'overview' ? { label: 'kindOverview', icon: 'overview' } : KIND_META[value]
          return h('button', { key: value, type: 'button', role: 'tab', title: t(meta.label), 'aria-label': t(meta.label), 'aria-selected': kind === value && !settingsOpen, className: 'ztw-tab',
            onClick: () => selectTab(value) },
          h(Icon, { name: meta.icon, size: 15 }), h('span', { className: 'ztw-tablabel' }, t(meta.label)))
        }))

      useEffect(() => {
        if (!ready || settingsOpen) return undefined
        let alive = true
        setPermissionError('')
        api('permissions')
          .then((value) => { if (alive) setPermissions(value) })
          .catch((error) => { if (alive) setPermissionError(errorText(error)) })
        return () => { alive = false }
      }, [ready, settingsOpen, boot?.settings?.baseUrl, boot?.settings?.account, boot?.activeAccountId, tick, t])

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
          configured ? h('div', { className: 'ztw-accountmenu', style: { position: 'relative' } },
            h('button', { type: 'button', className: 'ztw-conn', title: t('accountSwitchHint') + ' · ' + boot.settings.baseUrl, 'aria-haspopup': 'menu', 'aria-expanded': accountMenuOpen, style: { cursor: 'pointer' },
              onClick: () => { setAccountSwitchError(''); setAccountMenuOpen((open) => !open) } },
              h('span', { className: 'ztw-dot' }), h('span', { className: 'ztw-conntext' }, activeAccountName + activeAccountSub), h('span', { className: 'ztw-conntail' }, ' ▾')),
            accountMenuOpen ? h('div', { role: 'menu', 'aria-label': t('accountSwitchTitle'), className: 'ztw-accountpop' },
              h('div', { className: 'ztw-accountpophead' }, t('accountSwitchTitle')),
              (boot.accounts || []).map((item) => h('button', { key: item.id, type: 'button', role: 'menuitemradio', 'aria-checked': item.id === boot.activeAccountId, disabled: Boolean(accountSwitchBusy),
                onClick: () => { void switchAccountFromHero(item.id) },
                className: 'ztw-accountitem' + (item.id === boot.activeAccountId ? ' ztw-accountitem-active' : '') },
                h('div', { className: 'ztw-accountitemname' }, (item.label || item.account) + (item.id === boot.activeAccountId ? ' · ' + t('accountCurrent') : '')),
                h('div', { className: 'ztw-accountitemmeta' }, (item.label ? item.account + ' · ' : '') + hostOf(item.baseUrl)))),
              accountSwitchError ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert', style: { marginTop: 8 } }, h(Icon, { name: 'alert', size: 14 }), h('span', null, accountSwitchError)) : null) : null) : null,
          boot ? h(Btn, { icon: 'plus', kind: 'primary', disabled: !ready, onClick: () => setCreateMenu(true) }, t('create')) : null,
          boot ? h(Btn, { icon: 'folder', disabled: !ready, onClick: () => setWorkspaceOpen(true) }, t('workspace')) : null,
          configured ? h('button', { type: 'button', className: 'ztw-iconbtn', title: t('refresh'), 'aria-label': t('refresh'), disabled: refreshing,
            onClick: () => { setNotice(''); if (detail) void reloadDetail(); setTick((n) => n + 1) } },
            h(Icon, { name: 'refresh', size: 17, className: refreshing ? 'ztw-spin' : '' })) : null,
          boot ? h(Btn, { kind: 'ghost', icon: 'settings', onClick: () => setSettingsOpen(true) }, t('settings')) : null))

      const sidebar = h('aside', { className: 'ztw-side' },
        h('div', { className: 'ztw-sidenavlabel' }, t('navLabel')),
        tabs)

      const frame = (...children) => h('div', { className: 'ztw-root', ref: rootRef },
        h('div', { className: 'ztw-shell' }, hero,
          h('div', { className: 'ztw-body' }, sidebar, h('div', { className: 'ztw-main' }, ...children))))

      const sceneBanner = sceneNotice ? h('div', { className: 'ztw-alert ztw-alert-success ztw-scenenotice', role: 'status' },
        h(Icon, { name: 'check-circle', size: 16 }), h('span', { style: { flex: 1 } }, sceneNotice),
        h('button', { type: 'button', className: 'ztw-alertclose', 'aria-label': t('close'), onClick: () => setSceneNotice('') }, h(Icon, { name: 'close', size: 14 }))) : null

      const dialogLayers = [
        createMenu ? h(CreateMenu, { key: 'create-menu', t, permissions, permissionError, onClose: () => setCreateMenu(false), onPick: (kind) => pickCreate(kind) }) : null,
        workspaceOpen ? h(WorkspaceDialog, { key: 'workspace', t, onClose: () => setWorkspaceOpen(false), onCreate: (kind, ctx) => pickCreate(kind, ctx) }) : null,
        formCtx ? h(FormDialog, { key: 'form:' + formCtx.kind + ':' + (formCtx.id || 'new') + ':' + (formCtx.productId || '') + ':' + (formCtx.action || ''), t,
          kind: formCtx.kind, id: formCtx.id, productId: formCtx.productId, executionId: formCtx.executionId, action: formCtx.action,
          onClose: () => setFormCtx(null), onSaved: (result) => { void handleFormSaved(result) } }) : null,
      ].filter(Boolean)

      if (bootError) return frame(
        h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + bootError)),
        h('div', null, h(Btn, { icon: 'refresh', onClick: () => { void loadState() } }, t('retry'))))

      if (!boot) return frame(h(ListSkeleton))

      if (settingsOpen || !ready) return frame(
        !configured ? h('div', { className: 'ztw-alert ztw-alert-info' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('noConfig'))) : null,
        configured && !boot.passwordConfigured ? h('div', { className: 'ztw-alert ztw-alert-warn' }, h(Icon, { name: 'lock', size: 16 }), h('span', null, t('passwordMissing'))) : null,
        h(SettingsForm, { t, state: boot, onState: handleSettingsState, onClose: ready ? () => setSettingsOpen(false) : undefined }))

      const clearSearch = () => {
        setSearchInput('')
        if (!searchQuery) return
        closeDetail()
        setSearchQuery(''); setPage(1); setListError(''); setList(null); setLoading(true)
      }

      const submitSearch = (event) => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault()
        const next = searchInput.trim()
        if (!next) { clearSearch(); return }
        closeDetail()
        setSearchQuery(next); setPage(1); setListError(''); setDetailError(''); setList(null); setLoading(true)
        if (next === searchQuery) setTick((n) => n + 1)
      }

      const filterOptions = kind === 'overview' ? [] : filtersForKind(kind)
      const filters = kind === 'overview' ? null : h('div', { className: 'ztw-filters', role: 'group', 'aria-label': t('filterAria') },
        filterOptions.map((value) => h('button', { key: value, type: 'button', className: 'ztw-chipbtn' + ((CONTRIBUTE_FILTERS_BY_KIND[kind] || []).includes(value) ? ' ztw-chip-contrib' : ''),
          title: (CONTRIBUTE_FILTERS_BY_KIND[kind] || []).includes(value) ? t('contributeHint') : undefined,
          'aria-pressed': !searchQuery && filter === value,
          onClick: () => {
            if (!searchQuery && filter === value) return
            closeDetail()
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
      const toolbar = kind === 'overview' ? null : h('div', { className: 'ztw-toolbar' },
        filters, searchBox, h('span', { className: 'ztw-toolspacer' }),
        h(Pager, { t, list: pagerList, disabled: loading || !list, onPage: (next) => { closeDetail(); setPage(next) } }))

      const activeKey = detailTarget ? detailTarget.kind + ':' + detailTarget.id : ''
      const detailNode = detailTarget && (detail || detailLoading || detailError)
        ? h('aside', { key: 'detail-pane', className: 'ztw-detailpane', ref: detailPaneRef, 'aria-label': t('detailPane') },
            detail ? h(DetailView, {
              t, detail, notice,
              onBack: closeDetail,
              onAction: (name) => { setActionError(''); setActionDialog(name) },
              onWorkflowAction: (name) => { setActionError(''); setActionDialog(null); setFormCtx({ kind: detail.item.kind, id: detail.item.id, action: name }) },
              actionDialog, actionBusy, actionError,
              onCloseAction: () => { if (!actionBusy) setActionDialog(null) },
              onSubmitAction: (payload) => { void runAction(payload) },
              onEdit: (it) => setFormCtx({ kind: it.kind, id: it.id }),
            }) : h('div', { className: 'ztw-detailstate' },
              h('div', { className: 'ztw-detailstatebar' },
                h(Btn, { kind: 'ghost', icon: 'arrow-left', className: 'ztw-detailback', onClick: closeDetail }, t('back')),
                h(Btn, { kind: 'ghost', icon: 'close', className: 'ztw-detailclose', onClick: closeDetail }, t('closeDetail'))),
              detailError
                ? h('div', { className: 'ztw-alert ztw-alert-error', role: 'alert' },
                  h(Icon, { name: 'alert', size: 16 }), h('span', { style: { flex: 1 } }, t('loadFailed') + ': ' + detailError),
                  h(Btn, { kind: 'ghost', icon: 'refresh', onClick: () => { if (detailTarget) void openDetail(detailTarget) } }, t('retry')))
                : h('div', { className: 'ztw-muted', role: 'status', style: { padding: '44px 0', textAlign: 'center' } }, t('loading'))))
        : null
      const workspace = (masterChildren) => h('div', { className: 'ztw-workspace' + (detailNode ? ' ztw-has-detail' : '') },
        h('div', { key: 'master', className: 'ztw-master' }, ...masterChildren), detailNode)

      if (kind === 'overview') {
        const view = []
        if (overviewError) view.push(h('div', { key: 'overviewError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('loadFailed') + ': ' + overviewError)))
        if (overview) view.push(h(OverviewView, { key: 'overview', t, overview, activeKey, onOpen: (it) => { void openDetail(it) }, onCreate: (kind) => pickCreate(kind), onWorkspace: () => setWorkspaceOpen(true) }))
        else if (overviewLoading || !overviewError) view.push(h(OverviewSkeleton, { key: 'overviewSkeleton' }))
        return frame(toolbar, sceneBanner, workspace(view), ...dialogLayers)
      }

      const PAGE_FILTERS = [['all', 'pageFilterAll'], ['open', 'pageFilterOpen'], ['overdue', 'ovOverdue'], ['high', 'pageFilterHigh'], ['done', 'pageFilterDone']]
      const unfilteredItems = list ? (list.items || []) : []
      const filteredItems = unfilteredItems.filter((item) => {
        if (pageFilter === 'open') return !FINISHED.has(item.status)
        if (pageFilter === 'done') return FINISHED.has(item.status)
        if (pageFilter === 'overdue') return !FINISHED.has(item.status) && isOverdue(item)
        if (pageFilter === 'high') return !FINISHED.has(item.status) && hasNumber(item.pri) && Number(item.pri) <= 2
        return true
      })
      const allSelected = filteredItems.length > 0 && filteredItems.every((item) => selected.has(item.kind + ':' + item.id))
      const pageFilters = kind !== 'overview' && list && unfilteredItems.length ? h('div', { className: 'ztw-filters', role: 'group', 'aria-label': t('filterAria') },
        PAGE_FILTERS.map(([value, key]) => h('button', { key: 'page-filter-' + value, type: 'button', className: 'ztw-chipbtn',
          'aria-pressed': pageFilter === value, onClick: () => { setPageFilter(value); setSelected(new Set()); setBatchError('') } }, t(key))),
        h('button', { key: 'page-select-all', type: 'button', className: 'ztw-linkbtn', 'aria-pressed': allSelected,
          onClick: () => { setBatchError(''); setSelected(allSelected ? new Set() : new Set(filteredItems.map((item) => item.kind + ':' + item.id))) } },
        t(allSelected ? 'clearSelection' : 'selectAll'))) : null
      const selectedItems = filteredItems.filter((item) => selected.has(item.kind + ':' + item.id))
      const batchCandidates = kind === 'bug' ? ['comment', 'assign', 'resolve', 'close', 'activate'] : ['comment', 'assign']
      const batchActions = selectedItems.length ? batchCandidates.filter((action) => selectedItems.every((item) => canUseCapability(item.capabilities, action))) : []
      const batchLabel = { comment: 'actComment', assign: 'actAssign', resolve: 'actResolve', close: 'actClose', activate: 'actActivate' }
      const batchBar = selectedItems.length ? h('div', { className: 'ztw-alert ztw-alert-info', role: 'status', style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
        h('span', null, t('batchSelected') + ' ' + selectedItems.length),
        batchActions.map((action) => h(Btn, { key: 'batch-' + action, onClick: () => { setBatchError(''); setBatchAction(action) } }, t('batchActionPrefix') + ' ' + t(batchLabel[action]))),
        h('button', { type: 'button', className: 'ztw-linkbtn', onClick: () => setSelected(new Set()) }, t('clearSelection'))) : null

      const runBatchAction = async (payload) => {
        const items = selectedItems.slice()
        if (!items.length) return
        setBatchBusy(true); setBatchError('')
        let done = 0; let firstError = null
        for (const item of items) {
          const next = { ...payload, id: item.id }
          if (payload.action === 'assign' && item.kind === 'story') next.status = item.status
          if (payload.action === 'assign' && item.kind === 'task') next.executionId = item.executionId
          try { await api('act', next); done += 1 } catch (error) { firstError = error; break }
        }
        setBatchBusy(false)
        if (done) {
          setSelected(new Set()); setBatchAction(null); setTick((n) => n + 1)
          setSceneNotice(t('batchDone') + ' ' + done + '/' + items.length + (firstError ? ' · ' + errorText(firstError) : ''))
        } else if (firstError) setBatchError(errorText(firstError))
      }

      const content = []
      if (listError) content.push(h('div', { key: 'listError', className: 'ztw-alert ztw-alert-error', role: 'alert' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, t('listFailed') + ': ' + listError)))
      if (loading && !list) content.push(h(ListSkeleton, { key: 'skeleton' }))
      else if (list && list.items.length === 0) content.push(h(EmptyState, { key: 'empty', t, onRefresh: () => setTick((n) => n + 1) }))
      else if (list && filteredItems.length) content.push(h('div', { key: 'list', className: 'ztw-list' }, filteredItems.map((item) =>
        h(ItemCard, { key: item.kind + ':' + item.id, t, item, active: activeKey === item.kind + ':' + item.id, users: list.users || [], onOpen: (it) => { void openDetail(it) },
          onQuickAction: (it, action) => { void openDetail(it, action) },
          selected: selected.has(item.kind + ':' + item.id), onToggleSelect: (it) => setSelected((prev) => { const next = new Set(prev); const key = it.kind + ':' + it.id; if (next.has(key)) next.delete(key); else next.add(key); return next }) }))))
      if (list && unfilteredItems.length && !filteredItems.length) content.push(h('p', { key: 'page-filter-empty', className: 'ztw-muted' }, t('pageFilterEmpty')))

      const searchInfo = list && list.search ? h('div', { key: 'searchInfo', className: 'ztw-searchmeta', role: 'status' },
        h(Icon, { name: 'search', size: 14, className: 'ztw-searchicon' }),
        h('span', null, t('searchMeta') + ' “' + list.search.query + '” · ' + t('searchAcross') + ' · ' + t('searchScanned') + ' ' + list.search.scanned + ' / ' + list.search.totalInScope),
        list.search.truncated ? h('span', { className: 'ztw-searchwarn' }, t('searchTruncated')) : null) : null

      if (batchAction && selectedItems.length) dialogLayers.push(h(ActionDialog, { key: 'batch:' + batchAction, t, kind, item: selectedItems[0], action: batchAction, users: list?.users || [], batchCount: selectedItems.length, busy: batchBusy, error: batchError,
        onCancel: () => { if (!batchBusy) { setBatchAction(null); setBatchError('') } },
        onSubmit: (payload) => { void runBatchAction(payload) } }))
      const listHead = h('div', { className: 'ztw-ovhead ztw-listhead' },
        h('div', null,
          h('div', { className: 'ztw-eyebrow' }, searchQuery ? t('searchMeta') : t(FILTER_LABELS[filter] || '')),
          h('h2', { className: 'ztw-ovtitle' }, t(KIND_META[kind].label))),
        list && typeof list.total === 'number' ? h('span', { className: 'ztw-ovstamp' }, t('total') + ' ' + list.total) : null)
      return frame(toolbar, sceneBanner, workspace([listHead, searchInfo, pageFilters, batchBar, list ? h(StatCards, { t, list }) : null, ...content]), ...dialogLayers)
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

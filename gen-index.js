// gen-index.js — 生成获奖级安装页 index.html（单文件，28 平台从 manifest 注入）
const fs = require("fs");
const path = require("path");
const DIST = "dist";

const manifest = JSON.parse(fs.readFileSync(path.join(DIST, "manifest.json"), "utf8"));
const platforms = manifest.map(r => ({
  id: r.id,
  name: r.name,
  bytes: r.bytes,
  uri: fs.readFileSync(path.join(DIST, r.id + ".bookmarklet.txt"), "utf8"),
}));

// JSON 注入前先中和 </script>，避免 HTML 解析提前终止；JSON 字符串中的 <\/ 在 JS 中等价于 </
const json = JSON.stringify(platforms).replace(/<\//g, "<\\/");
const names = platforms.map(p => p.name);
// 竖向走马灯：名单重复两份，CSS 平移 -50% 形成无缝循环
const tickerHtml = names.concat(names).map(n => "<span>" + n + "</span>").join("");

const css = [
"/* ============ tokens ============ */",
":root{",
"  --bg:#F7F6F2; --surface:#FFFFFF; --surface-2:#F1EFE9;",
"  --ink:#16150F; --muted:#6B6862;",
"  --line:rgba(22,21,15,.12); --line-strong:rgba(22,21,15,.24);",
"  --accent:#EE3D1C; --accent-ink:#16150F; --accent-soft:rgba(238,61,28,.10);",
"  --nav-bg:rgba(247,246,242,.72);",
"  --shadow:0 1px 2px rgba(22,21,15,.04), 0 10px 34px rgba(22,21,15,.07);",
"  --font-display:\"Clash Display\",\"Satoshi\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;",
"  --font-body:\"Satoshi\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;",
"  --font-mono:\"JetBrains Mono\",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;",
"  --maxw:1180px; --ease:cubic-bezier(.16,1,.3,1);",
"}",
"@media (prefers-color-scheme: dark){",
"  :root:not([data-theme=\"light\"]){",
"    --bg:#0E0E0C; --surface:#171713; --surface-2:#1F1E19;",
"    --ink:#F2F0E9; --muted:#9A968C;",
"    --line:rgba(242,240,233,.14); --line-strong:rgba(242,240,233,.30);",
"    --accent:#FF5A39; --accent-ink:#0E0E0C; --accent-soft:rgba(255,90,57,.14);",
"    --nav-bg:rgba(14,14,12,.66);",
"    --shadow:0 1px 2px rgba(0,0,0,.5), 0 12px 44px rgba(0,0,0,.6);",
"  }",
"}",
"[data-theme=\"dark\"]{",
"  --bg:#0E0E0C; --surface:#171713; --surface-2:#1F1E19;",
"  --ink:#F2F0E9; --muted:#9A968C;",
"  --line:rgba(242,240,233,.14); --line-strong:rgba(242,240,233,.30);",
"  --accent:#FF5A39; --accent-ink:#0E0E0C; --accent-soft:rgba(255,90,57,.14);",
"  --nav-bg:rgba(14,14,12,.66);",
"  --shadow:0 1px 2px rgba(0,0,0,.5), 0 12px 44px rgba(0,0,0,.6);",
"}",

"/* ============ reset ============ */",
"*{box-sizing:border-box;margin:0;padding:0}",
"html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}",
"body{font-family:var(--font-body);background:var(--bg);color:var(--ink);line-height:1.62;",
"  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden;}",
"a{color:inherit;text-decoration:none}",
"button{font:inherit;color:inherit;cursor:pointer;background:none;border:none}",
"::selection{background:var(--accent);color:var(--accent-ink)}",
"img,svg{display:block}",
".wrap{max-width:var(--maxw);margin:0 auto;padding:0 1.5rem}",

"/* paper grain */",
"body::after{content:'';position:fixed;inset:0;z-index:2;pointer-events:none;opacity:.025;",
"  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");}",

"/* ============ reveal motion ============ */",
".reveal{opacity:0;transform:translateY(26px);filter:blur(7px);",
"  transition:opacity .9s var(--ease),transform .9s var(--ease),filter .9s var(--ease)}",
".reveal.in{opacity:1;transform:none;filter:none}",
"@media (prefers-reduced-motion: reduce){",
"  .reveal{opacity:1;transform:none;filter:none;transition:none}",
"  html{scroll-behavior:auto}",
"}",

"/* ============ nav ============ */",
".nav{position:fixed;top:1rem;left:0;right:0;margin:0 auto;z-index:100;width:min(94%,var(--maxw))}",
".nav-inner{display:flex;align-items:center;justify-content:space-between;gap:1rem;",
"  padding:.55rem .55rem .55rem 1.25rem;border-radius:999px;background:var(--nav-bg);",
"  -webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);",
"  border:1px solid var(--line);box-shadow:var(--shadow);transition:border-color .4s var(--ease)}",
".brand{font-family:var(--font-display);font-weight:600;font-size:1.02rem;letter-spacing:-.01em;display:flex;align-items:center;gap:.5rem}",
".brand .dot{width:.5rem;height:.5rem;border-radius:50%;background:var(--accent)}",
".nav-links{display:flex;align-items:center;gap:1.6rem}",
".nav-links a{font-size:.92rem;color:var(--muted);transition:color .3s var(--ease)}",
".nav-links a:hover{color:var(--ink)}",
".nav-right{display:flex;align-items:center;gap:.6rem}",
".icon-btn{width:2.3rem;height:2.3rem;border-radius:50%;border:1px solid var(--line);",
"  display:flex;align-items:center;justify-content:center;transition:background .3s var(--ease),transform .3s var(--ease)}",
".icon-btn:hover{background:var(--surface-2);transform:translateY(-1px)}",
".icon-btn:active{transform:scale(.96)}",
".burger{display:none;width:2.3rem;height:2.3rem;border-radius:50%;border:1px solid var(--line);position:relative}",
".burger span,.burger span::before,.burger span::after{content:'';position:absolute;left:50%;top:50%;width:1rem;height:1.5px;background:var(--ink);transform:translate(-50%,-50%);transition:transform .35s var(--ease),opacity .25s var(--ease)}",
".burger span::before{transform:translate(-50%,-7px)}",
".burger span::after{transform:translate(-50%,7px)}",
".nav.open .burger span{background:transparent}",
".nav.open .burger span::before{transform:translate(-50%,0) rotate(45deg)}",
".nav.open .burger span::after{transform:translate(-50%,0) rotate(-45deg)}",

"/* ============ buttons ============ */",
".btn{display:inline-flex;align-items:center;gap:.6rem;border-radius:999px;font-weight:500;font-size:.95rem;",
"  padding:.85rem 1rem .85rem 1.4rem;transition:transform .35s var(--ease),background .35s var(--ease),border-color .35s var(--ease)}",
".btn:active{transform:scale(.98)}",
".btn-primary{background:var(--accent);color:var(--accent-ink)}",
".btn-primary:hover{background:var(--accent);filter:brightness(1.05)}",
".btn-ghost{border:1px solid var(--line-strong);color:var(--ink)}",
".btn-ghost:hover{border-color:var(--ink);background:var(--surface-2)}",
".btn .pill{width:2rem;height:2rem;border-radius:50%;background:rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;",
"  transition:transform .4s var(--ease)}",
".btn-primary .pill{background:rgba(0,0,0,.14)}",
".btn:hover .pill{transform:translate(2px,-2px) scale(1.06)}",
"@media (prefers-reduced-motion: reduce){.btn,.btn .pill{transition:none}}",

"/* ============ hero ============ */",
".hero{min-height:100dvh;display:flex;align-items:center;padding:7rem 0 4rem}",
".hero-grid{display:grid;grid-template-columns:1.12fr .88fr;gap:clamp(2rem,5vw,5rem);align-items:center;width:100%}",
".eyebrow{font-family:var(--font-mono);font-size:.72rem;letter-spacing:.24em;text-transform:uppercase;color:var(--accent);margin-bottom:1.4rem}",
".hero h1{font-family:var(--font-display);font-weight:600;font-size:clamp(2.6rem,6.4vw,5.4rem);line-height:.98;letter-spacing:-.03em;margin-bottom:1.5rem}",
".hero h1 em{font-style:normal;color:var(--accent)}",
".hero p.lead{font-size:clamp(1.02rem,1.7vw,1.22rem);color:var(--muted);max-width:34ch;margin-bottom:2.2rem}",
".hero-cta{display:flex;flex-wrap:wrap;gap:.9rem}",
".hero-panel{position:relative;border-radius:26px;background:var(--surface);border:1px solid var(--line);",
"  box-shadow:var(--shadow);padding:1.4rem;overflow:hidden}",
".hero-panel .shell{position:relative;height:340px;overflow:hidden;border-radius:18px;",
"  background:var(--surface-2);border:1px solid var(--line);padding:1.1rem 1.3rem;mask-image:linear-gradient(180deg,transparent,#000 12%,#000 88%,transparent)}",
".hero-panel .cap{font-family:var(--font-mono);font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-bottom:.9rem}",
".ticker-track{display:flex;flex-direction:column;gap:.55rem;animation:scrollUp 24s linear infinite}",
".hero-panel:hover .ticker-track{animation-play-state:paused}",
".ticker-track span{font-size:1.05rem;font-weight:500;letter-spacing:-.01em;display:flex;align-items:center;gap:.6rem;padding-left:.2rem;border-left:1px solid var(--line)}",
"@keyframes scrollUp{from{transform:translateY(0)}to{transform:translateY(-50%)}}",
"@media (prefers-reduced-motion: reduce){.ticker-track{animation:none}}",
"@media (max-width:880px){.hero-grid{grid-template-columns:1fr}.hero-panel{order:-1}.hero-panel .shell{height:220px}}",

"/* ============ stats ============ */",
".stats{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}",
".stats-grid{display:grid;grid-template-columns:repeat(4,1fr)}",
".stat{padding:2.6rem 1.6rem;border-left:1px solid var(--line)}",
".stat:first-child{border-left:none}",
".stat .num{font-family:var(--font-display);font-weight:600;font-size:clamp(2rem,4vw,3rem);letter-spacing:-.02em;line-height:1}",
".stat .num.accent{color:var(--accent)}",
".stat .lbl{font-size:.86rem;color:var(--muted);margin-top:.5rem}",
"@media (max-width:760px){.stats-grid{grid-template-columns:repeat(2,1fr)}.stat:nth-child(3){border-left:none}.stat{padding:1.8rem 1.2rem}}",

"/* ============ section heading ============ */",
".sec{padding:clamp(4.5rem,9vw,8rem) 0}",
".sec h2{font-family:var(--font-display);font-weight:600;font-size:clamp(1.9rem,4vw,3rem);letter-spacing:-.02em;line-height:1.04;max-width:18ch}",
".sec .sub{color:var(--muted);max-width:46ch;margin-top:1rem;font-size:1.05rem}",

"/* ============ steps ============ */",
".steps{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:3.2rem}",
".step{padding:2.2rem 1.8rem 0 0;border-top:1px solid var(--line-strong)}",
".step .idx{font-family:var(--font-mono);font-size:.8rem;color:var(--accent);letter-spacing:.1em}",
".step h3{font-family:var(--font-display);font-weight:600;font-size:1.4rem;margin:1rem 0 .7rem;letter-spacing:-.01em}",
".step p{color:var(--muted);font-size:.98rem;max-width:30ch}",
"@media (max-width:760px){.steps{grid-template-columns:1fr}.step{padding:1.8rem 0 0}.step p{max-width:none}}",

"/* ============ principles (split) ============ */",
".split{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(2rem,5vw,4.5rem);align-items:start}",
".principles{display:flex;flex-direction:column;gap:1.4rem;margin-top:1rem}",
".principle{display:flex;gap:1rem;padding-bottom:1.4rem;border-bottom:1px solid var(--line)}",
".principle:last-child{border-bottom:none}",
".principle .k{font-family:var(--font-display);font-weight:600;font-size:1.15rem;flex:none;width:1.8rem;color:var(--accent)}",
".principle .t{font-weight:500}.principle .d{color:var(--muted);font-size:.95rem;margin-top:.2rem}",
"@media (max-width:760px){.split{grid-template-columns:1fr}}",

"/* ============ platforms ============ */",
".pf-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1.2rem}",
".filter{position:relative}",
".filter input{font:inherit;background:var(--surface);border:1px solid var(--line-strong);border-radius:999px;",
"  padding:.7rem 1.1rem .7rem 2.4rem;width:min(280px,70vw);color:var(--ink);transition:border-color .3s var(--ease),background .3s var(--ease)}",
".filter input:focus{outline:none;border-color:var(--accent);background:var(--surface)}",
".filter svg{position:absolute;left:.9rem;top:50%;transform:translateY(-50%);width:1rem;height:1rem;color:var(--muted)}",
".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.8rem;margin-top:2.2rem}",
".card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:1.05rem 1.1rem;",
"  display:flex;flex-direction:column;gap:.85rem;transition:transform .5s var(--ease),border-color .35s var(--ease),box-shadow .5s var(--ease)}",
".card:hover{transform:translateY(-4px);border-color:var(--accent);box-shadow:var(--shadow)}",
".card-top{display:flex;flex-direction:column;gap:.25rem}",
".card-top h3{font-family:var(--font-display);font-weight:600;font-size:1.08rem;letter-spacing:-.01em;line-height:1.15}",
".card-meta{font-family:var(--font-mono);font-size:.72rem;color:var(--muted)}",
".card-actions{display:flex;gap:.5rem;margin-top:auto}",
".copy-btn{flex:1;border-radius:999px;background:var(--ink);color:var(--bg);padding:.55rem .8rem;font-size:.85rem;font-weight:500;",
"  transition:background .3s var(--ease),transform .3s var(--ease)}",
".copy-btn:hover{background:var(--accent);color:var(--accent-ink)}",
".copy-btn:active{transform:scale(.97)}",
".copy-btn.done{background:var(--accent);color:var(--accent-ink)}",
".run-link{border-radius:999px;border:1px solid var(--line-strong);color:var(--ink);padding:.55rem .8rem;font-size:.85rem;",
"  display:flex;align-items:center;justify-content:center;transition:border-color .3s var(--ease),background .3s var(--ease)}",
".run-link:hover{border-color:var(--ink);background:var(--surface-2)}",
".empty{color:var(--muted);padding:2.5rem 0;text-align:center;grid-column:1/-1;display:none}",
"@media (prefers-reduced-motion: reduce){.card{transition:none}}",

"/* ============ faq ============ */",
".faq{margin-top:2.6rem;border-top:1px solid var(--line)}",
".faq details{border-bottom:1px solid var(--line)}",
".faq summary{list-style:none;cursor:pointer;padding:1.4rem 0;display:flex;justify-content:space-between;align-items:center;gap:1rem;",
"  font-family:var(--font-display);font-weight:500;font-size:1.12rem;letter-spacing:-.01em}",
".faq summary::-webkit-details-marker{display:none}",
".faq .pm{width:1.4rem;height:1.4rem;flex:none;position:relative;transition:transform .35s var(--ease)}",
".faq .pm::before,.faq .pm::after{content:'';position:absolute;left:50%;top:50%;background:var(--ink);transform:translate(-50%,-50%)}",
".faq .pm::before{width:.85rem;height:1.5px}.faq .pm::after{width:1.5px;height:.85rem;transition:transform .35s var(--ease)}",
".faq details[open] .pm::after{transform:translate(-50%,-50%) scaleY(0)}",
".faq .ans{color:var(--muted);max-width:62ch;padding:0 0 1.5rem;font-size:1rem}",
"@media (prefers-reduced-motion: reduce){.faq .pm,.faq .pm::after{transition:none}}",

"/* ============ closing ============ */",
".closing{text-align:center;padding:clamp(5rem,10vw,9rem) 0}",
".closing h2{font-family:var(--font-display);font-weight:600;font-size:clamp(2.2rem,5.5vw,4rem);letter-spacing:-.025em;line-height:1.02;max-width:16ch;margin:0 auto 2rem}",

"/* ============ footer ============ */",
".footer{border-top:1px solid var(--line);padding:2.6rem 0 3.4rem}",
".footer .row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;align-items:center;color:var(--muted);font-size:.88rem}",
".footer a{color:var(--muted);transition:color .3s var(--ease)}",
".footer a:hover{color:var(--ink)}",

"/* ============ mobile menu ============ */",
"@media (max-width:760px){",
"  .nav-links{position:fixed;inset:0;z-index:-1;flex-direction:column;justify-content:center;gap:2rem;",
"    background:var(--nav-bg);-webkit-backdrop-filter:blur(26px) saturate(150%);backdrop-filter:blur(26px) saturate(150%);",
"    opacity:0;pointer-events:none;transition:opacity .4s var(--ease)}",
"  .nav.open .nav-links{opacity:1;pointer-events:auto}",
"  .nav-links a{font-size:1.6rem;font-family:var(--font-display);color:var(--ink)}",
"  .burger{display:block}",
"  .nav .desk-cta{display:none}",
"}",
"@media (min-width:761px){.nav-links{position:static;z-index:auto;flex-direction:row;background:none;backdrop-filter:none;opacity:1;pointer-events:auto}}",
].join("\n");

const appJs = [
"'use strict';",
"var PLATFORMS_SORTED = PLATFORMS.slice().sort(function(a,b){return a.name.localeCompare(b.name);});",
"var grid = document.getElementById('grid');",
"var emptyEl = document.getElementById('empty');",
"function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;');}",
"function makeCard(p){",
"  var card = document.createElement('article');",
"  card.className = 'card reveal';",
"  card.setAttribute('data-name', p.name.toLowerCase());",
"  card.setAttribute('data-id', p.id);",
"  var top = document.createElement('div'); top.className='card-top';",
"  top.innerHTML = '<h3>'+esc(p.name)+'</h3><span class=\"card-meta\">'+Math.round(p.bytes/1024)+' KB</span>';",
"  var actions = document.createElement('div'); actions.className='card-actions';",
"  var copy = document.createElement('button'); copy.type='button'; copy.className='copy-btn'; copy.textContent='复制书签';",
"  copy.addEventListener('click', function(){ copyUri(p.uri, copy); });",
"  var run = document.createElement('a'); run.className='run-link'; run.textContent='运行'; run.href=p.uri;",
"  run.setAttribute('title','拖到书签栏收藏，或点击在当前页运行');",
"  actions.appendChild(copy); actions.appendChild(run);",
"  card.appendChild(top); card.appendChild(actions);",
"  return card;",
"}",
"PLATFORMS_SORTED.forEach(function(p){ grid.appendChild(makeCard(p)); });",
"function copyUri(uri, btn){",
"  function ok(){ btn.textContent='已复制'; btn.classList.add('done'); setTimeout(function(){ btn.textContent='复制书签'; btn.classList.remove('done'); }, 1600); }",
"  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(uri).then(ok, fallback); } else { fallback(); }",
"  function fallback(){ var ta=document.createElement('textarea'); ta.value=uri; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ if(document.execCommand('copy')){ ok(); }else{ window.prompt('自动复制失败，请手动复制：',uri); } }catch(e){} document.body.removeChild(ta); }",
"}",
"var filterInput = document.getElementById('filter');",
"filterInput.addEventListener('input', function(){",
"  var q = filterInput.value.trim().toLowerCase();",
"  var shown = 0;",
"  Array.prototype.forEach.call(grid.children, function(card){",
"    var hit = !q || card.getAttribute('data-name').indexOf(q) > -1 || card.getAttribute('data-id').indexOf(q) > -1;",
"    card.style.display = hit ? '' : 'none'; if(hit) shown++;",
"  });",
"  emptyEl.style.display = shown ? 'none' : 'block';",
"});",
"var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;",
"var reveals = document.querySelectorAll('.reveal');",
"if(reduce || !('IntersectionObserver' in window)){",
"  Array.prototype.forEach.call(reveals, function(el){ el.classList.add('in'); });",
"} else {",
"  var io = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }); }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});",
"  setTimeout(function(){ Array.prototype.forEach.call(reveals, function(el){ io.observe(el); }); }, 60);",
"}",
"var nav = document.getElementById('nav');",
"var burger = document.getElementById('burger');",
"burger.addEventListener('click', function(){ nav.classList.toggle('open'); });",
"Array.prototype.forEach.call(document.querySelectorAll('.nav-links a'), function(a){ a.addEventListener('click', function(){ nav.classList.remove('open'); }); });",
"var sentinel = document.getElementById('sentinel');",
"if('IntersectionObserver' in window && sentinel){",
"  var io2 = new IntersectionObserver(function(es){ nav.classList.toggle('scrolled', !es[0].isIntersecting); }, {threshold:0});",
"  io2.observe(sentinel);",
"}",
"var themeBtn = document.getElementById('theme');",
"function applyTheme(t){ if(t==='dark'||t==='light'){ document.documentElement.setAttribute('data-theme', t); } else { document.documentElement.removeAttribute('data-theme'); } themeBtn.textContent = (document.documentElement.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark' ? '☾' : '☀'; }",
"var saved = null; try{ saved = localStorage.getItem('theme'); }catch(e){}",
"applyTheme(saved);",
"themeBtn.addEventListener('click', function(){ var cur = document.documentElement.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'); var next = cur==='dark'?'light':'dark'; try{ localStorage.setItem('theme', next); }catch(e){} applyTheme(next); });",
].join("\n");

const searchSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>';

const html =
"<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\">" +
"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
"<title>28种AI对话导出工具</title>" +
"<meta name=\"description\" content=\"把 ChatGPT、Claude、DeepSeek 等 28 个 AI 平台的对话，用浏览器书签一键导出为本地 Markdown，零安装、数据不出本机。\">" +
"<meta property=\"og:title\" content=\"28种AI对话导出工具\">" +
"<meta property=\"og:description\" content=\"浏览器书签一键导出 28 个 AI 平台的对话为 Markdown，无需安装扩展。\">" +
"<meta property=\"og:type\" content=\"website\">" +
"<link rel=\"preconnect\" href=\"https://api.fontshare.com\" crossorigin>" +
"<link href=\"https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=satoshi@400,500,700&f[]=jetbrains-mono@400,500&display=swap\" rel=\"stylesheet\">" +
"<style>" + css + "</style></head><body>" +

"<div id=\"sentinel\" style=\"position:absolute;top:0;height:1px;width:1px\"></div>" +
"<nav class=\"nav\" id=\"nav\"><div class=\"nav-inner\">" +
  "<a class=\"brand\" href=\"#top\"><span class=\"dot\"></span>28种AI对话导出工具</a>" +
  "<div class=\"nav-links\">" +
    "<a href=\"#how\">原理</a><a href=\"#platforms\">平台</a><a href=\"#faq\">常见问题</a>" +
  "</div>" +
  "<div class=\"nav-right\">" +
    "<button class=\"icon-btn\" id=\"theme\" aria-label=\"切换主题\">☀</button>" +
    "<a class=\"btn btn-primary desk-cta\" href=\"#platforms\">复制书签<span class=\"pill\">↗</span></a>" +
    "<button class=\"burger\" id=\"burger\" aria-label=\"菜单\"><span></span></button>" +
  "</div>" +
"</div></nav>" +

"<header class=\"hero\" id=\"top\"><div class=\"wrap\"><div class=\"hero-grid\">" +
  "<div class=\"reveal\">" +
    "<p class=\"eyebrow\">Bookmarklet · 无需安装扩展</p>" +
    "<h1>把 <em>28</em> 个 AI 对话，<br>存成你的 Markdown</h1>" +
    "<p class=\"lead\">在已登录的对话页点一下书签，把 ChatGPT、Claude、DeepSeek 等对话导出为本地 Markdown 文件。</p>" +
    "<div class=\"hero-cta\">" +
      "<a class=\"btn btn-primary\" href=\"#platforms\">复制书签，开始<span class=\"pill\">↗</span></a>" +
      "<a class=\"btn btn-ghost\" href=\"#how\">看看怎么用</a>" +
    "</div>" +
  "</div>" +
  "<div class=\"hero-panel reveal\">" +
    "<p class=\"cap\">支持的 28 个平台</p>" +
    "<div class=\"shell\"><div class=\"ticker-track\">" + tickerHtml + "</div></div>" +
  "</div>" +
"</div></div></header>" +

"<section class=\"stats\"><div class=\"wrap\"><div class=\"stats-grid\">" +
  "<div class=\"stat reveal\"><div class=\"num accent\">28</div><div class=\"lbl\">支持平台</div></div>" +
  "<div class=\"stat reveal\"><div class=\"num\">0</div><div class=\"lbl\">需装扩展</div></div>" +
  "<div class=\"stat reveal\"><div class=\"num\">0</div><div class=\"lbl\">数据离开本机</div></div>" +
  "<div class=\"stat reveal\"><div class=\"num\">AGPL-3.0</div><div class=\"lbl\">完全开源</div></div>" +
"</div></div></section>" +

"<section class=\"sec\" id=\"how\"><div class=\"wrap\">" +
  "<h2 class=\"reveal\">三步，把对话带回家</h2>" +
  "<p class=\"sub reveal\">不用装插件，不用开 App。一段代码，存进书签栏就够。</p>" +
  "<div class=\"steps\">" +
    "<div class=\"step reveal\"><div class=\"idx\">01</div><h3>复制书签</h3><p>在下方平台列表点「复制书签」，把代码存进浏览器书签栏。</p></div>" +
    "<div class=\"step reveal\"><div class=\"idx\">02</div><h3>打开对话</h3><p>进入已登录的 AI 对话页，点一下该书签注入导出按钮。</p></div>" +
    "<div class=\"step reveal\"><div class=\"idx\">03</div><h3>一键导出</h3><p>左键下载 Markdown，右键存 AfterChat，Shift+左键全量备份。</p></div>" +
  "</div>" +
"</div></section>" +

"<section class=\"sec\"><div class=\"wrap\"><div class=\"split\">" +
  "<div class=\"reveal\"><h2>为什么是书签，不是扩展或 App</h2><p class=\"sub\">核心只是运行在你已登录页面里的一段代码，同源执行，所以能带上你的登录态。</p></div>" +
  "<div class=\"principles reveal\">" +
    "<div class=\"principle\"><div class=\"k\">A</div><div><div class=\"t\">同源执行</div><div class=\"d\">代码跑在平台自己的页面里，Cookie 自动带上，没有跨域阻碍。</div></div></div>" +
    "<div class=\"principle\"><div class=\"k\">B</div><div><div class=\"t\">零安装</div><div class=\"d\">不审核、不更新、不占后台。书签栏里多一个条目就行。</div></div></div>" +
    "<div class=\"principle\"><div class=\"k\">C</div><div><div class=\"t\">数据不出本机</div><div class=\"d\">所有提取在本地页面完成，文件直接下载到你的设备。</div></div></div>" +
    "<div class=\"principle\"><div class=\"k\">D</div><div><div class=\"t\">开源可审计</div><div class=\"d\">基于 AfterChat（AGPL-3.0）派生，代码透明，用于对话备份。</div></div></div>" +
  "</div>" +
"</div></div></section>" +

"<section class=\"sec\" id=\"platforms\"><div class=\"wrap\">" +
  "<div class=\"pf-head\"><div class=\"reveal\"><h2>28 个平台，挑你常用的</h2><p class=\"sub\">点「复制书签」存进书签栏；或把「运行」拖到书签栏直接收藏。</p></div>" +
  "<div class=\"filter reveal\"><span>" + searchSvg + "</span><input id=\"filter\" type=\"text\" placeholder=\"筛选平台，如 deepseek\" aria-label=\"筛选平台\"></div></div>" +
  "<div class=\"grid\" id=\"grid\"></div>" +
  "<p class=\"empty\" id=\"empty\">没有匹配的 platform，换个关键词试试。</p>" +
"</div></section>" +

"<section class=\"sec\" id=\"faq\"><div class=\"wrap\"><h2 class=\"reveal\">常见问题</h2>" +
  "<div class=\"faq reveal\">" +
    "<details><summary>书签会跳转页面吗？<span class=\"pm\"></span></summary><div class=\"ans\">不会。以 javascript: 开头的书签点击时在当前页面执行代码，不离开当前页。普通 http 书签才会跳转。</div></details>" +
    "<details><summary>支持哪些平台？<span class=\"pm\"></span></summary><div class=\"ans\">覆盖 28 个，包括 ChatGPT、Claude、DeepSeek、Kimi、豆包、Copilot、Grok、Poe 等。上方可搜索查看完整列表。</div></details>" +
    "<details><summary>我的对话会被上传吗？<span class=\"pm\"></span></summary><div class=\"ans\">不会。所有内容提取都在你本机已登录的页面内完成，文件直接下载到本地，不经过任何服务器。</div></details>" +
    "<details><summary>为什么有的站点用不了？<span class=\"pm\"></span></summary><div class=\"ans\">少数实施严格 CSP 的页面会拦截 javascript: 书签。这种情况请改用原版 AfterChat 用户脚本。</div></details>" +
    "<details><summary>这是官方出品吗？<span class=\"pm\"></span></summary><div class=\"ans\">不是。它基于 AfterChat（AGPL-3.0）派生而来，按相同许可证开源，可用于对话备份。</div></details>" +
  "</div>" +
"</div></section>" +

"<section class=\"closing\"><div class=\"wrap\"><h2 class=\"reveal\">把下一次对话，留在你手里</h2>" +
  "<a class=\"btn btn-primary reveal\" href=\"#platforms\">复制书签，开始<span class=\"pill\">↗</span></a>" +
"</div></section>" +

"<footer class=\"footer\"><div class=\"wrap\"><div class=\"row\">" +
  "<span>28种AI对话导出工具 · 基于 AfterChat (AGPL-3.0) 构建</span>" +
  "<span>用于对话备份 · 数据不出本机</span>" +
"</div></div></footer>" +

"<script>const PLATFORMS=" + json + ";</script>" +
"<script>" + appJs + "</script>" +
"</body></html>";

fs.writeFileSync("index.html", html);
console.log("已生成 index.html，包含", platforms.length, "个平台卡片");

// build.js — 把 AfterChat 用户脚本拆成「每平台一个」自包含书签（bookmarklet）
// 思路：同源页面上下文是硬前提，所以书签必须在已登录的页面里直接执行（不 eval、不 fetch CDN）。
// 做法：用 acorn 切出「通用引擎 + 单个平台适配器」，esbuild minify 后包装成 javascript: URI。
const acorn = require("acorn");
const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const SRC = "afterchat.user.js";
const OUT = "dist";
const src = fs.readFileSync(SRC, "utf8");
fs.mkdirSync(OUT, { recursive: true });

// ---- 1. AST 定位 IIFE 内 helpers / PLATFORM_ADAPTERS / engine ----
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "script" });
let iifeBody = null, decl = null;
for (const s of ast.body) {
  if (s.type === "ExpressionStatement" && s.expression.type === "CallExpression" &&
      s.expression.callee.type === "FunctionExpression") {
    const body = s.expression.callee.body;
    for (const st of body.body) {
      if (st.type === "VariableDeclaration") {
        for (const d of st.declarations) {
          if (d.id && d.id.name === "PLATFORM_ADAPTERS") { iifeBody = body; decl = st; }
        }
      }
    }
    if (iifeBody) break;
  }
}
if (!iifeBody) throw new Error("找不到 IIFE / PLATFORM_ADAPTERS");

const helpers = src.slice(iifeBody.start, decl.start);        // CONFIG + 通用工具
const engine = src.slice(decl.end, iifeBody.end);             // 通用引擎（UI/导出/打包）

// ---- 2. iOS 分享面板兜底：downloadBlob 优先走 navigator.share ----
const patchedEngine = engine.replace(
  /function downloadBlob\(blob, filename\) \{\s*const url = URL\.createObjectURL\(blob\);/,
  `function downloadBlob(blob, filename) {
    if (navigator.share) {
      try {
        var f = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          return navigator.share({ files: [f], title: filename }).catch(function(e){ if (e && e.name === 'AbortError') return; alert('分享失败，请重试或使用不支持系统分享的桌面浏览器下载。'); });
        }
      } catch (e) {}
    }
    const url = URL.createObjectURL(blob);`
);
if (patchedEngine === engine) (() => { throw new Error("downloadBlob 补丁未命中"); })();

// ---- 3. 遍历每个适配器，生成独立书签 ----
const adapters = decl.declarations[0].init.elements;
const report = [];
for (const el of adapters) {
  const idProp = el.properties.find(p => p.key && p.key.name === "id");
  const nameProp = el.properties.find(p => p.key && p.key.name === "name");
  const id = idProp.value.value;
  const name = nameProp ? nameProp.value.value : id;
  const adapterText = src.slice(el.start, el.end);

  const bundle = `(function(){'use strict';` + helpers +
    `const PLATFORM_ADAPTERS=[` + adapterText + `];` + patchedEngine + `})();`;

  const minified = "/*! Copyright (C) 2026 AfterThink Studio. Modified 2026-12-04. AGPL-3.0-only; see LICENSE and NOTICE.md in the source distribution. */\n" + esbuild.transformSync(bundle, { minify: true, loader: "js", legalComments: "none" }).code;
  const uri = "javascript:" + encodeURIComponent(minified);

  fs.writeFileSync(path.join(OUT, id + ".js"), minified, "utf8");
  fs.writeFileSync(path.join(OUT, id + ".bookmarklet.txt"), uri, "utf8");
  report.push({ id, name, bytes: minified.length, uriLen: uri.length });
}

// ---- 4. 汇总 ----
report.sort((a, b) => a.bytes - b.bytes);
const total = report.reduce((s, r) => s + r.bytes, 0);
const overLimit = report.filter(r => r.uriLen > 100000);
console.log(`生成 ${report.length} 个平台书签，总体积 ${(total/1024).toFixed(1)} KB`);
console.log(`编码后长度区间：${Math.min(...report.map(r=>r.uriLen))} ~ ${Math.max(...report.map(r=>r.uriLen))} 字符`);
if (overLimit.length) console.warn("⚠ 超 100KB 书签（移动端可能拒绝）：" + overLimit.map(r=>r.id).join(", "));
console.log("\nid                平台                       min.js      javascript: URI");
for (const r of report) {
  console.log(r.id.padEnd(18), r.name.padEnd(26), (r.bytes/1024).toFixed(1)+"KB", r.uriLen+" chars");
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(report, null, 2), "utf8");

#!/usr/bin/env python3
"""Claudeのデザインキャンバス（.dc.html）を、ブラウザ単体で動くHTMLに変換するツール。

使い方:
    python3 tools/dc2html.py prototypes/<名前>/source/Main.dc.html prototypes/<名前>/index.html

対応している書き方（キャンバスの基本機能）:
    {{ path }}            テキストと属性の差し込み
    <sc-for list as>      繰り返し（$index も使える）
    <sc-if value>         条件表示
    onClick="{{ fn }}"    イベント（onXxx すべて）
    class Component extends DCLogic { renderVals() {...} }  と state / setState

対応していないもの: <dc-import>（子コンポーネント）、デザインシステムの部品、アップロード画像。
"""
import json
import re
import sys
from pathlib import Path

RUNTIME = r"""
(function () {
  "use strict";
  var SRC = JSON.parse(document.getElementById("dc-src").textContent);
  // sc-for / sc-if を <template> にしてから解析する（表の中でも位置がずれない）
  var markup = SRC.markup
    .replace(/<sc-(for|if)\b/g, function (_, k) { return "<template data-sc-" + k; })
    .replace(/<\/sc-(for|if)>/g, "</template>");
  var tpl = document.createElement("template");
  tpl.innerHTML = markup;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var p = typeof patch === "function" ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, p);
    schedule();
  };
  DCLogic.prototype.forceUpdate = function () { schedule(); };
  DCLogic.prototype.renderVals = function () { return {}; };

  var Component = new Function("DCLogic", SRC.script + "\n;return Component;")(DCLogic);
  var comp = new Component({});
  var root = document.getElementById("dc-root");

  function lookup(path, scope) {
    path = path.trim();
    if (path === "true") return true;
    if (path === "false") return false;
    if (path === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var m = /^(['"])(.*)\1$/.exec(path);
    if (m) return m[2];
    var parts = path.split("."), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  var WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  function interp(str, scope) {
    return str.replace(/\{\{([^}]+)\}\}/g, function (_, p) {
      var v = lookup(p, scope);
      return v == null ? "" : String(v);
    });
  }

  function renderChildren(nodes, scope, parent) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, parent);
  }
  function renderNode(node, scope, parent) {
    if (node.nodeType === 3) { parent.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    if (node.localName === "template" && node.hasAttribute("data-sc-for")) {
      var list = lookup((WHOLE.exec(node.getAttribute("list") || "") || [0, ""])[1], scope) || [];
      var as = node.getAttribute("as") || "item";
      for (var i = 0; i < list.length; i++) {
        var s = Object.create(scope); s[as] = list[i]; s.$index = i;
        renderChildren(node.content.childNodes, s, parent);
      }
      return;
    }
    if (node.localName === "template" && node.hasAttribute("data-sc-if")) {
      var val = lookup((WHOLE.exec(node.getAttribute("value") || "") || [0, "false"])[1], scope);
      if (val) renderChildren(node.content.childNodes, scope, parent);
      return;
    }
    var el = document.createElementNS(node.namespaceURI, node.localName);
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name, raw = at.value;
      if (name.indexOf("hint-") === 0) continue;
      var whole = WHOLE.exec(raw);
      if (/^on[a-z]+$/i.test(name) && whole) {
        var fn = lookup(whole[1], scope);
        if (typeof fn === "function") el.addEventListener(name.slice(2).toLowerCase(), fn);
        continue;
      }
      var v = whole ? lookup(whole[1], scope) : interp(raw, scope);
      if (v === false || v == null) continue;
      el.setAttribute(name, v === true ? "" : String(v));
    }
    renderChildren(node.localName === "template" ? node.content.childNodes : node.childNodes, scope, el);
    parent.appendChild(el);
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; render(); });
  }
  function render() {
    var x = window.scrollX, y = window.scrollY;
    var frag = document.createDocumentFragment();
    renderChildren(tpl.content.childNodes, comp.renderVals() || {}, frag);
    root.replaceChildren(frag);
    window.scrollTo(x, y);
  }
  if (comp.componentDidMount) setTimeout(function () { comp.componentDidMount(); });
  render();
})();
"""

PAGE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
{helmet}
</head>
<body>
<div id="dc-root"></div>
<script type="application/json" id="dc-src">{src}</script>
<script>{runtime}</script>
</body>
</html>
"""


def convert(src_path: Path, out_path: Path) -> None:
    text = src_path.read_text(encoding="utf-8")
    lang = (re.search(r'<html[^>]*\blang="([^"]+)"', text) or [None, "ja"])[1]
    title = (re.search(r"<title>(.*?)</title>", text, re.S) or [None, "Prototype"])[1].strip()
    body = re.search(r"<x-dc>(.*)</x-dc>", text, re.S)
    if not body:
        sys.exit("<x-dc> が見つかりません: キャンバスの .dc.html を指定してください")
    inner = body.group(1)
    helmet_m = re.search(r"<helmet>(.*?)</helmet>", inner, re.S)
    helmet = helmet_m.group(1).strip() if helmet_m else ""
    markup = inner[helmet_m.end():] if helmet_m else inner
    script_m = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', text, re.S)
    if not script_m:
        sys.exit("ロジックの <script type=\"text/x-dc\"> が見つかりません")
    if "<dc-import" in markup:
        print("注意: <dc-import> は未対応です。子コンポーネントは表示されません", file=sys.stderr)
    src = json.dumps({"markup": markup.strip(), "script": script_m.group(1)}, ensure_ascii=False)
    src = src.replace("</", "<\\/")  # </script> で途切れないように
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(PAGE.format(lang=lang, title=title, helmet=helmet, src=src, runtime=RUNTIME), encoding="utf-8")
    print(f"書き出しました: {out_path}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    convert(Path(sys.argv[1]), Path(sys.argv[2]))

import type { Theme } from '../state';

/**
 * テーマごとの言葉の置き換え。画面の文字を描いたあとに、この順で置き換える（長い言葉を先に）。
 * 数字と計算は変えない。製品A・B・C の名前はそのまま残す。
 */
type Rule = [RegExp, string];

const NAOSU = /(?<!お金に|作り|見|やり|選び|立て|書き|問い|考え)直す/g;

export const THEME_WORDS: Partial<Record<Theme, { rules: Rule[]; table: [string, string][] }>> = {
  war: {
    rules: [
      [/チームの総合力/g, '部隊の戦闘力'], [/判断が必要なこと/g, '軍議'], [/打ち手/g, '作戦'], [/稼ぐ仕事/g, '攻略'], [/稼ぐ/g, '攻略'], [/追われる/g, '防戦'], [NAOSU, '修繕'],
      [/火消し/g, '防戦と修繕'], [/品質の波及/g, '波及の損害'], [/月次評価/g, '戦後報告'], [/振り返り/g, '戦訓のまとめ'],
      [/伸ばす/g, '進軍'], [/(?<!見)守る/g, '防衛'], [/終わらせる/g, '撤退'], [/メンバー/g, '隊員'], [/製品(?![A-CＡ-Ｃ])/g, '領地'],
    ],
    table: [['軍議', '判断が必要なこと'], ['作戦', '打ち手'], ['攻略・防戦・修繕', '稼ぐ・追われる・直す'], ['防戦と修繕', '火消し'], ['進軍・防衛・撤退', '伸ばす・守る・終わらせる'], ['領地', '製品'], ['隊員', 'メンバー'], ['戦後報告', '月次評価'], ['戦訓のまとめ', '振り返り']],
  },
  rail: {
    rules: [
      [/チームの総合力/g, '乗務員の総合力'], [/判断が必要なこと/g, 'イベントマス'], [/打ち手/g, '物件'], [/稼ぐ仕事/g, '青マス'], [/稼ぐ/g, '青マス'], [/追われる/g, '黄マス'], [NAOSU, '赤マス'],
      [/火消し/g, '黄・赤マス'], [/品質の波及/g, '赤字の波及'], [/月次評価/g, '決算'],
      [/伸ばす/g, '延伸'], [/(?<!見)守る/g, '維持'], [/終わらせる/g, '廃線'], [/メンバー/g, '乗務員'], [/製品(?![A-CＡ-Ｃ])/g, '路線'],
    ],
    table: [['イベントマス', '判断が必要なこと'], ['物件', '打ち手'], ['青・黄・赤マス', '稼ぐ・追われる・直す'], ['黄・赤マス', '火消し'], ['延伸・維持・廃線', '伸ばす・守る・終わらせる'], ['路線', '製品'], ['乗務員', 'メンバー'], ['決算', '月次評価'], ['赤字の波及', '品質の波及']],
  },
  sengoku: {
    rules: [
      [/チームの総合力/g, '軍勢の士気'], [/判断が必要なこと/g, '評定'], [/打ち手/g, '策'], [/稼ぐ仕事/g, '攻め'], [/稼ぐ/g, '攻め'], [/追われる/g, '籠城'], [NAOSU, '普請'],
      [/火消し/g, '籠城と普請'], [/品質の波及/g, '一揆の損害'], [/月次評価/g, '論功行賞'], [/(?<!合戦の)振り返り/g, '合戦の振り返り'],
      [/伸ばす/g, '攻める'], [/終わらせる/g, '兵を退く'], [/メンバー/g, '家臣'], [/製品(?![A-CＡ-Ｃ])/g, '国'],
    ],
    table: [['評定', '判断が必要なこと'], ['策', '打ち手'], ['攻め・籠城・普請', '稼ぐ・追われる・直す'], ['籠城と普請', '火消し'], ['攻める・守る・兵を退く', '伸ばす・守る・終わらせる'], ['国', '製品'], ['家臣', 'メンバー'], ['論功行賞', '月次評価'], ['一揆の損害', '品質の波及']],
  },
};

export function translateText(t: string, theme: Theme) {
  const w = THEME_WORDS[theme];
  if (!w) return t;
  let out = t;
  for (const [re, to] of w.rules) out = out.replace(re, to);
  return out;
}

/** root の中の文字を置き換え、以後の書き換えも見張る。data-notr の中は触らない */
export function startTranslating(root: HTMLElement, theme: Theme) {
  if (!THEME_WORDS[theme]) return () => {};
  const skip = (n: Node) => {
    const el = n.parentElement;
    return !el || !!el.closest('[data-notr], script, style, select, option, textarea');
  };
  // 自分で書き換えた直後の値はもう一度置き換えない（置き換えの繰り返しを防ぐ）
  const done = new WeakMap<Node, string>();
  const fix = (n: Node) => {
    if (n.nodeType !== Node.TEXT_NODE || skip(n)) return;
    const v = n.nodeValue ?? '';
    if (done.get(n) === v) return;
    const t = translateText(v, theme);
    done.set(n, t);
    if (t !== v) n.nodeValue = t;
  };
  const walk = (start: Node) => {
    if (start.nodeType === Node.TEXT_NODE) return fix(start);
    const tw = document.createTreeWalker(start, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) fix(n);
  };
  walk(root);
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') fix(m.target);
      m.addedNodes.forEach(walk);
    }
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  return () => mo.disconnect();
}

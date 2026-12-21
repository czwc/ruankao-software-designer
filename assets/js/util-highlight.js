/* ===== 关键词自动高亮（重点字眼加背景色，强化记忆锚点） =====
 * hlTerms(html, terms)：把 terms 里的术语在正文文本中出现的位置包上
 * <mark class="term-hl">。规则：
 *   - 只处理标签之外的文本节点，不破坏 HTML 结构与 onclick/id 等属性
 *   - 跳过 <svg> 内部（<mark> 不是合法 SVG 元素，避免破坏图解渲染）
 *   - 长词优先："二叉树"不会被"树"截胡
 *   - 英文术语自动加词边界："LRU"不会命中"ALRUX"，"TCP"不误标"TCP/IP"里的 IP
 *   - 单字术语与出现超过 25 次的超高频词自动跳过，避免满屏噪音
 * extractTitleTerms(title)：从课题标题提取关键术语
 *   （按 · 、 ， : ： vs 与 和 空格 等切分，兼容讲义与 Java 课的标题风格）。
 */

function _hlEscapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hlTerms(html, terms) {
  if (!html || !terms || !terms.length) return html;
  const raw = [...new Set(terms.map(t => String(t).trim()))].filter(t => t.length >= 2);
  // 频率上限：出现过多的词太泛，标了反而稀释重点
  const list = raw.filter(t => {
    const c = html.match(new RegExp(_hlEscapeRe(t), 'g'));
    return !c || c.length <= 25;
  });
  if (!list.length) return html;
  const re = new RegExp(
    list.sort((a, b) => b.length - a.length).map(t =>
      /^[A-Za-z0-9_]+$/.test(t)
        ? '(?<![A-Za-z0-9])' + _hlEscapeRe(t) + '(?![A-Za-z0-9])'
        : _hlEscapeRe(t)
    ).join('|'),
    'gi'
  );
  let inSvg = false;
  return html.split(/(<[^>]+>)/).map(seg => {
    if (seg.startsWith('<')) {
      const low = seg.toLowerCase();
      if (low.startsWith('<svg')) inSvg = true;
      else if (low.startsWith('</svg')) inSvg = false;
      return seg;
    }
    if (inSvg) return seg;
    return seg.replace(re, m => '<mark class="term-hl">' + m + '</mark>');
  }).join('');
}

// 课题标题形如 "线性表 · 顺序表 vs 链表"、"继承：extends、super 与方法重写"
function extractTitleTerms(title) {
  if (!title) return [];
  return String(title)
    .split(/[·•・、，,:：]|(?:\s+vs\s+)|(?:\s+VS\s+)|与|和|\s+/g)
    .map(s => s.trim())
    .filter(s => s.length >= 2 && s.length <= 12);
}

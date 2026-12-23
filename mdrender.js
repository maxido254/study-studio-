/* A small Markdown to HTML converter for the Build Apps guides.
   Handles headings, paragraphs, lists (nested), tables, quotes, code blocks, bold, italic,
   inline code and links. All text is escaped first, so guide content can never run as HTML. */

const mdEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function mdInline(raw) {
  const codes = [];
  let s = raw.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = mdEsc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, url) => /^https?:\/\//.test(url)
    ? `<a href="${url}" target="_blank" rel="noopener">${text}</a>`
    : `<a href="#" data-guide="${url.replace(/\.md$/, '')}">${text}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + mdEsc(codes[+i]) + '</code>');
}

function mdList(items) {
  let html = '';
  const stack = [];
  for (const it of items) {
    while (stack.length && it.ind < stack[stack.length - 1].ind) html += '</li></' + stack.pop().tag + '>';
    const top = stack[stack.length - 1];
    if (!top || it.ind > top.ind) {
      const tag = it.ord ? 'ol' : 'ul';
      html += `<${tag}${it.ord && it.num > 1 ? ` start="${it.num}"` : ''}><li>` + mdInline(it.text);
      stack.push({ ind: it.ind, tag });
    } else {
      html += '</li><li>' + mdInline(it.text);
    }
  }
  while (stack.length) html += '</li></' + stack.pop().tag + '>';
  return html;
}

/* Returns the HTML for a guide. stepKey(i, title) gives each "Step" heading a checkbox. */
function mdToHtml(md, stepFn) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0, step = 0;
  const startsBlock = l => /^(```|#{1,3} |>|\s*([-*]|\d+\.) |\|)/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }

    if (l.startsWith('```')) {
      const lang = l.slice(3).trim(), buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      out.push(`<div class="codeblock"><div class="codebar"><span>${mdEsc(lang)}</span><button class="copy ghost">Copy</button></div><pre><code>${mdEsc(buf.join('\n'))}</code></pre></div>`);
      continue;
    }

    let m = /^(#{1,3}) (.*)$/.exec(l);
    if (m) {
      const level = m[1].length + 1, text = m[2];
      if (level === 3 && /^Step \d+/.test(text) && stepFn) out.push(`<h3 class="stepHead">${stepFn(step++, text)}</h3>`);
      else out.push(`<h${level}>${mdInline(text)}</h${level}>`);
      i++; continue;
    }

    if (l.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = row => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(l);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      out.push('<div class="tablewrap"><table><thead><tr>' + head.map(c => `<th>${mdInline(c)}</th>`).join('') + '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + r.map(c => `<td>${mdInline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }

    if (l.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push('<blockquote>' + mdInline(buf.join(' ')) + '</blockquote>');
      continue;
    }

    m = /^(\s*)([-*]|\d+\.) (.*)$/.exec(l);
    if (m) {
      const items = [];
      while (i < lines.length) {
        const x = /^(\s*)([-*]|(\d+)\.) (.*)$/.exec(lines[i]);
        if (!x) break;
        items.push({ ind: x[1].length, ord: !!x[3], num: x[3] ? +x[3] : 0, text: x[4] });
        i++;
      }
      out.push(mdList(items));
      continue;
    }

    const buf = [l];
    i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) buf.push(lines[i++]);
    out.push('<p>' + mdInline(buf.join(' ')) + '</p>');
  }
  return out.join('\n');
}

/* Plain text for read-aloud: skips code and tables. */
function mdToSpeech(md) {
  return md.replace(/\r/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\|.*$/gm, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*#>|]/g, '')
    .replace(/^\s*([-]|\d+\.)\s+/gm, '')
    .replace(/\s*\n\s*/g, '. ')
    .replace(/\.\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

if (typeof module !== 'undefined') module.exports = { mdToHtml, mdToSpeech, mdInline };

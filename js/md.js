/* Minimal, safe Markdown renderer (headings, paragraphs, lists incl. one nesting level,
   tables, code blocks, blockquotes, hr, bold/italic/code/links). Input is HTML-escaped first. */
(function () {
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function inline(s) {
    // s is already escaped. Protect inline code first.
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*(\S(?:[^*]*\S)?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*(\S(?:[^*\n]*?\S)?)\*(?![\w*])/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^\w])_(\S(?:[^_\n]*?\S)?)_(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + codes[+i] + '</code>'; });
    return s;
  }

  function splitRow(line) {
    var t = line.trim();
    if (t.charAt(0) === '|') t = t.slice(1);
    if (t.charAt(t.length - 1) === '|') t = t.slice(0, -1);
    // allow escaped pipes \|
    var cells = t.replace(/\\\|/g, '\u0001').split('|');
    return cells.map(function (c) { return c.replace(/\u0001/g, '|').trim(); });
  }

  function render(src) {
    if (!src) return '';
    var lines = esc(src).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;

    function isTableSep(l) { return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l); }
    function listItem(l) { return /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(l); }

    while (i < lines.length) {
      var line = lines[i];

      if (/^\s*$/.test(line)) { i++; continue; }

      // fenced code
      var fence = /^\s*```/.exec(line);
      if (fence) {
        var buf = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out.push('<pre><code>' + buf.join('\n') + '</code></pre>');
        continue;
      }

      var h = /^(#{1,6})\s+(.*)$/.exec(line);
      if (h) {
        var lvl = Math.min(6, h[1].length + 1); // # -> h2 (page has its own h1)
        out.push('<h' + lvl + '>' + inline(h[2]) + '</h' + lvl + '>');
        i++; continue;
      }

      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      // table
      if (line.indexOf('|') !== -1 && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        var head = splitRow(line);
        i += 2;
        var rows = [];
        while (i < lines.length && lines[i].indexOf('|') !== -1 && !/^\s*$/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
        var t = '<div class="table-wrap"><table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
        rows.forEach(function (r) { t += '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; });
        out.push(t + '</tbody></table></div>');
        continue;
      }

      // blockquote
      if (/^\s*&gt;\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) { q.push(lines[i].replace(/^\s*&gt;\s?/, '')); i++; }
        out.push('<blockquote>' + render.inner(q.join('\n')) + '</blockquote>');
        continue;
      }

      // lists (one nesting level)
      var li = listItem(line);
      if (li) {
        var ordered = /\d/.test(li[2]);
        var baseIndent = li[1].length;
        var html = ordered ? '<ol>' : '<ul>';
        var open = false;
        while (i < lines.length) {
          var m = listItem(lines[i]);
          if (m && m[1].length <= baseIndent + 1) {
            if (open) html += '</li>';
            html += '<li>' + inline(m[3]);
            open = true; i++;
          } else if (m && m[1].length > baseIndent + 1) {
            var sub = /\d/.test(m[2]);
            html += sub ? '<ol>' : '<ul>';
            while (i < lines.length) {
              var s2 = listItem(lines[i]);
              if (!s2 || s2[1].length <= baseIndent + 1) break;
              html += '<li>' + inline(s2[3]) + '</li>';
              i++;
            }
            html += sub ? '</ol>' : '</ul>';
          } else if (!m && /^\s{2,}\S/.test(lines[i]) && open) {
            html += ' ' + inline(lines[i].trim()); i++;
          } else break;
        }
        if (open) html += '</li>';
        out.push(html + (ordered ? '</ol>' : '</ul>'));
        continue;
      }

      // paragraph
      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,6})\s/.test(lines[i]) &&
             !listItem(lines[i]) && !/^\s*```/.test(lines[i]) && !/^\s*&gt;/.test(lines[i]) &&
             !(lines[i].indexOf('|') !== -1 && i + 1 < lines.length && isTableSep(lines[i + 1]))) {
        p.push(lines[i].trim()); i++;
      }
      if (p.length) out.push('<p>' + inline(p.join(' ')) + '</p>');
      else i++;
    }
    return out.join('\n');
  }
  // Inner render on already-escaped text (for blockquotes): unescape then render again.
  render.inner = function (escaped) {
    var raw = escaped.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
    return render(raw);
  };

  window.APD = window.APD || {};
  APD.md = render;
  APD.esc = esc;
  APD.inline = function (s) { return inline(esc(s || '')); };
})();

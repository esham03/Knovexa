import { Fragment } from 'react'
import { slugifyHeading } from '../../utils/markdown'

/**
 * Escaping-first safe Markdown renderer (zero dangerouslySetInnerHTML / XSS risk).
 * Supports H2/H3, paragraphs, bold, italic, inline code, lists, tables, and safe https links.
 */
function renderInline(text, keyPrefix = 'i') {
  const tokens = []
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g
  let lastIndex = 0
  let match
  let idx = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index))
    }
    const raw = match[0]
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={`${keyPrefix}-${idx++}`} className="font-semibold text-[var(--ks-text)]">
          {raw.slice(2, -2)}
        </strong>,
      )
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-${idx++}`} className="italic">
          {raw.slice(1, -1)}
        </em>,
      )
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-${idx++}`}
          className="rounded bg-primary-soft px-1.5 py-0.5 font-mono text-[0.85em] text-primary"
        >
          {raw.slice(1, -1)}
        </code>,
      )
    } else {
      const linkMatch = raw.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
      if (linkMatch) {
        tokens.push(
          <a
            key={`${keyPrefix}-${idx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-secondary underline decoration-secondary/40 underline-offset-2 hover:decoration-secondary"
          >
            {linkMatch[1]}
          </a>,
        )
      } else {
        tokens.push(raw)
      }
    }
    lastIndex = match.index + raw.length
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex))
  }
  return tokens
}

export function MarkdownRenderer({ content = '' }) {
  const lines = (content || '').split(/\r?\n/)
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i += 1
      continue
    }

    if (line.startsWith('### ')) {
      const text = line.slice(4).trim()
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="font-heading mt-6 text-lg font-semibold text-[var(--ks-text)]"
        >
          {renderInline(text, `h3-${i}`)}
        </h3>,
      )
      i += 1
      continue
    }

    if (line.startsWith('## ')) {
      const text = line.slice(3).trim()
      blocks.push(
        <h2
          key={`h2-${i}`}
          id={slugifyHeading(text)}
          className="font-heading mt-8 scroll-mt-24 text-xl font-bold text-[var(--ks-text)] sm:text-2xl"
        >
          {renderInline(text, `h2-${i}`)}
        </h2>,
      )
      i += 1
      continue
    }

    // Bullet list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items = []
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        items.push(lines[i].trim().slice(2))
        i += 1
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2 pl-5 text-[var(--ks-text-secondary)] list-disc">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item, `li-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      )
      continue
    }

    // Markdown table
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim())
        i += 1
      }
      const parseRow = (r) =>
        r
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
      const header = parseRow(tableLines[0])
      const bodyRows = tableLines.slice(2).map(parseRow)
      blocks.push(
        <div key={`tbl-${i}`} className="my-5 overflow-x-auto rounded-xl border border-[var(--ks-border)]">
          <table className="min-w-full divide-y divide-[var(--ks-border)] text-left text-sm">
            <thead className="bg-[var(--ks-surface-subtle)]">
              <tr>
                {header.map((col, idx) => (
                  <th key={idx} className="px-4 py-2.5 font-semibold text-[var(--ks-text)]">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ks-border)] bg-[var(--ks-surface)]/70">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-[var(--ks-text-secondary)]">
                      {renderInline(cell, `td-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // Paragraph
    const paraLines = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !lines[i].trim().startsWith('|')
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }
    const paraText = paraLines.join(' ')
    blocks.push(
      <p key={`p-${i}`} className="my-3.5 text-base leading-[1.75] text-[var(--ks-text-secondary)]">
        {renderInline(paraText, `p-${i}`)}
      </p>,
    )
  }

  return <Fragment>{blocks}</Fragment>
}

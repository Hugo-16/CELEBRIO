/** Baixa um arquivo gerado no navegador */
export function download(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['﻿' + content], { type })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// células que começam com = + - @ viram fórmula no Excel: o apóstrofo impede isso
const cell = (v: string | number) => {
  const s = String(v ?? '')
  // telefones (+55 11 ...) e números ficam como estão
  if (typeof v !== 'string' || /^[+-]?[\d\s().-]+$/.test(s)) return s
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
}

export const csv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((v) => `"${cell(v).replace(/"/g, '""')}"`).join(';')).join('\n')

/** Abre uma página simples pronta para "Salvar como PDF" na impressão */
export function printHtml(title: string, body: string) {
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font:14px/1.5 system-ui,sans-serif;color:#222;margin:32px}h1{font:500 28px Georgia,serif;margin:0 0 16px}
table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left;vertical-align:top}
th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#666}.msg{break-inside:avoid;border-left:3px solid #742428;padding:8px 14px;margin:0 0 14px}
.msg p{margin:0 0 4px;font:italic 16px/1.5 Georgia,serif}.tbl{break-inside:avoid;margin:0 0 18px}.tbl h2{font:500 18px Georgia,serif;margin:0 0 4px}</style>
</head><body>${body}</body></html>`)
  w.document.close()
  // chamado daqui (e não por um <script> na página) para funcionar com a política de segurança (CSP)
  setTimeout(() => w.print(), 300)
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

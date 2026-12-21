import React, { useCallback, useEffect, useState } from 'react'
import { t, useLang, getLang } from '@md/editor-tiptap'
import { invoke, isTauri } from './core.js'
import { baseName } from './repos.js'

/*
 * 설정 줄 아래의 두 줄 — MD Notepad 의 SavePdf.jsx · WinAssoc.jsx 를 가져왔다.
 *
 * PDF: 인쇄 대화상자 없이 WebView2 가 바로 만든다(md-core/pdf.rs). 화면이 아니라
 *   인쇄용 규칙(@media print — app.css · editor-core/editor.css)으로 그려져 툴바·탭·트리가 빠지고,
 *   화면에서 전체 폭을 써도 PDF 는 고정 폭이다.
 * 파일 연결: HKCU 만 건드린다. 기본 앱 지정은 Windows 정책상 사용자가 직접 고른다.
 */

const IS_WINDOWS = /Windows/i.test(navigator.userAgent)
const pickPath = (r) => (typeof r === 'string' ? r : r?.path ?? null)
/*
 * Rust(win_assoc.rs)가 돌려주는 한국어 상태 문구를 화면 언어로. 모르는 문구는 그대로 둔다
 */
const fromRust = (s) => {
  const m = /^등록 완료 · (.*)$/.exec(String(s))
  return m ? t('등록 완료 · {exts}', { exts: m[1] }) : t(String(s))
}
const suggest = (p) => (p ? p.replace(/\.[^.\\/]+$/, '') + '.pdf' : t('문서.pdf'))

export function SavePdf({ docPath }) {
  useLang()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  if (!isTauri || !IS_WINDOWS) return null

  const run = async () => {
    const { save } = await import('@tauri-apps/plugin-dialog')
    const target = pickPath(await save({ filters: [{ name: 'PDF', extensions: ['pdf'] }], defaultPath: suggest(docPath) }))
    if (!target) return
    setBusy(true)
    setMsg('')
    try {
      await invoke('save_pdf', { path: target })
      setMsg(t('저장됨 · {name}', { name: baseName(target) }))
    } catch (e) {
      setMsg(t('실패: {err}', { err: e }))
    }
    setBusy(false)
  }

  return (
    <div className="row-line">
      <span>PDF</span>
      <button type="button" onClick={run} disabled={busy}>{busy ? t('만드는 중…') : t('지금 문서를 PDF로')}</button>
      <span className="hint">{t('A4 세로 · 여백 0.5인치 · 언제나 고정 폭.')}{msg && <b> {msg}</b>}</span>
    </div>
  )
}

export function WinAssoc() {
  useLang()
  const [st, setSt] = useState(null)
  const [msg, setMsg] = useState('')
  const refresh = useCallback(async () => {
    if (!isTauri) return
    try { setSt(await invoke('assoc_status')) } catch (e) { setMsg(String(e)) }
  }, [])
  useEffect(() => { refresh() }, [refresh])
  if (!isTauri || !IS_WINDOWS || (st && !st.supported)) return null

  // 등록은 탐색기 메뉴 글자를 지금 화면 언어로 적는다
  const run = async (cmd) => {
    try {
      setMsg(fromRust(await invoke(cmd, cmd === 'assoc_register' ? { lang: getLang() } : undefined)))
      await refresh()
    } catch (e) { setMsg(t('실패: {err}', { err: fromRust(e) })) }
  }
  const stale = st && !st.registered && st.registered_exe

  return (
    <div className="row-line">
      <span>{t('Windows 연결')}</span>
      <button type="button" onClick={() => run('assoc_register')}>{st?.registered ? t('다시 등록') : t('등록')}</button>
      <button type="button" onClick={() => run('assoc_unregister')} disabled={!st?.registered && !stale}>{t('연결 해제')}</button>
      {/* 두 번 눌러 열기를 이 앱으로 — Windows 는 프로그램이 스스로 기본 앱이 되게 두지 않는다. 설정의 이 앱 쪽을 연다 */}
      <button type="button" onClick={() => run('assoc_choose_default')}
              title={t('설정 → 기본 앱 의 MDNotePad+ 쪽을 엽니다. .md 를 눌러 이 앱을 고르면 두 번 눌러 열기가 이 앱이 됩니다')}>{t('기본 앱으로 정하기…')}</button>
      <span className="hint">
        {st?.registered
          ? t('등록됨 — 탐색기에서 .md 우클릭 → “MDNotePad+로 열기”. 메모장처럼 새 창(단순 모드)으로 열린다.')
          : stale ? t('다른 빌드로 등록돼 있습니다. “다시 등록”을 누르세요.')
            : t('.md · .markdown · .mdx 우클릭 메뉴와 연결 프로그램 목록에 추가합니다.')}
        {msg && <b> · {msg}</b>}
      </span>
    </div>
  )
}

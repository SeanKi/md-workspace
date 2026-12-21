import { useCallback, useState } from 'react'
import { confirm } from '@tauri-apps/plugin-dialog'
import { t } from '@md/editor-tiptap'
import { isTauri } from './core.js'
import {
  checkName, createDir, createNote, deletePath, dirOf, isInside, join, renamePath, samePath,
} from './fileOps.js'
import { copyText, openSimple, openInExplorer } from './shell.js'

const IS_MOBILE = /Android|iPhone|iPad/i.test(navigator.userAgent)

/**
 * 트리에서 만들고 · 이름 바꾸고 · 옮기고 · 지우는 동작.
 *
 * 바뀐 자리의 상위 폴더만 다시 읽는다(`versions`). 트리 전체를 다시 그리면
 * 펼쳐 둔 것이 모두 접혀 어디를 보고 있었는지 잃어버린다.
 *
 * @param onPathChanged (옛경로, 새경로|null, 종류) — 열려 있는 문서가 영향을 받을 때와
 *        저장소에 커밋으로 남길 일이 생겼을 때 알린다. 종류는 rename · move · delete.
 */
export default function useTreeOps({ onOpen, onPathChanged, remote = false, onFetchAll }) {
  const [versions, setVersions] = useState({})
  const [menu, setMenu] = useState(null)      // { x, y, target }
  const [dialog, setDialog] = useState(null)  // { kind, parent|target, value }
  const [notice, setNotice] = useState(null)   // { text, ok }

  const refresh = useCallback((path) => {
    setVersions((v) => ({ ...v, [path]: (v[path] ?? 0) + 1 }))
  }, [])

  const say = useCallback((text, ok) => {
    setNotice({ text, ok })
    setTimeout(() => setNotice(null), ok ? 2500 : 5000)
  }, [])

  const fail = useCallback((e) => say(String(e).replace(/^Error:\s*/, ''), false), [say])

  const openMenu = useCallback((e, target) => {
    e.preventDefault()
    e.stopPropagation()
    setMenu({ x: e.clientX, y: e.clientY, target })
  }, [])

  const closeMenu = useCallback(() => setMenu(null), [])

  const remove = useCallback(async (it) => {
    // 원격이 붙은 저장소에서 지우면 다른 기기에서도 지워진다 — 그 말을 해 둔다
    const q = remote
      ? t('"{name}" 을(를) 지울까요?\n원격과 다른 기기에서도 지워집니다. (원격의 이력에는 남습니다)', { name: it.name })
      : t('"{name}" 을(를) 휴지통으로 보낼까요?', { name: it.name })
    const ok = isTauri
      ? await confirm(q, { title: t('삭제'), kind: 'warning' })
      : window.confirm(q)
    if (!ok) return
    try {
      // 받지 않은 ☁ 문서는 로컬에 없다 — 원격에서만 지운다 (onPathChanged → 동기화)
      if (!it.remote) await deletePath(it.path)
      refresh(dirOf(it.path))
      onPathChanged?.(it.path, null, 'delete')
    } catch (e) { fail(e) }
  }, [refresh, onPathChanged, fail, remote])

  const startRename = useCallback((it) => {
    if (!it || it.isRoot) return
    setDialog({ kind: 'rename', target: it, value: it.name })
  }, [])

  /**
   * 끌어다 놓아 다른 폴더로 옮긴다.
   *
   * 파일 시스템에는 "순서" 라는 것이 없으므로 같은 폴더 안에서 자리를 바꾸는 일은
   * 없다. 폴더를 자기 자신(또는 자기 아래)으로 넣는 것도 막아야 한다 —
   * 그렇게 하면 옮긴 것이 통째로 사라진 것처럼 보인다.
   */
  const move = useCallback(async (entry, toDir) => {
    const from = entry.path
    const parent = dirOf(from)
    if (samePath(parent, toDir)) {
      fail(t('이미 그 폴더에 있습니다. 같은 폴더 안에서는 순서를 바꿀 수 없습니다.'))
      return
    }
    if (entry.is_dir && (samePath(from, toDir) || isInside(toDir, from))) {
      fail(t('폴더를 자기 자신 안으로 옮길 수 없습니다.'))
      return
    }
    const to = join(toDir, entry.name)
    try {
      await renamePath(from, to)
      refresh(parent)
      refresh(toDir)
      onPathChanged?.(from, to, 'move')
    } catch (e) { fail(e) }
  }, [refresh, onPathChanged, fail])

  /** 문서를 MDNotePad+ 단순 모드 새 창으로 · 폴더를 탐색기로 */
  const openElsewhere = useCallback(async (it) => {
    try {
      if (it.is_dir) await openInExplorer(it.path)
      else {
        await openSimple(it.path)
        say(t('새 창(단순 모드)으로 열었습니다 — {name}', { name: it.name }), true)
      }
    } catch (e) { fail(e) }
  }, [say, fail])

  const copyPath = useCallback(async (it) => {
    try {
      await copyText(it.path)
      say(t('경로를 복사했습니다'), true)
    } catch (e) { fail(e) }
  }, [say, fail])

  /** 지금 누른 자리에서 할 수 있는 것들 */
  const menuItems = useCallback((it) => {
    const items = []
    // 받지 않은 ☁ 것 — 열면 받는다. 이름 바꾸기·옮기기는 받은 뒤에
    if (it.remote) {
      if (!it.is_dir) items.push({ label: t('받아서 열기'), run: () => onOpen(it.path) })
      items.push({ label: t('경로 복사'), run: () => copyPath(it) })
      items.push({ sep: true })
      items.push({ label: t('삭제 (원격에서)'), danger: true, run: () => remove(it) })
      return items
    }
    if (it.is_dir) {
      items.push({ label: t('새 노트'), run: () => setDialog({ kind: 'note', parent: it.path, value: '' }) })
      items.push({ label: t('새 폴더'), run: () => setDialog({ kind: 'dir', parent: it.path, value: '' }) })
      // 원격에만 있는(☁) 문서를 이 폴더 아래 전부 받는다 — 열 때마다 받지 않고 미리 (오프라인 · 폰)
      if (remote && onFetchAll) {
        items.push({ label: t('⬇ 원격 문서 모두 받기 (이 폴더 아래)'), run: async () => {
          const n = await onFetchAll(it.isRoot ? null : it.path)
          say(n ? t('원격 문서 {n}개를 받는 중…', { n }) : t('받을 문서가 없습니다 — 모두 받아 두었습니다'), true)
        } })
      }
    }

    if (items.length) items.push({ sep: true })
    // 바깥으로 — 폰에는 탐색기도 새 창도 없다
    if (!IS_MOBILE) {
      items.push(it.is_dir
        ? { label: t('탐색기에서 열기'), run: () => openElsewhere(it) }
        : { label: t('단순 모드로 열기 (새 창)'), run: () => openElsewhere(it) })
    }
    items.push({ label: t('경로 복사'), run: () => copyPath(it) })

    if (!it.isRoot) {
      items.push({ sep: true })
      items.push({ label: t('이름 바꾸기 (F2)'), run: () => startRename(it) })
      items.push({ label: t('삭제 (휴지통으로)'), danger: true, run: () => remove(it) })
    }
    return items
  }, [remove, startRename, openElsewhere, copyPath, onOpen, onFetchAll, remote, say])

  const dialogTitle = dialog && (
    dialog.kind === 'note' ? t('새 노트')
      : dialog.kind === 'dir' ? t('새 폴더')
        : t('이름 바꾸기')
  )

  const checkDialogName = useCallback((raw) => (
    checkName(raw, { asNote: dialog?.kind === 'note' || (dialog?.kind === 'rename' && !dialog.target.is_dir) })
  ), [dialog])

  const runDialog = useCallback(async (name) => {
    const d = dialog
    setDialog(null)
    if (!d) return
    try {
      if (d.kind === 'note') {
        const path = join(d.parent, name)
        await createNote(path)
        refresh(d.parent)
        onOpen?.(path)          // 만들었으면 바로 열어 준다
      } else if (d.kind === 'dir') {
        await createDir(join(d.parent, name))
        refresh(d.parent)
      } else {
        const to = join(dirOf(d.target.path), name)
        if (to === d.target.path) return
        await renamePath(d.target.path, to)
        refresh(dirOf(d.target.path))
        onPathChanged?.(d.target.path, to, 'rename')
      }
    } catch (e) { fail(e) }
  }, [dialog, refresh, onOpen, onPathChanged, fail])

  return {
    versions, menu, dialog, dialogTitle, notice,
    openMenu, closeMenu, menuItems, startRename, move,
    runDialog, cancelDialog: () => setDialog(null), checkDialogName,
  }
}

import { useSyncExternalStore } from 'react'
import { EN } from './i18n-en.js'

/*
 * 화면 글자의 언어 — 한국어 · English.
 *
 * **한국어 문장 그대로가 열쇠다.** `t('저장소에서 찾기')` 처럼 쓴다. 코드를 읽을 때 화면에 뭐가
 * 나오는지 바로 보이고, 영어 사전에 빠진 것이 있어도 한국어로 나올 뿐 깨지지 않는다.
 * 값이 들어가는 문장은 `{이름}` 자리표시: `t('{n}곳 · 파일 {m}개', { n, m })`.
 *
 * 언어는 설정(lang)에서 고른다. 비워 두면 OS(브라우저) 언어 — 한국어가 아니면 영어.
 */

const DICTS = { en: { ...EN } }

/** 앱이 자기 사전을 더한다 (편집기 사전은 여기 있고, 앱 화면 사전은 앱에 있다) */
export function addWords(l, words) {
  DICTS[l] = { ...(DICTS[l] ?? {}), ...words }
}
export const LANGS = [['', 'Auto / 자동'], ['ko', '한국어'], ['en', 'English']]

const detect = () => {
  try { return /^ko/i.test(navigator.language || '') ? 'ko' : 'en' } catch { return 'ko' }
}

let lang = detect()
const listeners = new Set()

/** '' 이면 OS 언어를 따른다 */
export function setLang(l) {
  const next = l === 'ko' || l === 'en' ? l : detect()
  if (next === lang) return
  lang = next
  try { document.documentElement.lang = lang } catch { /* 화면 없음(시험) */ }
  for (const f of listeners) f()
}
export const getLang = () => lang

export function t(ko, vars) {
  let s = (lang !== 'ko' && DICTS[lang]?.[ko]) || ko
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
  return s
}

/** 언어가 바뀌면 다시 그린다 — t() 를 쓰는 컴포넌트에서 부른다 (memo 된 것도 따라오게) */
export function useLang() {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => lang, () => lang)
}

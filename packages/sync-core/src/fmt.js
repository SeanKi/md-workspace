/*
 * 화면에 나갈 문구의 번역기 자리. sync-core 는 앱의 i18n(@md/editor-tiptap)에 기대지 않는다 —
 * 앱이 `t` 를 넘겨 주면 그것으로, 아니면 이 기본값으로 한국어 그대로 낸다.
 * 열쇠는 한국어 문장 그대로, 값은 `{이름}` 자리표시 (앱 쪽 t 와 같은 약속).
 */
export function ko(s, vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s
}

/*
 * 영어 사전 — 열쇠는 화면에 나오는 한국어 문장 그대로 (i18n.js).
 * {이름} 자리표시는 양쪽이 같아야 한다.
 */
export const EN = {
  // 툴바 (Toolbar.jsx)
  '되돌리기 (Ctrl+Z)': 'Undo (Ctrl+Z)',
  '다시 하기 (Ctrl+Y)': 'Redo (Ctrl+Y)',
  '굵게 (Ctrl+B)': 'Bold (Ctrl+B)',
  '기울임 (Ctrl+I)': 'Italic (Ctrl+I)',
  '밑줄 (Ctrl+U)': 'Underline (Ctrl+U)',
  '취소선': 'Strikethrough',
  '인라인 코드': 'Inline code',
  '문단 종류': 'Paragraph style',
  '본문': 'Normal text',
  '제목 1': 'Heading 1',
  '제목 2': 'Heading 2',
  '제목 3': 'Heading 3',
  '제목 4': 'Heading 4',
  '글머리 목록': 'Bulleted list',
  '번호 목록': 'Numbered list',
  '할 일 목록': 'Checklist',
  '인용': 'Quote',
  '링크 (Ctrl+K)': 'Link (Ctrl+K)',
  '표 넣기': 'Insert table',
  '이미지 넣기': 'Insert image',
  '코드블록': 'Code block',
  'Mermaid 다이어그램': 'Mermaid diagram',
  '구분선': 'Horizontal rule',

  // 글자색 · 배경색 (ColorButton.jsx)
  '글자색': 'Text color',
  '배경색': 'Highlight color',
  '색 고르기': 'Choose color',
  '색 지우기': 'Clear color',
  '빨강': 'Red',
  '주황': 'Orange',
  '노랑': 'Yellow',
  '초록': 'Green',
  '파랑': 'Blue',
  '보라': 'Purple',
  '회색': 'Gray',

  // 표 (TableTools.jsx)
  '위에 행': 'Insert row above',
  '아래에 행': 'Insert row below',
  '왼쪽에 열': 'Insert column left',
  '오른쪽에 열': 'Insert column right',
  '행 지우기': 'Delete row',
  '열 지우기': 'Delete column',
  '표 지우기': 'Delete table',
  '−행': '−Row',
  '−열': '−Col',
  '✕표': '✕Table',

  // 코드블록 (CodeBlockView.jsx)
  '다이어그램 소스를 입력하세요': 'Enter diagram source',
  '(언어 없음)': '(plain text)',
  '소스 숨기기': 'Hide source',
  '소스 편집': 'Edit source',

  // 비교 (DiffView.jsx · diffRows.js)
  '내가 고친 것': 'My changes',
  '파일 원본': 'File on disk',
  '달라진 것이 없습니다.': 'No differences.',
  '글자는 같고 줄바꿈·공백만 다릅니다.': 'Only line endings or whitespace differ.',
  '{label} −{n}줄': '{label} −{n} lines',
  '{label} +{n}줄': '{label} +{n} lines',
  '⋯ 이 아래로 {n}줄 더': '⋯ {n} more lines below',
  '⋯ 같은 {n}줄 생략': '⋯ {n} unchanged lines hidden',

  // 찾기 (FindBar.jsx)
  '문서에서 찾기': 'Find in document',
  '없음': 'No results',
  '이전 (Shift+Enter)': 'Previous (Shift+Enter)',
  '다음 (Enter)': 'Next (Enter)',
  '닫기 (Esc)': 'Close (Esc)',

  // 링크 (LinkBubble.jsx · links.js · wikilinks.js)
  '내부 링크': 'Internal link',
  '열기': 'Open',
  '이 문서': 'This document',
  '주소 또는 다른글.md · #제목': 'URL or other-note.md · #heading',
  '확인': 'OK',
  '취소': 'Cancel',
  '따라가기': 'Follow link',
  '(빈 주소)': '(empty link)',
  '편집': 'Edit',
  '해제': 'Remove',
  '{href} — Ctrl+클릭으로 열기': '{href} — Ctrl+click to open',

  // 화면 모드 (SplitEditor.jsx)
  '본문에서 찾기 (Ctrl+F)': 'Find in document (Ctrl+F)',
  '위지윅': 'WYSIWYG',
  '원본': 'Source',
  '비교': 'Diff',
  '창 나누기': 'Split view',
  '지금 편집': 'Current edit',
  '열었을 때': 'As opened',

  // 이미지 (images.js)
  '먼저 문서를 저장한 뒤 이미지를 넣어 주세요.': 'Save the document first, then insert the image.',
  '이미지를 넣지 못했습니다.\n{msg}': 'Could not insert the image.\n{msg}',
}

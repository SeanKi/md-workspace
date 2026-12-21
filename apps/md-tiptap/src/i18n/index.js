import { addWords } from '@md/editor-tiptap'
import app from './en-app.js'
import sync from './en-sync.js'

// 앱 화면의 영어 사전을 더한다 (편집기 쪽 사전은 @md/editor-tiptap 안에 있다)
addWords('en', { ...app, ...sync })

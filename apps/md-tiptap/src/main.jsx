import React from 'react'
import { createRoot } from 'react-dom/client'
import './i18n/index.js'   // 영어 사전 — App 보다 먼저
import App from './App.jsx'
import '@md/editor-core/editor.css'
import '@md/editor-tiptap/tiptap.css'
import './app.css'
import './zoom.js'   // Ctrl+휠 확대·축소 (75% ~ 200%)

createRoot(document.getElementById('root')).render(<App />)

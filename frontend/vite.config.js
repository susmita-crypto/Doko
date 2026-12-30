import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The website sends /api requests to Django, so the browser sees one address and CORS is not needed.
export default defineConfig({ plugins: [react()], server: { proxy: { '/api': 'http://127.0.0.1:8000' } } })

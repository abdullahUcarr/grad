import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // ÇÖZÜM BURASI: SockJS'in aradığı global değişkenini window'a eşitliyoruz
  define: {
    global: 'window',
  },
})
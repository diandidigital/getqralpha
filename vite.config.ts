import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // bwip-js est un moteur complet, chargé à la demande avec l'atelier codes-barres.
    chunkSizeWarningLimit: 1000,
  },
})

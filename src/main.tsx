// Titik masuk aplikasi: memasang React ke #root dengan router dan penyedia state.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import UpdateToast from './components/UpdateToast'
import { startSW } from './lib/swUpdate'
// Menahan peristiwa pasang aplikasi dan membaca galat tautan konfirmasi sejak awal (lihat lib/onboarding.ts).
import './lib/onboarding'
// Font di-host sendiri (bukan Google Fonts): tidak memblokir tampilan pertama, ikut tersimpan untuk offline, dan aman untuk CSP.
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-700.css'
import { AppProvider } from './state'
import './index.css'
import { applyReduce, applyTextSize, applyTheme, reduceOn, textSize, theme, watchSystemTheme } from './lib/prefs'

// Terapkan pilihan "kurangi animasi", ukuran teks, dan tema sebelum halaman tampil.
applyReduce(reduceOn())
applyTextSize(textSize())
applyTheme(theme())
watchSystemTheme()

// Daftarkan service worker (PWA): aset disimpan di perangkat; versi baru diumumkan lewat UpdateToast.
startSW()

// Urutan pembungkus: StrictMode > BrowserRouter (rute) > AppProvider (user dan progres) > ErrorBoundary > App.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <ErrorBoundary>
          <App />
          <UpdateToast />
        </ErrorBoundary>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>
)

import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './locales/fr.json'
import en from './locales/en.json'
import '@fontsource-variable/space-grotesk/index.css'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import 'lenis/dist/lenis.css'
import './style.css'
import './content.css'
import App from './App'
let lang = location.pathname.split('/')[1]
if (!['fr', 'en'].includes(lang)) {
  lang = 'fr'
  try {
    if (localStorage.getItem('locale') === 'en') lang = 'en'
  } catch {
    /* private browsing */
  }
  if (location.pathname === '/')
    history.replaceState(null, '', '/' + lang + location.search + location.hash)
}
i18n
  .use(initReactI18next)
  .init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    lng: lang,
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
  })
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)

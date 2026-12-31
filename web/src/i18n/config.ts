/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
// Modified by WendingAI (2026-11): every interface language — including
// English and Simplified Chinese — is fetched as its own chunk. The first
// perf pass left en+zhCN in the entry (~1.1 MB raw of translation tables).
// main.tsx already waits on i18nReady before the first render, so only the
// detected language is downloaded, and the entry chunk no longer embeds
// console/admin copy the landing page does not need yet.
import i18n, { type BackendModule, type ResourceKey } from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import { convertDetectedLanguage } from './languages'

// Kept as an empty table so existing imports and tests can tell that no
// locale JSON is eager-bundled into the entry.
export const resources = {} as const

type LocaleModule = { default: Record<string, ResourceKey> }

export const lazyLocaleLoaders: Record<string, () => Promise<LocaleModule>> = {
  en: () => import('./locales/en.json'),
  zhCN: () => import('./locales/zh.json'),
  fr: () => import('./locales/fr.json'),
  ru: () => import('./locales/ru.json'),
  ja: () => import('./locales/ja.json'),
  vi: () => import('./locales/vi.json'),
  zhTW: () => import('./locales/zh-TW.json'),
}

export const lazyLocaleBackend: BackendModule = {
  type: 'backend',
  init() {},
  read(language, namespace, callback) {
    const load = lazyLocaleLoaders[language]
    if (!load) {
      // Unknown codes have nothing to fetch; supported languages all have loaders.
      callback(null, {})
      return
    }
    void (async () => {
      let data: ResourceKey
      try {
        data = (await load()).default[namespace] ?? {}
      } catch (error) {
        callback(error as Error, null)
        return
      }
      callback(null, data)
    })()
  },
}

// Resolves once the detected language (bundled or lazily fetched) is ready;
// main.tsx waits for it before the first render so no raw keys flash.
export const i18nReady = i18n
  .use(lazyLocaleBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    // Use a fresh object. i18next mutates `resources` as bundles load, so
    // the exported empty table must not be the same reference.
    resources: {},
    partialBundledLanguages: true,
    fallbackLng: 'en',
    supportedLngs: ['en', 'zhCN', 'fr', 'ru', 'ja', 'vi', 'zhTW'],
    load: 'currentOnly',
    nsSeparator: false, // Allow literal colons in keys (e.g., URLs, labels)
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    react: {
      // Lazily loaded languages resolve after the first render; re-render
      // instead of suspending (the app has no Suspense boundary at the root).
      useSuspense: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      // Browsers report `zh-CN`/`zh-TW`/`zh`; map them onto our `zhCN`/`zhTW`
      // codes (non-Chinese codes pass through for normal supportedLngs matching).
      convertDetectedLanguage,
    },
  })

const htmlLangByLanguage: Record<string, string> = {
  en: 'en',
  zhCN: 'zh-CN',
  zhTW: 'zh-TW',
  fr: 'fr',
  ru: 'ru',
  ja: 'ja',
  vi: 'vi',
}

function syncHtmlLang(language: string) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = htmlLangByLanguage[language] ?? 'en'
}

i18n.on('languageChanged', syncHtmlLang)
void i18nReady.then(() => syncHtmlLang(i18n.language))

export default i18n

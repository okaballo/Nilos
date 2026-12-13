import { useLocation } from 'react-router'
import { text } from '../content/text.js'

// Building a formatter is slow, so keep one per language
const lists = {}

// The address decides the language: /ar and everything under it is Arabic.
export function useLang() {
  const { pathname } = useLocation()
  const lang = /^\/ar(\/|$)/.test(pathname) ? 'ar' : 'en'
  const bare = lang === 'ar' ? pathname.slice(3) || '/' : pathname
  const to = (path) => (lang === 'ar' ? `/ar${path}` : path)
  const otherPath = lang === 'ar' ? bare : `/ar${bare}`
  const names = (people) => (lists[lang] ??= new Intl.ListFormat(lang)).format(people.map((p) => p[lang]))
  return { lang, t: text[lang], to, otherPath, names }
}

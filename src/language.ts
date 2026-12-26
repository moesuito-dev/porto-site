export type Lang = 'pt' | 'en'

// Every Brazilian zone of the IANA list, with the old names some systems still report.
const BRAZIL =
  /^(Brazil\/.+|America\/(Araguaina|Bahia|Belem|Boa_Vista|Campo_Grande|Cuiaba|Eirunepe|Fortaleza|Maceio|Manaus|Noronha|Porto_Acre|Porto_Velho|Recife|Rio_Branco|Santarem|Sao_Paulo))$/

/**
 * Whether the visitor is in Brazil. GitHub Pages cannot say where a visitor is and their address is sent to
 * nobody, so the browser's time zone answers. A host that knows the country replaces only this function.
 */
export function inBrazil(zone = Intl.DateTimeFormat().resolvedOptions().timeZone): boolean {
  return BRAZIL.test(zone ?? '')
}

// Not the old site's key: that one was written on every visit, chosen or not.
const KEY = 'porto-language'
const asLang = (value: string | null): Lang | null => (value === 'pt' || value === 'en' ? value : null)

/** The visitor's own choice wins, then a link that asks for a language (?lang=pt), then the country. */
export function firstLanguage(): Lang {
  let chosen: Lang | null = null
  try {
    chosen = asLang(window.localStorage.getItem(KEY))
  } catch {
    /* storage can be blocked */
  }
  return chosen ?? asLang(new URLSearchParams(window.location.search).get('lang')) ?? (inBrazil() ? 'pt' : 'en')
}

export function rememberLanguage(lang: Lang) {
  try {
    window.localStorage.setItem(KEY, lang)
  } catch {
    /* the choice then lasts until the page is closed */
  }
}

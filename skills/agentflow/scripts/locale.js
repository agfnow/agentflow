'use strict'
const resolve_locale = locale => locale || Intl.DateTimeFormat().resolvedOptions().locale
const supported_locale = locale => /^(?:en(?:[-_]|$)|zh(?:$|[-_](?:tw|hant)(?:[-_]|$)))/i.test(resolve_locale(locale))
const language = locale => /^zh(?:$|[-_](?:tw|hant)(?:[-_]|$))/i.test(resolve_locale(locale)) ? 'zh' : 'en'
module.exports = { resolve_locale, supported_locale, language }

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

let configError = ''
if (!supabaseUrl || !supabaseAnonKey) {
  configError = 'متغيرا VITE_SUPABASE_URL وVITE_SUPABASE_ANON_KEY غير مكتملين.'
} else {
  try {
    const parsedUrl = new URL(supabaseUrl)
    if (!['https:', 'http:'].includes(parsedUrl.protocol)) configError = 'رابط Supabase يجب أن يبدأ بـ https://.'
    if (supabaseAnonKey.startsWith('sb_secret_')) {
      configError = 'المفتاح sb_secret_ غير آمن للاستخدام في المتصفح؛ استخدم sb_publishable_.'
    }
  } catch {
    configError = 'صيغة VITE_SUPABASE_URL غير صالحة.'
  }
}

export const supabaseConfigError = configError
export const isSupabaseConfigured = !configError
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

function describeConnectionError(error) {
  const message = String(error?.message || error || '')
  if (/failed to fetch|network|dns|nxdomain|enotfound|timed? ?out/i.test(message)) {
    return 'تعذّر الوصول إلى الخادم؛ تحقق من الشبكة وDNS ورابط المشروع.'
  }
  if (/PGRST205|schema cache|relation .* does not exist|could not find the table/i.test(message)) {
    return 'جداول Supabase غير مهيأة؛ نفّذ supabase/schema.sql في SQL Editor.'
  }
  if (/invalid api key|jwt|unauthorized|forbidden/i.test(message)) {
    return 'رفض Supabase الطلب؛ تحقق من المفتاح وسياسات الوصول.'
  }
  return `فشل فحص Supabase: ${message.slice(0, 140) || 'خطأ غير معروف'}.`
}

export async function checkSupabaseConnection(timeoutMs = 8000) {
  if (!supabase) return { ok: false, reason: supabaseConfigError }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const { error } = await supabase
      .from('store_settings')
      .select('id')
      .limit(1)
      .abortSignal(controller.signal)
    if (error) return { ok: false, reason: describeConnectionError(error) }
    return { ok: true, reason: 'الاتصال بقاعدة Supabase يعمل.' }
  } catch (error) {
    return { ok: false, reason: describeConnectionError(error) }
  } finally {
    window.clearTimeout(timeout)
  }
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownUp, ArrowLeft, ArrowUpRight, BadgeCheck, Boxes, CarFront, Check, ChevronDown, CircleAlert,
  Clock3, Copy, DoorOpen, Filter, Gauge, ImagePlus, LogIn, Package, Pencil, Phone, Plus, Search,
  Settings2, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Trash2, TrendingDown, Truck, X, Wrench,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const DEFAULT_SETTINGS = { base_currency: 'SAR', sar_to_yer_rate: 140, whatsapp_number: '967718008966' }
const CATEGORIES = ['الكل', 'وصل حديثاً', 'ميكانيك', 'كهرباء', 'بودي', 'زيوت وفلاتر', 'عفشة وتعليق']
const MAKES = ['الكل', 'لكزس', 'تويوتا', 'نيسان', 'إيسوزو', 'ميتسوبيشي', 'هيونداي', 'كيا', 'أخرى']
const LOCAL_STORAGE_KEY = 'abu-najm-auto-parts-preview'
const DEFAULT_PARTS = [
  { id: 'demo-1', name: 'فلتر زيت أصلي', part_number: '90915-YZZD3', category: 'زيوت وفلاتر', manufacturer: 'تويوتا', car_model: 'كورولا / كامري', condition: 'جديد أصلي', price: 42, cost_price: 28, stock_qty: 18, min_stock_alert: 5, is_new_arrival: true },
  { id: 'demo-2', name: 'فحمات فرامل أمامية', part_number: '04465-33471', category: 'عفشة وتعليق', manufacturer: 'لكزس', car_model: 'ES 350 — 2016-2021', condition: 'جديد أصلي', price: 185, cost_price: 120, stock_qty: 7, min_stock_alert: 3, is_new_arrival: true },
  { id: 'demo-3', name: 'دينمو كهرباء', part_number: '27060-0T240', category: 'كهرباء', manufacturer: 'تويوتا', car_model: 'يارس — 2014-2019', condition: 'تجاري', price: 420, cost_price: 300, stock_qty: 2, min_stock_alert: 3, is_new_arrival: false },
  { id: 'demo-4', name: 'مساعد أمامي يمين', part_number: '54302-4BA0A', category: 'عفشة وتعليق', manufacturer: 'نيسان', car_model: 'إكس تريل — 2017-2022', condition: 'جديد أصلي', price: 325, cost_price: 240, stock_qty: 0, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-5', name: 'صدام أمامي', part_number: '52119-0KZ30', category: 'بودي', manufacturer: 'تويوتا', car_model: 'هايلوكس — 2020-2023', condition: 'تجاري', price: 290, cost_price: 190, stock_qty: 4, min_stock_alert: 2, is_new_arrival: true },
  { id: 'demo-6', name: 'طرمبة ماء', part_number: '16100-39456', category: 'ميكانيك', manufacturer: 'هيونداي', car_model: 'سوناتا — 2015-2019', condition: 'تشليح', price: 160, cost_price: 85, stock_qty: 9, min_stock_alert: 3, is_new_arrival: false },
  { id: 'demo-7', name: 'كويل إشعال إيريديوم', part_number: '22448-1KT0A', category: 'كهرباء', manufacturer: 'نيسان', car_model: 'سنترا — 2017-2021', condition: 'جديد أصلي', price: 95, cost_price: 62, stock_qty: 12, min_stock_alert: 3, is_new_arrival: true },
  { id: 'demo-8', name: 'طرمبة وقود', part_number: '8-98145474-0', category: 'ميكانيك', manufacturer: 'إيسوزو', car_model: 'دي ماكس — 2016-2020', condition: 'تجاري', price: 380, cost_price: 250, stock_qty: 8, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-9', name: 'شمعة أمامية يسار', part_number: '8301C817', category: 'بودي', manufacturer: 'ميتسوبيشي', car_model: 'باجيرو — 2015-2019', condition: 'تجاري', price: 260, cost_price: 175, stock_qty: 1, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-10', name: 'فلتر هواء المحرك', part_number: '1500A098', category: 'زيوت وفلاتر', manufacturer: 'ميتسوبيشي', car_model: 'أوتلاندر — 2018-2022', condition: 'جديد أصلي', price: 68, cost_price: 44, stock_qty: 15, min_stock_alert: 4, is_new_arrival: false },
  { id: 'demo-11', name: 'مقص أمامي سفلي', part_number: '54500-C1100', category: 'عفشة وتعليق', manufacturer: 'هيونداي', car_model: 'توسان — 2021-2024', condition: 'جديد أصلي', price: 235, cost_price: 158, stock_qty: 6, min_stock_alert: 2, is_new_arrival: true },
  { id: 'demo-12', name: 'مراية جانبية كهربائية', part_number: '8-98221-842-0', category: 'بودي', manufacturer: 'إيسوزو', car_model: 'MU-X — 2017-2021', condition: 'تشليح', price: 145, cost_price: 80, stock_qty: 3, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-13', name: 'حساس أكسجين علوي', part_number: '89467-33080', category: 'كهرباء', manufacturer: 'لكزس', car_model: 'RX 350 — 2016-2020', condition: 'جديد أصلي', price: 210, cost_price: 138, stock_qty: 9, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-14', name: 'سير توقيت المحرك', part_number: '13028-6N200', category: 'ميكانيك', manufacturer: 'نيسان', car_model: 'باترول — 2012-2018', condition: 'تجاري', price: 175, cost_price: 112, stock_qty: 7, min_stock_alert: 2, is_new_arrival: false },
  { id: 'demo-15', name: 'فلتر مكيف المقصورة', part_number: '97133-D1000', category: 'زيوت وفلاتر', manufacturer: 'هيونداي', car_model: 'إلنترا — 2019-2023', condition: 'جديد أصلي', price: 38, cost_price: 22, stock_qty: 20, min_stock_alert: 5, is_new_arrival: false },
]

const ILLUSTRATIONS = {
  ميكانيك: '<path d="M250 85h140v54h-22v90h-96v-90h-22z" fill="#D4AF37"/><path d="M270 151h100M282 169h76M320 229v65" stroke="#1A2342" stroke-width="12" stroke-linecap="round"/><circle cx="320" cy="300" r="20" fill="#1A2342"/>',
  كهرباء: '<rect x="250" y="95" width="140" height="170" rx="18" fill="#1A2342"/><rect x="292" y="75" width="56" height="22" rx="5" fill="#D4AF37"/><path d="m326 122-37 66h31l-9 49 40-72h-32z" fill="#D4AF37"/>',
  بودي: '<path d="m190 225 28-66q8-18 29-20l36-5 38-41q11-12 30-12h63q17 0 28 15l34 45 34 12q14 5 18 20l10 52v31H190z" fill="#1A2342"/><path d="m285 145 33-37q4-5 13-5h61q8 0 13 7l27 35z" fill="#D4AF37"/><circle cx="266" cy="254" r="28" fill="#D4AF37"/><circle cx="442" cy="254" r="28" fill="#D4AF37"/>',
  'زيوت وفلاتر': '<path d="M280 89h78v28h26v27h-17v119q0 18-18 18h-80q-18 0-18-18V145h-17v-28h27V89z" fill="#D4AF37"/><path d="M269 174h99v82q0 12-13 12h-73q-13 0-13-12z" fill="#1A2342"/><path d="M294 215h49" stroke="#F8F6EF" stroke-width="9" stroke-linecap="round"/>',
  'عفشة وتعليق': '<rect x="291" y="83" width="58" height="202" rx="18" fill="#1A2342"/><rect x="305" y="68" width="30" height="45" rx="8" fill="#D4AF37"/><path d="M320 116c-65 0-65 28 0 28s65 28 0 28-65 28 0 28 65 28 0 28-65 28 0 28 65 28 0 28-65 28 0 28" fill="none" stroke="#D4AF37" stroke-width="12"/><circle cx="320" cy="290" r="18" fill="#1A2342"/>',
}

function escapeXml(value) {
  return String(value || '').replace(/[<>&'"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character])
}

function makePartIllustration(part) {
  const drawing = ILLUSTRATIONS[part.category] || ILLUSTRATIONS.ميكانيك
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#F2F1EB"/><circle cx="320" cy="175" r="130" fill="#fff" opacity=".8"/><g>${drawing}</g><path d="M60 310h520" stroke="#D4AF37" stroke-width="2" opacity=".5"/><text x="320" y="331" text-anchor="middle" fill="#1A2342" font-family="Arial,sans-serif" font-size="21" font-weight="700">${escapeXml(part.name)}</text><text x="320" y="352" text-anchor="middle" fill="#8A8061" font-family="Arial,sans-serif" font-size="12">${escapeXml(part.manufacturer)} · ${escapeXml(part.part_number)}</text></svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

const SAMPLE_PARTS = DEFAULT_PARTS.map((part) => ({ ...part, image_url: makePartIllustration(part) }))

const SAMPLE_MOVEMENTS = [
  { id: 'sample-mov-1', part_id: 'demo-1', movement_type: 'sale', quantity_delta: -1, note: 'بيع عبر المحل', created_at: '2026-12-05T12:15:00.000Z', parts: { name: 'فلتر زيت أصلي', part_number: '90915-YZZD3' } },
  { id: 'sample-mov-2', part_id: 'demo-2', movement_type: 'supply', quantity_delta: 4, note: 'توريد دفعة جديدة', created_at: '2026-12-05T10:40:00.000Z', parts: { name: 'فحمات فرامل أمامية', part_number: '04465-33471' } },
  { id: 'sample-mov-3', part_id: 'demo-3', movement_type: 'sale', quantity_delta: -1, note: 'بيع قطعة واحدة', created_at: '2026-12-04T15:20:00.000Z', parts: { name: 'دينمو كهرباء', part_number: '27060-0T240' } },
  { id: 'sample-mov-4', part_id: 'demo-5', movement_type: 'supply', quantity_delta: 6, note: 'استلام توريد', created_at: '2026-12-04T09:10:00.000Z', parts: { name: 'صدام أمامي', part_number: '52119-0KZ30' } },
  { id: 'sample-mov-5', part_id: 'demo-8', movement_type: 'sale', quantity_delta: -2, note: 'بيع قطعتين', created_at: '2026-12-03T13:35:00.000Z', parts: { name: 'طرمبة وقود', part_number: '8-98145474-0' } },
  { id: 'sample-mov-6', part_id: 'demo-11', movement_type: 'supply', quantity_delta: 3, note: 'توريد مخزون', created_at: '2026-12-02T11:00:00.000Z', parts: { name: 'مقص أمامي سفلي', part_number: '54500-C1100' } },
]

function readLocalSnapshot() {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!stored) return { parts: SAMPLE_PARTS, settings: DEFAULT_SETTINGS, movements: SAMPLE_MOVEMENTS, hasSavedData: false }
    const parsed = JSON.parse(stored)
    let parts = Array.isArray(parsed.parts) ? parsed.parts : SAMPLE_PARTS
    const samplePartsById = new Map(SAMPLE_PARTS.map((part) => [part.id, part]))
    const hasSampleParts = parts.some((part) => samplePartsById.has(part.id))
    if (hasSampleParts) {
      const currentIds = new Set(parts.map((part) => part.id))
      parts = [
        ...parts.map((part) => {
          const sample = samplePartsById.get(part.id)
          return sample && !part.image_url ? { ...part, image_url: sample.image_url } : part
        }),
        ...SAMPLE_PARTS.filter((part) => !currentIds.has(part.id)),
      ]
    }
    const movements = Array.isArray(parsed.movements) ? parsed.movements : []
    return {
      parts,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      movements: movements.length ? movements : (hasSampleParts ? SAMPLE_MOVEMENTS : []),
      hasSavedData: true,
    }
  } catch (error) {
    return { parts: SAMPLE_PARTS, settings: DEFAULT_SETTINGS, movements: [], hasSavedData: false, error }
  }
}

function isNetworkFailure(error) {
  const message = [error?.message, error?.name, error?.cause?.message].filter(Boolean).join(' ').toLowerCase()
  return error instanceof TypeError || /failed to fetch|fetch failed|networkerror|network request failed|load failed|dns|nxdomain|enotfound|name not resolved|could not resolve|connection refused|econn|timed? ?out/.test(message)
}

const formatPrice = (value, currency) => `${new Intl.NumberFormat('ar', { maximumFractionDigits: 0 }).format(Math.round(Number(value) || 0))} ${currency === 'SAR' ? 'ر.س' : 'ر.ي'}`
const toDigits = (value) => String(value || '').replace(/\D/g, '')
const getWhatsApp = (number) => `https://wa.me/${toDigits(number).startsWith('967') ? toDigits(number) : `967${toDigits(number).replace(/^0/, '')}`}`

function Logo({ small = false }) {
  return <img className={small ? 'logo-mark logo-mark-small' : 'logo-mark'} src="/logo.svg" alt="شعار أبو نجم الأمين" />
}

function App() {
  const [localSnapshot] = useState(readLocalSnapshot)
  const [parts, setParts] = useState(() => isSupabaseConfigured ? [] : localSnapshot.parts)
  const [settings, setSettings] = useState(() => isSupabaseConfigured ? DEFAULT_SETTINGS : localSnapshot.settings)
  const [movements, setMovements] = useState(() => localSnapshot.movements)
  const [localMode, setLocalMode] = useState(!isSupabaseConfigured)
  const [displayCurrency, setDisplayCurrency] = useState(() => isSupabaseConfigured ? 'SAR' : localSnapshot.settings.base_currency || 'SAR')
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('الكل')
  const [make, setMake] = useState('الكل')
  const [availability, setAvailability] = useState('الكل')
  const [adminOpen, setAdminOpen] = useState(false)
  const [session, setSession] = useState(null)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [toast, setToast] = useState('')

  const notify = useCallback((message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }, [])

  const activateLocalMode = useCallback((restoreSavedData = false) => {
    if (restoreSavedData) {
      setParts(localSnapshot.parts)
      setSettings(localSnapshot.settings)
      setMovements(localSnapshot.movements)
      setDisplayCurrency(localSnapshot.settings.base_currency)
    }
    setLocalMode(true)
    notify('تعذّر الاتصال بـSupabase. تم تفعيل وضع المعاينة المحلي؛ التغييرات تحفظ في هذا المتصفح فقط.')
  }, [localSnapshot, notify])

  useEffect(() => {
    if (!localMode) return
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ parts, settings, movements }))
    } catch (error) {
      notify(`تعذر حفظ المعاينة محلياً: ${error.message}`)
    }
  }, [localMode, parts, settings, movements, notify])

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured || localMode) return
    setLoading(true)
    try {
      const [{ data: partData, error: partError }, { data: settingData, error: settingError }] = await Promise.all([
        supabase.from('parts').select('*').order('created_at', { ascending: false }),
        supabase.from('store_settings').select('*').limit(1).maybeSingle(),
      ])
      const networkError = [partError, settingError].find(isNetworkFailure)
      if (networkError) {
        activateLocalMode(true)
      } else {
        if (partError) notify(`تعذر تحميل الأصناف: ${partError.message}`)
        else if (partData) setParts(partData)
        if (settingError) notify(`تعذر تحميل الإعدادات: ${settingError.message}`)
        if (settingData) {
          setSettings(settingData)
          setDisplayCurrency(settingData.base_currency || 'SAR')
        }
      }
    } catch (error) {
      if (isNetworkFailure(error)) activateLocalMode(true)
      else notify(`تعذر تحميل بيانات المتجر: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }, [activateLocalMode, localMode, notify])

  useEffect(() => {
    loadData()
    if (!isSupabaseConfigured || localMode) return undefined
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (isNetworkFailure(error)) activateLocalMode()
        else notify(`تعذر التحقق من الجلسة: ${error.message}`)
      }
      setSession(data?.session || null)
    }).catch((error) => {
      if (isNetworkFailure(error)) activateLocalMode()
      else notify(`تعذر التحقق من الجلسة: ${error.message}`)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [activateLocalMode, loadData, localMode, notify])

  useEffect(() => {
    if (localSnapshot.error) notify(`تعذر قراءة الحفظ المحلي السابق: ${localSnapshot.error.message}`)
  }, [localSnapshot, notify])

  const convertPrice = useCallback((price) => {
    const rate = Number(settings.sar_to_yer_rate) || 1
    if (displayCurrency === settings.base_currency) return Number(price) || 0
    return settings.base_currency === 'SAR' ? (Number(price) || 0) * rate : (Number(price) || 0) / rate
  }, [displayCurrency, settings.base_currency, settings.sar_to_yer_rate])

  const filteredParts = useMemo(() => parts.filter((part) => {
    const searchable = `${part.name} ${part.part_number} ${part.car_model} ${part.manufacturer}`.toLowerCase()
    const matchesQuery = searchable.includes(query.trim().toLowerCase())
    const matchesCategory = category === 'الكل' || (category === 'وصل حديثاً' ? part.is_new_arrival : part.category === category)
    const matchesMake = make === 'الكل' || part.manufacturer === make
    const matchesAvailability = availability === 'الكل' || (availability === 'متوفر' ? Number(part.stock_qty) > 0 : Number(part.stock_qty) === 0)
    return matchesQuery && matchesCategory && matchesMake && matchesAvailability
  }), [parts, query, category, make, availability])

  const toggleCurrency = () => setDisplayCurrency((value) => value === 'SAR' ? 'YER' : 'SAR')
  const openAdmin = () => {
    setAdminOpen(true)
    setLoginError('')
  }
  const signIn = async (event) => {
    event?.preventDefault()
    setLoginError('')
    if (localMode) {
      setSession({ local: true, user: { email: 'preview@local' } })
      return
    }
    try {
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword })
      if (!error) return
      if (isNetworkFailure(error)) {
        activateLocalMode()
        setSession({ local: true, user: { email: 'preview@local' } })
      } else setLoginError(error.message)
    } catch (error) {
      if (isNetworkFailure(error)) {
        activateLocalMode()
        setSession({ local: true, user: { email: 'preview@local' } })
      } else setLoginError(error.message)
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="أبو نجم الأمين، الصفحة الرئيسية">
            <Logo />
            <span className="brand-copy"><strong>أبو نجم الأمين</strong><small>لقطع غيار السيارات</small></span>
          </a>
          <div className="header-contact">
            <a href="tel:+967718008966" className="phone-link"><Phone size={15} /><span dir="ltr">718 008 966</span></a>
            <a href="tel:+967780633339" className="phone-link"><Phone size={15} /><span dir="ltr">780 633 339</span></a>
          </div>
          <div className="header-actions">
            <button className="currency-toggle" onClick={toggleCurrency} title="تبديل العملة المعروضة">
              <span>{displayCurrency === 'SAR' ? 'ر.س' : 'ر.ي'}</span><ArrowDownUp size={15} /><span>{displayCurrency === 'SAR' ? 'ر.ي' : 'ر.س'}</span>
            </button>
            <button className="admin-entry" onClick={openAdmin}><LogIn size={16} /><span>دخول الإدارة</span></button>
          </div>
        </div>
      </header>
      {localMode && <div className="local-preview-banner"><CircleAlert size={18} /><span><strong>وضع المعاينة المحلي</strong> — التعديلات تحفظ في هذا المتصفح فقط، ولا تُرفع إلى Supabase تلقائياً.</span></div>}

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="eyebrow"><span className="eyebrow-dot" /> خبرة تثق بها.. وقطع تدوم</span>
            <h1>القطعة المناسبة،<br /><em>من المكان الأمين.</em></h1>
            <p>نوفر قطع غيار أصلية وتجارية لمختلف أنواع السيارات، بجودة مضمونة وخدمة تليق بك.</p>
            <a className="hero-cta" href="#catalog">تصفح القطع <ArrowLeft size={17} /></a>
          </div>
          <div className="hero-art">
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <div className="hero-emblem"><Logo small /><span>الأمين</span><small>قطع تثق بها</small></div>
            <div className="hero-stamp"><BadgeCheck size={17} /> جودة مضمونة</div>
          </div>
          <div className="hero-bottom-line"><span /> قطع مختارة بعناية <span /> خدمة سريعة وموثوقة <span /></div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="section-heading">
            <div><span className="section-kicker">كتالوج المحل</span><h2>ابحث عن <em>قطعتك</em></h2></div>
            <p>تصفح أحدث القطع المتوفرة لدينا<br />واطلبها مباشرة عبر واتساب.</p>
          </div>
          <div className="search-bar">
            <Search size={20} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم القطعة، رقمها، أو نوع السيارة..." aria-label="البحث في قطع الغيار" />
            {query && <button className="clear-search" onClick={() => setQuery('')} aria-label="مسح البحث"><X size={17} /></button>}
            <span className="search-shortcut">بحث فوري</span>
          </div>
          <div className="filter-toolbar">
            <div className="category-tabs" role="tablist" aria-label="تصنيفات القطع">
              {CATEGORIES.map((item) => <button key={item} role="tab" aria-selected={category === item} className={`category-tab ${category === item ? 'active' : ''} ${item === 'وصل حديثاً' ? 'new-tab' : ''}`} onClick={() => setCategory(item)}>{item === 'وصل حديثاً' && <Sparkles size={14} />}{item}</button>)}
            </div>
            <div className="select-filters">
              <label className="select-wrap"><CarFront size={15} /><select value={make} onChange={(event) => setMake(event.target.value)} aria-label="تصفية حسب الشركة">{MAKES.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
              <label className="select-wrap"><Filter size={14} /><select value={availability} onChange={(event) => setAvailability(event.target.value)} aria-label="تصفية حسب التوفر">{['الكل', 'متوفر', 'نفد'].map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
            </div>
          </div>
          <div className="results-caption"><span>{loading ? 'جارٍ تحميل القطع...' : `عرض ${filteredParts.length} ${filteredParts.length === 1 ? 'قطعة' : 'قطع'}`}</span><span className="results-rule" /><span className="caption-order"><SlidersHorizontal size={14} /> الأحدث أولاً</span></div>

          {loading && <div className="loading-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item} />)}</div>}
          {!loading && filteredParts.length > 0 && <div className="parts-grid">{filteredParts.map((part) => <PartCard key={part.id} part={part} displayCurrency={displayCurrency} price={convertPrice(part.price)} whatsapp={settings.whatsapp_number} notify={notify} />)}</div>}
          {!loading && filteredParts.length === 0 && <div className="empty-state"><Package size={32} /><strong>لا توجد قطع مطابقة</strong><span>جرّب تغيير البحث أو الفلاتر.</span><button onClick={() => { setQuery(''); setCategory('الكل'); setMake('الكل'); setAvailability('الكل') }}>إعادة ضبط الفلاتر</button></div>}
        </section>

        <section className="contact-banner">
          <div className="contact-banner-copy"><span>تحتاج مساعدة في اختيار القطعة؟</span><strong>فريقنا جاهز لخدمتك</strong></div>
          <div className="contact-banner-actions">
            <a href={`${getWhatsApp(settings.whatsapp_number)}?text=${encodeURIComponent('السلام عليكم، أحتاج مساعدة في اختيار قطعة غيار.')}`} target="_blank" rel="noreferrer" className="whatsapp-cta">تواصل عبر واتساب <ArrowUpRight size={16} /></a>
            <a href="tel:+967718008966" className="banner-phone"><Phone size={15} /><span dir="ltr">718 008 966</span></a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <a className="brand footer-brand" href="#"><Logo small /><span className="brand-copy"><strong>أبو نجم الأمين</strong><small>لقطع غيار السيارات</small></span></a>
          <p>قطع غيار تثق بها، وخدمة تستحقها.</p>
          <div className="footer-contacts"><a href="tel:+967718008966" dir="ltr">718 008 966</a><i /> <a href="tel:+967780633339" dir="ltr">780 633 339</a></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} أبو نجم الأمين. جميع الحقوق محفوظة.</span><span>صُنع بعناية لراحة سيارتك <span className="gold-heart">✦</span></span></div>
      </footer>

      {adminOpen && <AdminModal
        session={session} setSession={setSession} parts={parts} setParts={setParts} settings={settings} setSettings={setSettings}
        movements={movements} setMovements={setMovements} localMode={localMode} setLocalMode={setLocalMode}
        displayCurrency={displayCurrency} setDisplayCurrency={setDisplayCurrency} toggleCurrency={toggleCurrency} convertPrice={convertPrice} signIn={signIn}
        loginEmail={loginEmail} setLoginEmail={setLoginEmail} loginPassword={loginPassword} setLoginPassword={setLoginPassword}
        loginError={loginError} setLoginError={setLoginError} close={() => setAdminOpen(false)} notify={notify} refresh={loadData}
      />}
      {toast && <div className="toast-message"><Check size={16} />{toast}</div>}
    </div>
  )
}

function PartCard({ part, displayCurrency, price, whatsapp, notify }) {
  const inStock = Number(part.stock_qty) > 0
  const orderMessage = `السلام عليكم، أريد الاستفسار عن:\nالقطعة: ${part.name}\nرقم القطعة: ${part.part_number || 'غير محدد'}\nالسيارة: ${part.car_model || 'غير محددة'}`
  const copyPartNumber = async () => {
    if (!part.part_number) return
    try {
      await navigator.clipboard.writeText(part.part_number)
      notify('تم نسخ رقم القطعة')
    } catch (error) {
      notify('تعذر نسخ رقم القطعة في هذا المتصفح')
    }
  }
  return (
    <article className="part-card">
      <div className="part-image">
        {part.image_url ? <img src={part.image_url} alt={part.name} loading="lazy" /> : <div className="part-placeholder"><Wrench size={34} strokeWidth={1.2} /><span>قطع أصلية مختارة</span></div>}
        {part.is_new_arrival && <span className="arrival-badge"><Sparkles size={12} /> وصل حديثاً</span>}
        <span className={`stock-badge ${inStock ? 'available' : 'unavailable'}`}><i />{inStock ? `متوفر · ${part.stock_qty}` : 'نفد المخزون'}</span>
      </div>
      <div className="part-card-body">
        <div className="part-category-row"><span className="part-category">{part.category || 'قطع غيار'}</span><span className="part-condition">{part.condition || 'جديد أصلي'}</span></div>
        <h3>{part.name}</h3>
        <button className="part-number" onClick={copyPartNumber} title="نسخ رقم القطعة"><span>رقم القطعة</span><strong dir="ltr">{part.part_number || '—'}</strong><Copy size={13} /></button>
        <div className="part-car"><CarFront size={15} /><span>{part.manufacturer} <b>·</b> {part.car_model}</span></div>
        <div className="part-card-bottom">
          <div className="part-price"><strong>{formatPrice(price, displayCurrency)}</strong><small>سعر القطعة</small></div>
          <a className={`order-button ${!inStock ? 'order-out' : ''}`} href={`${getWhatsApp(whatsapp)}?text=${encodeURIComponent(orderMessage)}`} target="_blank" rel="noreferrer"><ShoppingBag size={15} />{inStock ? 'اطلب عبر واتساب' : 'استفسر عن التوفر'}</a>
        </div>
      </div>
    </article>
  )
}

function AdminModal(props) {
  const {
    session, setSession, parts, setParts, settings, setSettings, displayCurrency, setDisplayCurrency, toggleCurrency, convertPrice, signIn,
    movements, setMovements, localMode, setLocalMode,
    loginEmail, setLoginEmail, loginPassword, setLoginPassword, loginError, setLoginError, close, notify, refresh,
  } = props
  const [tab, setTab] = useState('inventory')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [movementLoading, setMovementLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState(emptyPart())
  const [supplyTarget, setSupplyTarget] = useState(null)
  const [supplyAmount, setSupplyAmount] = useState('1')
  const [settingsForm, setSettingsForm] = useState(settings)
  const [saveSettingsError, setSaveSettingsError] = useState('')

  const loadMovements = useCallback(async () => {
    if (localMode || !session || !isSupabaseConfigured) return
    setMovementLoading(true)
    try {
      const { data, error } = await supabase.from('stock_movements').select('*, parts(name, part_number)').order('created_at', { ascending: false }).limit(100)
      if (error && isNetworkFailure(error)) {
        setLocalMode(true)
        notify('انقطع الاتصال بـSupabase؛ سيُعرض سجل المعاينة المحفوظ محلياً.')
      } else if (error) notify(`تعذر تحميل سجل الحركات: ${error.message}`)
      else setMovements(data || [])
    } catch (error) {
      if (isNetworkFailure(error)) {
        setLocalMode(true)
        notify('انقطع الاتصال بـSupabase؛ سيُعرض سجل المعاينة المحفوظ محلياً.')
      } else notify(`تعذر تحميل سجل الحركات: ${error.message}`)
    } finally {
      setMovementLoading(false)
    }
  }, [localMode, session, setLocalMode, setMovements, notify])

  useEffect(() => {
    if (tab === 'movements') loadMovements()
  }, [tab, loadMovements])

  useEffect(() => {
    setSettingsForm(settings)
  }, [settings])

  const totalValue = parts.reduce((sum, part) => sum + Number(part.price || 0) * Number(part.stock_qty || 0), 0)
  const lowStock = parts.filter((part) => Number(part.stock_qty) > 0 && Number(part.stock_qty) <= Number(part.min_stock_alert || 0)).length
  const outOfStock = parts.filter((part) => Number(part.stock_qty) === 0).length
  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const savePartLocally = (payload, partId) => {
    const now = new Date().toISOString()
    if (partId) {
      setParts((current) => current.map((part) => part.id === partId ? { ...part, ...payload, updated_at: now } : part))
    } else {
      setParts((current) => [{ ...payload, id: crypto.randomUUID(), created_at: now, updated_at: now }, ...current])
    }
    notify(partId ? 'تم حفظ تعديلات القطعة محلياً' : 'تمت إضافة القطعة محلياً')
  }

  const beginEdit = (part = null) => {
    setEditing(part?.id || null)
    setForm(part ? { ...emptyPart(), ...part } : emptyPart())
    setTab('inventory')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const savePart = async (event) => {
    event.preventDefault()
    setSaving(true)
    const { id, created_at, updated_at, ...values } = form
    const payload = {
      ...values,
      price: Number(values.price),
      cost_price: Number(values.cost_price),
      stock_qty: Number(values.stock_qty),
      min_stock_alert: Number(values.min_stock_alert),
    }
    if (localMode) {
      savePartLocally(payload, editing)
    } else {
      try {
        const result = editing
          ? await supabase.from('parts').update(payload).eq('id', editing)
          : await supabase.from('parts').insert(payload)
        if (result.error) {
          if (!isNetworkFailure(result.error)) {
            setSaving(false)
            return notify(`تعذر حفظ القطعة: ${result.error.message}`)
          }
          setLocalMode(true)
          savePartLocally(payload, editing)
        } else {
          notify(editing ? 'تم تحديث بيانات القطعة' : 'تمت إضافة القطعة')
          await refresh()
        }
      } catch (error) {
        if (!isNetworkFailure(error)) {
          setSaving(false)
          return notify(`تعذر حفظ القطعة: ${error.message}`)
        }
        setLocalMode(true)
        savePartLocally(payload, editing)
      }
    }
    setSaving(false)
    setForm(emptyPart())
    setEditing(null)
  }

  const uploadImage = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return notify('يرجى اختيار ملف صورة.')
    if (file.size > 5 * 1024 * 1024) return notify('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.')
    if (localMode) {
      if (file.size > 512 * 1024) return notify('في وضع المعاينة المحلي، الحد الأقصى للصورة 512 كيلوبايت.')
      setUploading(true)
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(reader.error || new Error('تعذرت قراءة الصورة'))
          reader.readAsDataURL(file)
        })
        updateForm('image_url', dataUrl)
        notify('تم تحميل الصورة للمعاينة المحلية')
      } catch (error) {
        notify(`تعذر تحميل الصورة محلياً: ${error.message}`)
      } finally {
        setUploading(false)
      }
      return
    }
    setUploading(true)
    try {
      const fileName = `${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, '-')}`
      const { data, error } = await supabase.storage.from('parts-images').upload(fileName, file, { upsert: false })
      if (error) {
        if (!isNetworkFailure(error)) return notify(`تعذر رفع الصورة: ${error.message}`)
        setLocalMode(true)
        if (file.size > 512 * 1024) return notify('انقطع الاتصال؛ في وضع المعاينة المحلي الحد الأقصى للصورة 512 كيلوبايت.')
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(reader.error || new Error('تعذرت قراءة الصورة'))
          reader.readAsDataURL(file)
        })
        updateForm('image_url', dataUrl)
        return notify('انقطع الاتصال؛ تم تحميل الصورة للمعاينة المحلية فقط')
      }
      const { data: publicUrl } = supabase.storage.from('parts-images').getPublicUrl(data.path)
      updateForm('image_url', publicUrl.publicUrl)
      notify('تم رفع الصورة بنجاح')
    } catch (error) {
      if (isNetworkFailure(error)) {
        setLocalMode(true)
        if (file.size <= 512 * 1024) {
          try {
            const dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(reader.result)
              reader.onerror = () => reject(reader.error || new Error('تعذرت قراءة الصورة'))
              reader.readAsDataURL(file)
            })
            updateForm('image_url', dataUrl)
            notify('انقطع الاتصال؛ تم تحميل الصورة للمعاينة المحلية فقط')
          } catch (readError) {
            notify(`تعذر تحميل الصورة محلياً: ${readError.message}`)
          }
        } else notify('انقطع الاتصال؛ في وضع المعاينة المحلي الحد الأقصى للصورة 512 كيلوبايت.')
      } else notify(`تعذر رفع الصورة: ${error.message}`)
    } finally {
      setUploading(false)
    }
  }

  const saveLocalStockMovement = (part, delta) => {
    const nextQuantity = Number(part.stock_qty) + delta
    if (nextQuantity < 0) return notify('الكمية المتوفرة لا تكفي لتسجيل البيع.')
    const now = new Date().toISOString()
    const movementType = delta < 0 ? 'sale' : 'supply'
    setParts((current) => current.map((item) => item.id === part.id ? { ...item, stock_qty: nextQuantity, updated_at: now } : item))
    setMovements((current) => [{
      id: crypto.randomUUID(),
      part_id: part.id,
      movement_type: movementType,
      quantity_delta: delta,
      note: delta < 0 ? 'بيع قطعة واحدة' : 'توريد مخزون',
      created_at: now,
      parts: { name: part.name, part_number: part.part_number },
    }, ...current])
    notify(delta < 0 ? 'تم تسجيل البيع محلياً وخصم قطعة' : `تم تسجيل توريد ${delta} قطعة محلياً`)
  }

  const adjustStock = async (part, delta) => {
    if (localMode) return saveLocalStockMovement(part, delta)
    try {
      const { error } = await supabase.rpc('adjust_stock', {
        p_part_id: part.id,
        p_quantity_delta: delta,
        p_movement_type: delta < 0 ? 'sale' : 'supply',
        p_note: delta < 0 ? 'بيع قطعة واحدة' : 'توريد مخزون',
      })
      if (error) {
        if (!isNetworkFailure(error)) return notify(`تعذر تحديث المخزون: ${error.message}`)
        setLocalMode(true)
        return saveLocalStockMovement(part, delta)
      }
      notify(delta < 0 ? 'تم تسجيل البيع وخصم قطعة' : `تم توريد ${delta} قطعة`)
    } catch (error) {
      if (!isNetworkFailure(error)) return notify(`تعذر تحديث المخزون: ${error.message}`)
      setLocalMode(true)
      return saveLocalStockMovement(part, delta)
    }
    await refresh()
    if (tab === 'movements') await loadMovements()
  }

  const deletePart = async (part) => {
    if (!window.confirm(`هل تريد حذف "${part.name}"؟`)) return
    if (localMode) {
      setParts((current) => current.filter((item) => item.id !== part.id))
      notify('تم حذف القطعة محلياً')
      return
    }
    try {
      const { error } = await supabase.from('parts').delete().eq('id', part.id)
      if (error) {
        if (!isNetworkFailure(error)) return notify(`تعذر حذف القطعة: ${error.message}`)
        setLocalMode(true)
      } else {
        notify('تم حذف القطعة')
        await refresh()
        return
      }
    } catch (error) {
      if (!isNetworkFailure(error)) return notify(`تعذر حذف القطعة: ${error.message}`)
      setLocalMode(true)
    }
    setParts((current) => current.filter((item) => item.id !== part.id))
    notify('انقطع الاتصال؛ تم حذف القطعة من المعاينة المحلية فقط')
  }

  const saveSettingsLocally = (payload) => {
    if (settings.base_currency !== payload.base_currency) {
      const factor = payload.base_currency === 'YER' ? payload.sar_to_yer_rate : 1 / payload.sar_to_yer_rate
      setParts((current) => current.map((part) => ({
        ...part,
        price: Number(part.price || 0) * factor,
        cost_price: Number(part.cost_price || 0) * factor,
      })))
    }
    setSettings(payload)
    setDisplayCurrency(payload.base_currency)
    notify('تم حفظ إعدادات العملة وواتساب محلياً')
  }

  const saveSettings = async (event) => {
    event.preventDefault()
    setSaveSettingsError('')
    const payload = {
      base_currency: settingsForm.base_currency,
      sar_to_yer_rate: Number(settingsForm.sar_to_yer_rate),
      whatsapp_number: settingsForm.whatsapp_number,
    }
    if (localMode) return saveSettingsLocally(payload)
    try {
      const { data, error } = await supabase.rpc('update_store_settings', {
        p_base_currency: payload.base_currency,
        p_sar_to_yer_rate: payload.sar_to_yer_rate,
        p_whatsapp_number: payload.whatsapp_number,
      })
      if (error) {
        if (!isNetworkFailure(error)) return setSaveSettingsError(error.message)
        setLocalMode(true)
        return saveSettingsLocally(payload)
      }
      setSettings(data || payload)
      notify('تم حفظ إعدادات العملة وبيانات واتساب')
      await refresh()
    } catch (error) {
      if (!isNetworkFailure(error)) return setSaveSettingsError(error.message)
      setLocalMode(true)
      saveSettingsLocally(payload)
    }
  }

  const logout = async () => {
    if (session?.local || localMode) {
      setSession(null)
      setTab('inventory')
      return
    }
    const { error } = await supabase.auth.signOut()
    if (error) notify(`تعذر تسجيل الخروج: ${error.message}`)
    else { setSession(null); setTab('inventory') }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <div className="admin-topbar"><div className="admin-title-group"><div className="admin-lock"><ShieldCheck size={19} /></div><div><h2 id="admin-title">إدارة المحل</h2><span>لوحة المخزون والإعدادات</span></div></div><div className="admin-top-actions"><button className="currency-toggle admin-currency" onClick={toggleCurrency}><span>{displayCurrency === 'SAR' ? 'ر.س' : 'ر.ي'}</span><ArrowDownUp size={14} /><span>{displayCurrency === 'SAR' ? 'ر.ي' : 'ر.س'}</span></button><button className="modal-close" onClick={close} aria-label="إغلاق"><X size={20} /></button></div></div>
        {localMode && <div className="setup-notice local-mode-notice"><CircleAlert size={18} /><span><strong>وضع المعاينة المحلي:</strong> يمكنك إدارة القطع والإعدادات الآن؛ جميع التغييرات تحفظ في هذا المتصفح فقط ولا تُرسل إلى Supabase حتى عودة الاتصال.</span></div>}
        {!session ? (
          localMode ? <div className="login-panel">
            <div className="login-icon"><ShieldCheck size={26} /></div><h3>معاينة لوحة الإدارة</h3><p>الاتصال بـSupabase غير متاح حالياً. يمكنك المتابعة محلياً؛ لا تُعد هذه الجلسة دخولاً آمناً ولا تُزامن البيانات إلى الخادم.</p>
            <button className="primary-button login-submit" type="button" onClick={() => signIn()}><LogIn size={16} /> دخول المعاينة المحلية</button>
          </div> : <form className="login-panel" onSubmit={signIn}>
            <div className="login-icon"><ShieldCheck size={26} /></div><h3>تسجيل الدخول للإدارة</h3><p>يلزم حساب موثّق على Supabase لإدارة المخزون.</p>
            {loginError && <div className="form-error">{loginError}</div>}
            <label>البريد الإلكتروني<input type="email" autoComplete="username" required value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="name@example.com" /></label>
            <label>كلمة المرور<input type="password" autoComplete="current-password" required value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="••••••••" /></label>
            <button className="primary-button login-submit"><LogIn size={16} /> دخول آمن</button>
          </form>
        ) : <div className="admin-content">
          <div className="admin-user-row"><span><BadgeCheck size={15} />{session.local ? 'جلسة معاينة محلية' : 'جلسة إدارة موثّقة'}</span><button onClick={logout}><DoorOpen size={15} />{session.local ? 'إنهاء المعاينة' : 'تسجيل الخروج'}</button></div>
          <div className="stats-grid">
            <StatCard icon={<Boxes size={17} />} label="إجمالي الأصناف" value={parts.length} detail="صنف في الكتالوج" tone="blue" />
            <StatCard icon={<TrendingDown size={17} />} label="قيمة المخزون" value={formatPrice(convertPrice(totalValue), displayCurrency)} detail="حسب سعر البيع والكمية" tone="gold" />
            <StatCard icon={<Gauge size={17} />} label="مخزون منخفض" value={lowStock} detail="وصل إلى حد التنبيه" tone="orange" />
            <StatCard icon={<CircleAlert size={17} />} label="نفد المخزون" value={outOfStock} detail="يحتاج إلى توريد" tone="red" />
          </div>
          <div className="admin-tabs"><button className={tab === 'inventory' ? 'selected' : ''} onClick={() => setTab('inventory')}><Package size={16} /> المخزون</button><button className={tab === 'movements' ? 'selected' : ''} onClick={() => setTab('movements')}><ArrowDownUp size={16} /> سجل الحركات</button><button className={tab === 'settings' ? 'selected' : ''} onClick={() => setTab('settings')}><Settings2 size={16} /> إعدادات المحل</button></div>

          {tab === 'inventory' && <div className="inventory-tab">
            <form className="part-form" onSubmit={savePart}>
              <div className="form-heading"><div><h3>{editing ? 'تعديل بيانات القطعة' : 'إضافة قطعة جديدة'}</h3><p>سعر البيع يُدخل بعملة المتجر الأساسية ({settings.base_currency === 'SAR' ? 'ر.س' : 'ر.ي'}).</p></div>{editing && <button type="button" className="text-button" onClick={() => beginEdit()}>إلغاء التعديل</button>}</div>
              <div className="form-grid">
                <label className="field-span-2">اسم القطعة *<input required value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="مثال: فلتر زيت أصلي" /></label>
                <label>رقم القطعة<input value={form.part_number || ''} onChange={(event) => updateForm('part_number', event.target.value)} placeholder="OEM number" /></label>
                <label>الشركة المصنعة<input value={form.manufacturer} onChange={(event) => updateForm('manufacturer', event.target.value)} placeholder="تويوتا، نيسان..." /></label>
                <label>نوع / موديل السيارة<input value={form.car_model} onChange={(event) => updateForm('car_model', event.target.value)} placeholder="كامري — 2020" /></label>
                <label>التصنيف<select value={form.category} onChange={(event) => updateForm('category', event.target.value)}>{CATEGORIES.filter((item) => item !== 'الكل' && item !== 'وصل حديثاً').map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>الحالة<select value={form.condition} onChange={(event) => updateForm('condition', event.target.value)}>{['جديد أصلي', 'تجاري', 'تشليح'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>سعر البيع ({settings.base_currency === 'SAR' ? 'ر.س' : 'ر.ي'}) *<input required type="number" min="0" step="0.01" value={form.price} onChange={(event) => updateForm('price', event.target.value)} /></label>
                <label>سعر التكلفة ({settings.base_currency === 'SAR' ? 'ر.س' : 'ر.ي'})<input type="number" min="0" step="0.01" value={form.cost_price} onChange={(event) => updateForm('cost_price', event.target.value)} /></label>
                <label>الكمية المتوفرة<input required type="number" min="0" step="1" value={form.stock_qty} onChange={(event) => updateForm('stock_qty', event.target.value)} /></label>
                <label>حد تنبيه المخزون<input required type="number" min="0" step="1" value={form.min_stock_alert} onChange={(event) => updateForm('min_stock_alert', event.target.value)} /></label>
                <label className="image-upload field-span-2">صورة القطعة
                  <span className="upload-control"><ImagePlus size={18} />{uploading ? 'جارٍ رفع الصورة...' : localMode ? 'اختر صورة محلية (حتى 512 كيلوبايت)' : 'اختر صورة (حتى 5 ميجابايت)'}<input type="file" accept="image/*" disabled={uploading} onChange={(event) => uploadImage(event.target.files?.[0])} /></span>
                  {form.image_url && <span className="image-preview"><img src={form.image_url} alt="معاينة القطعة" /><button type="button" onClick={() => updateForm('image_url', '')} aria-label="إزالة الصورة"><X size={14} /></button></span>}
                </label>
                <label className="new-arrival-check field-span-2"><input type="checkbox" checked={Boolean(form.is_new_arrival)} onChange={(event) => updateForm('is_new_arrival', event.target.checked)} /><span><Sparkles size={15} /> تفعيل شارة «وصل حديثاً»</span></label>
              </div>
              <button className="primary-button save-part-button" disabled={saving}>{saving ? 'جارٍ الحفظ...' : <><Plus size={16} />{editing ? 'حفظ التعديلات' : 'إضافة القطعة'}</>}</button>
            </form>

            <div className="inventory-list-heading"><div><h3>الأصناف الحالية</h3><span>{parts.length} صنف</span></div><span className="currency-note">القيمة المعروضة {displayCurrency === 'SAR' ? 'بالريال السعودي' : 'بالريال اليمني'}</span></div>
            <div className="inventory-list">{parts.map((part) => <div className="inventory-row" key={part.id}>
              <div className="inventory-item-info">{part.image_url ? <img src={part.image_url} alt="" /> : <div className="mini-part-icon"><Wrench size={18} /></div>}<div><strong>{part.name}</strong><span dir="ltr">{part.part_number || 'بدون رقم'} · {part.manufacturer}</span></div></div>
              <div className="inventory-qty"><strong>{part.stock_qty}</strong><span>قطعة</span></div>
              <div className="inventory-price">{formatPrice(convertPrice(part.price), displayCurrency)}<small>سعر الوحدة</small></div>
              <div className="inventory-row-actions"><button title="بيع قطعة واحدة" disabled={Number(part.stock_qty) < 1} className="quick-sell" onClick={() => adjustStock(part, -1)}><ShoppingBag size={14} /> بيع (-1)</button><button title="توريد مخزون" className="quick-supply" onClick={() => setSupplyTarget(part)}><Truck size={14} /> توريد (+)</button><button title="تعديل" className="icon-action" onClick={() => beginEdit(part)}><Pencil size={15} /></button><button title="حذف" className="icon-action delete-action" onClick={() => deletePart(part)}><Trash2 size={15} /></button></div>
            </div>)}</div>
          </div>}

          {tab === 'movements' && <div className="movements-panel"><div className="table-heading"><div><h3>سجل البيع والتوريد</h3><p>آخر 100 حركة مسجلة على المخزون.</p></div><button className="refresh-button" onClick={loadMovements}><ArrowDownUp size={14} /> تحديث السجل</button></div>
            {movementLoading ? <div className="movement-empty">جارٍ تحميل السجل...</div> : movements.length ? <div className="movement-table-wrap"><table className="movement-table"><thead><tr><th>القطعة</th><th>نوع الحركة</th><th>الكمية</th><th>ملاحظة</th><th>التاريخ</th></tr></thead><tbody>{movements.map((movement) => <tr key={movement.id}><td><strong>{movement.parts?.name || 'قطعة محذوفة'}</strong><small dir="ltr">{movement.parts?.part_number || ''}</small></td><td><span className={`movement-type ${movement.movement_type}`}>{movement.movement_type === 'sale' ? 'بيع' : 'توريد'}</span></td><td className={movement.quantity_delta < 0 ? 'delta-negative' : 'delta-positive'}>{movement.quantity_delta > 0 ? '+' : ''}{movement.quantity_delta}</td><td>{movement.note || '—'}</td><td>{new Date(movement.created_at).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>)}</tbody></table></div> : <div className="movement-empty"><Clock3 size={28} /><strong>لا توجد حركات مسجلة بعد</strong><span>سجّل عملية بيع أو توريد لتظهر هنا.</span></div>}
          </div>}

          {tab === 'settings' && <form className="settings-panel" onSubmit={saveSettings}>
            <div className="table-heading"><div><h3>إعدادات العملة وسعر الصرف</h3><p>تُطبق هذه الإعدادات على جميع الأسعار المعروضة.</p></div><Settings2 size={20} /></div>
            {saveSettingsError && <div className="form-error">{saveSettingsError}</div>}
            <div className="settings-fields">
              <label>العملة الأساسية للإدخال<select value={settingsForm.base_currency || 'SAR'} onChange={(event) => setSettingsForm((current) => ({ ...current, base_currency: event.target.value }))}><option value="SAR">ريال سعودي (SAR)</option><option value="YER">ريال يمني (YER)</option></select><small>العملة التي تُدخل بها أسعار القطع في نموذج المخزون. تغييرها يحوّل الأسعار الحالية تلقائياً.</small></label>
              <label>سعر الصرف (ريال يمني لكل 1 ريال سعودي)<input type="number" min="0.01" step="0.01" required value={settingsForm.sar_to_yer_rate || ''} onChange={(event) => setSettingsForm((current) => ({ ...current, sar_to_yer_rate: event.target.value }))} /><small>يستخدم لتحويل الأسعار وقيمة المخزون عند التبديل.</small></label>
              <label>رقم واتساب المحل<input dir="ltr" type="tel" required value={settingsForm.whatsapp_number || ''} onChange={(event) => setSettingsForm((current) => ({ ...current, whatsapp_number: event.target.value }))} placeholder="9677XXXXXXXX" /><small>مع رمز الدولة، مثال: 967718008966.</small></label>
            </div>
            <div className="settings-hint"><CircleAlert size={16} /><span>رقم واتساب المحدد هنا هو رقم التواصل الافتراضي لأزرار الطلب. أرقام الاتصال الأخرى ثابتة في الترويسة والتذييل.</span></div>
            <button className="primary-button settings-save"><Check size={16} /> حفظ الإعدادات</button>
          </form>}
        </div>}
      </section>
      {supplyTarget && <div className="supply-backdrop"><form className="supply-dialog" onSubmit={(event) => { event.preventDefault(); const amount = Number(supplyAmount); if (amount < 1) return; adjustStock(supplyTarget, amount); setSupplyTarget(null) }}><button type="button" className="modal-close supply-close" onClick={() => setSupplyTarget(null)}><X size={18} /></button><div className="supply-icon"><Truck size={21} /></div><h3>توريد مخزون</h3><p>{supplyTarget.name}</p><label>الكمية المورّدة<input type="number" min="1" step="1" required autoFocus value={supplyAmount} onChange={(event) => setSupplyAmount(event.target.value)} /></label><button className="primary-button">تأكيد التوريد</button></form></div>}
    </div>
  )
}

function StatCard({ icon, label, value, detail, tone }) {
  return <div className={`stat-card ${tone}`}><div className="stat-icon">{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>
}

function emptyPart() {
  return { name: '', part_number: '', category: 'ميكانيك', manufacturer: '', car_model: '', condition: 'جديد أصلي', price: '', cost_price: '0', stock_qty: '0', min_stock_alert: '2', is_new_arrival: false, image_url: '' }
}

export default App

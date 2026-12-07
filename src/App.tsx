import { useEffect, useRef, useState, type ReactNode } from 'react'

type Screen =
  | 'welcome'
  | 'login'
  | 'verification'
  | 'home'
  | 'tasks'
  | 'taskDetail'
  | 'add'
  | 'editTask'
  | 'courses'
  | 'addSubject'
  | 'editSubject'
  | 'summaries'
  | 'summaryAdd'
  | 'summarySubject'
  | 'schedule'
  | 'week'
  | 'addLecture'
  | 'editLecture'
  | 'lectureDetail'
  | 'account'

type Subject = {
  id: string
  name: string
  color: string
}

type StudyTask = {
  id: string
  name: string
  subjectId: string
  deadline: string
  done?: boolean
}

type SummaryFile = {
  id: string
  subjectId: string
  fileName: string
}

type Lecture = {
  id: string
  title: string
  subjectId: string
  day: number // JS getDay: 0 = الأحد ... 6 = السبت
  time: string // HH:MM
  link: string
  note: string
  doneDates: string[] // تواريخ الحضور المنتهية بصيغة YYYY-MM-DD
}

type Week = {
  id: string
  start: string // تاريخ السبت الذي يبدأ الأسبوع بصيغة YYYY-MM-DD
}

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* التخزين غير متاح */
    }
  }, [key, value])
  return [value, setValue] as const
}

function openFilesDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tanzim-dorosi', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function saveFile(id: string, file: File) {
  const db = await openFilesDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite')
    tx.objectStore('files').put(file, id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function loadFile(id: string) {
  const db = await openFilesDb()
  return new Promise<File | undefined>((resolve, reject) => {
    const request = db.transaction('files').objectStore('files').get(id)
    request.onsuccess = () => resolve(request.result as File | undefined)
    request.onerror = () => reject(request.error)
  })
}

async function deleteFile(id: string) {
  const db = await openFilesDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite')
    tx.objectStore('files').delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

type IconName =
  | 'home'
  | 'book'
  | 'plus'
  | 'calendar'
  | 'check'
  | 'clock'
  | 'arrow'
  | 'graduation'
  | 'chevron'
  | 'user'
  | 'bell'
  | 'settings'
  | 'help'
  | 'logout'
  | 'clipboard'
  | 'bookUser'
  | 'clipboardCheck'
  | 'calendarClock'
  | 'fileText'
  | 'dots'
  | 'copy'

const COLORS = {
  primary: '#2B4ACB',
  text: '#17213A',
  secondary: '#5D6780',
}

function Icon({
  name,
  size = 22,
  strokeWidth = 1.8,
}: {
  name: IconName
  size?: number
  strokeWidth?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22Z" />
        <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22Z" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4.5 4.5L19 7" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: <path d="m10 7 5 5-5 5" />,
    graduation: (
      <>
        <path d="m3 9 9-5 9 5-9 5Z" />
        <path d="M7 12v4c2.5 2 7.5 2 10 0v-4M21 9v6" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.95 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.08A1.7 1.7 0 0 0 4.6 8.95a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8.95 4.6 1.7 1.7 0 0 0 9.97 3H14v.08a1.7 1.7 0 0 0 1.03 1.52 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 21 9.97V14h-.08A1.7 1.7 0 0 0 19.4 15Z" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.8 9a2.3 2.3 0 1 1 3.4 2c-.75.43-1.2.88-1.2 2M12 17h.01" />
      </>
    ),
    clipboard: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="3" />
        <path d="M9 4h6v3H9zM9 12h6M9 16h4" />
      </>
    ),
    bookUser: (
      <>
        <path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 19.5Z" />
        <circle cx="13" cy="9" r="2.5" />
        <path d="M9 18c0-2 1.8-3.4 4-3.4s4 1.4 4 3.4" />
      </>
    ),
    clipboardCheck: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="3" />
        <path d="M9 4h6v3H9zM9 14l2 2 4-4" />
      </>
    ),
    calendarClock: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M16 3v4M8 3v4M3 10h9" />
        <circle cx="16.5" cy="15.5" r="3.5" />
        <path d="M16.5 14v1.5l1 1" />
      </>
    ),
    fileText: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </>
    ),
    dots: <path d="M12 5h.01M12 12h.01M12 19h.01" />,
    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
      </>
    ),
  }

  return <svg {...common}>{paths[name]}</svg>
}

function TopBar({
  title,
  subtitle,
  onBack,
}: {
  title: string
  subtitle?: string
  onBack?: () => void
}) {
  return (
    <header className="flex items-center justify-between px-6 pb-5 pt-7">
      <div>
        <h1 className="text-[30px] font-bold tracking-[-0.02em] text-[#17213A]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-[15px] font-medium text-[#737D94]">{subtitle}</p>
        )}
      </div>
      {onBack ? (
        <button
          onClick={onBack}
          className="grid h-11 w-11 place-items-center rounded-[15px] bg-white text-[#17213A] shadow-[0_4px_18px_rgba(29,44,84,0.06)]"
          aria-label="رجوع"
        >
          <Icon name="arrow" size={20} />
        </button>
      ) : (
        <div className="grid h-11 w-11 place-items-center rounded-[15px] bg-[#E8ECFF] text-[#2B4ACB]">
          <Icon name="graduation" size={23} />
        </div>
      )}
    </header>
  )
}

function EmptyState({
  icon,
  title,
  message,
  compact = false,
}: {
  icon: IconName
  title: string
  message: string
  compact?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center text-center ${compact ? 'py-7' : 'px-8 py-12'}`}
    >
      <div
        className={`${compact ? 'h-14 w-14' : 'h-[72px] w-[72px]'} grid place-items-center rounded-[22px] bg-[#EEF1FF] text-[#2B4ACB]`}
      >
        <Icon name={icon} size={compact ? 26 : 31} strokeWidth={1.7} />
      </div>
      <h3 className={`${compact ? 'mt-4 text-[17px]' : 'mt-5 text-[19px]'} font-bold text-[#17213A]`}>
        {title}
      </h3>
      <p className="mt-2 max-w-[250px] text-[15px] font-medium leading-6 text-[#737D94]">
        {message}
      </p>
    </div>
  )
}

function Welcome({ goTo }: { goTo: (screen: Screen) => void }) {
  return (
    <main className="flex h-full flex-col items-center justify-center p-0 text-center">
      <div className="grid h-[92px] w-[92px] place-items-center rounded-[30px] bg-[#2B4ACB] text-white shadow-[0_16px_30px_rgba(39,73,199,0.22)]">
        <Icon name="graduation" size={45} strokeWidth={1.65} />
      </div>
      <h1 className="mt-7 text-[34px] font-bold tracking-[-0.035em] text-[#17265C]">
        تنظيم دروسي
      </h1>
      <p className="mt-3 text-[17px] font-medium text-[#737D94]">
        نظّم دراستك في مكان واحد
      </p>
      <button
        onClick={() => goTo('login')}
        className="mt-12 h-[56px] w-full rounded-[48px] bg-gradient-to-br from-[#3A5BEA] to-[#1F37A8] text-[17px] font-bold tracking-[0.2em] text-white opacity-100 shadow-[0_10px_22px_rgba(39,73,199,0.2)]"
      >
        ابدأ الآن
      </button>
    </main>
  )
}

function Login({ goTo }: { goTo: (screen: Screen) => void }) {
  return (
    <>
      <TopBar title="تسجيل الدخول" subtitle="أدخل بريدك الإلكتروني للمتابعة" onBack={() => goTo('welcome')} />
      <main className="px-6 pt-8">
        <section className="rounded-[24px] bg-white p-5 shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              goTo('verification')
            }}
          >
            <label className="block">
              <span className="mb-2 block text-[15px] font-bold text-[#303A52]">
                البريد الإلكتروني
              </span>
              <input
                required
                type="email"
                dir="ltr"
                placeholder="name@example.com"
                className="h-14 w-full rounded-[15px] border border-[#E4E7EF] bg-[#F8F9FC] px-4 text-left text-[15px] font-medium text-[#17213A] outline-none transition focus:border-[#2B4ACB] focus:ring-3 focus:ring-[#2B4ACB]/10"
              />
            </label>
            <button
              type="submit"
              className="mt-6 h-14 w-full rounded-[18px] bg-gradient-to-br from-[#3A5BEA] to-[#1F37A8] text-[16px] font-bold text-white shadow-[0_9px_20px_rgba(39,73,199,0.18)]"
            >
              إرسال رمز التحقق
            </button>
          </form>
        </section>
      </main>
    </>
  )
}

function Verification({ goTo }: { goTo: (screen: Screen) => void }) {
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(30)
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = window.setInterval(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1)
    setDigits((current) => current.map((item, itemIndex) => (itemIndex === index ? digit : item)))
    if (digit && index < 5) inputs.current[index + 1]?.focus()
  }

  return (
    <>
      <TopBar title="التحقق من البريد" onBack={() => goTo('login')} />
      <main className="px-6 pt-6">
        <section className="rounded-[24px] bg-white p-5 text-center shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-[18px] bg-[#EDF2FF] text-[#3154C5]">
            <Icon name="check" size={27} />
          </div>
          <p className="mx-auto mt-5 max-w-[270px] text-[16px] font-medium leading-7 text-[#5D6780]">
            أرسلنا رمزًا مكوّنًا من 6 أرقام إلى بريدك الإلكتروني
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              goTo('home')
            }}
          >
            <div dir="ltr" className="mt-7 grid grid-cols-6 gap-2">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element
                  }}
                  required
                  value={digit}
                  onChange={(event) => updateDigit(index, event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Backspace' && !digit && index > 0) {
                      inputs.current[index - 1]?.focus()
                    }
                  }}
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`الرقم ${index + 1}`}
                  className="h-12 min-w-0 rounded-[13px] border border-[#DDE2EC] bg-[#F8F9FC] text-center text-[21px] font-bold text-[#17213A] outline-none focus:border-[#2B4ACB] focus:ring-3 focus:ring-[#2B4ACB]/10"
                />
              ))}
            </div>
            <button
              type="submit"
              className="mt-7 h-14 w-full rounded-[18px] bg-gradient-to-br from-[#3A5BEA] to-[#1F37A8] text-[16px] font-bold text-white shadow-[0_9px_20px_rgba(39,73,199,0.18)]"
            >
              تأكيد
            </button>
          </form>
          <button
            type="button"
            disabled={seconds > 0}
            onClick={() => setSeconds(30)}
            className="mt-5 text-[14px] font-bold text-[#3154C5] disabled:text-[#8A93A6]"
          >
            إعادة إرسال الرمز {seconds > 0 && `خلال ٠:${String(seconds).padStart(2, '0')}`}
          </button>
        </section>
      </main>
    </>
  )
}

function isToday(date: Date) {
  const today = new Date()
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

function unit(n: number, one: string, two: string, few: string, many: string) {
  if (n === 1) return one
  if (n === 2) return two
  return `${n} ${n <= 10 ? few : many}`
}

function remainingTime(deadline: string, now: number) {
  const difference = new Date(deadline).getTime() - now
  if (difference <= 0) return 'انتهى الموعد'
  const days = Math.floor(difference / 86_400_000)
  const hours = Math.floor((difference % 86_400_000) / 3_600_000)
  const minutes = Math.floor((difference % 3_600_000) / 60_000)
  const parts: string[] = []
  if (days > 0) parts.push(unit(days, 'يوم', 'يومان', 'أيام', 'يومًا'))
  if (hours > 0) parts.push(unit(hours, 'ساعة', 'ساعتان', 'ساعات', 'ساعة'))
  if (days === 0 && hours === 0) {
    parts.push(unit(Math.max(minutes, 1), 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'))
  }
  return `باقي ${parts.join(' و')}`
}

const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5] // الأسبوع يبدأ من السبت (JS: 0 = الأحد)
const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const ORDINALS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر']
const PRESET_COLORS = ['#E58B2A', '#E8C22A', '#2E9E5B', '#D14E65', '#8B5CF6', '#2B4ACB']
const RAINBOW = 'conic-gradient(#ff3b30, #ffcc00, #34c759, #00c7be, #2b4acb, #af52de, #ff3b30)'
const PRIMARY_BTN = 'bg-gradient-to-br from-[#3A5BEA] to-[#1F37A8] text-white shadow-[0_9px_20px_rgba(39,73,199,0.18)]'
const INPUT = 'h-[54px] w-full rounded-[15px] border border-[#E4E7EF] bg-[#F8F9FC] px-4 text-[15px] font-medium text-[#17213A] outline-none transition focus:border-[#2B4ACB]'
const LABEL = 'mb-2 block text-[15px] font-bold text-[#303A52]'
const CARD = 'rounded-[20px] bg-white p-4 shadow-[0_7px_16px_rgba(30,42,85,0.07)]'

type TaskActions = {
  toggle: (id: string) => void
  open: (id: string, back: Screen) => void
  edit: (id: string, back: Screen) => void
  remove: (id: string) => void
}

type LectureActions = {
  open: (id: string, back: Screen) => void
  edit: (id: string, back: Screen) => void
  remove: (id: string) => void
  toggleDone: (id: string, iso: string) => void
}

function toISODate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function parseISODate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addDays(date: Date, n: number) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function startOfSaturdayWeek(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  start.setDate(start.getDate() - ((start.getDay() + 1) % 7))
  return start
}

// عدد الأيام من السبت حتى يوم المحاضرة
function dayOffset(lectureDay: number) {
  return (lectureDay + 1) % 7
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('ar', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function hhmm(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function normalizeLink(value: string) {
  const link = value.trim()
  return /^https?:\/\//i.test(link) ? link : `https://${link}`
}

function occurrenceAt(lecture: Lecture, day: Date) {
  const [hours, minutes] = lecture.time.split(':').map(Number)
  const at = new Date(day)
  at.setHours(hours, minutes, 0, 0)
  return at
}

// أقرب موعد للمحاضرة يكون بعد الآن ولم تُعلَّم كمنتهية
function nextLecture(lectures: Lecture[], now: Date) {
  let best: { lecture: Lecture; at: Date } | undefined
  for (const lecture of lectures) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    day.setDate(day.getDate() + ((lecture.day - now.getDay() + 7) % 7))
    let at = occurrenceAt(lecture, day)
    for (let i = 0; i < 60 && (at <= now || lecture.doneDates.includes(toISODate(at))); i++) {
      day.setDate(day.getDate() + 7)
      at = occurrenceAt(lecture, day)
    }
    if (!best || at < best.at) best = { lecture, at }
  }
  return best
}

function weekLabel(index: number) {
  return index < ORDINALS.length ? `الأسبوع ${ORDINALS[index]}` : `الأسبوع ${index + 1}`
}

function weekRangeText(start: Date) {
  const end = addDays(start, 6)
  const from = start.toLocaleDateString('ar', { day: 'numeric', month: 'long' })
  const to = end.toLocaleDateString('ar', { day: 'numeric', month: 'long' })
  return `${from} - ${to}`
}

function hsvToHex(h: number, s: number, v: number) {
  const sat = s / 100
  const val = v / 100
  const c = val * sat
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = val - c
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) [r, g] = [c, x]
  else if (h < 120) [r, g] = [x, c]
  else if (h < 180) [g, b] = [c, x]
  else if (h < 240) [g, b] = [x, c]
  else if (h < 300) [r, b] = [x, c]
  else [r, b] = [c, x]
  const to = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

function hexToHsv(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return null
  const n = parseInt(match[1], 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d) {
    if (max === r) h = 60 * (((g - b) / d) % 6)
    else if (max === g) h = 60 * ((b - r) / d + 2)
    else h = 60 * ((r - g) / d + 4)
  }
  if (h < 0) h += 360
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 }
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#EEF0F5] py-3 last:border-0">
      <span className="shrink-0 text-[14px] font-medium text-[#8A93A6]">{label}</span>
      <span className="min-w-0 text-left text-[15px] font-bold text-[#17213A]">{children}</span>
    </div>
  )
}

function MenuItem({ children, onClick, danger = false }: { children: ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`block w-full rounded-[10px] px-3 py-2 text-right text-[14px] font-bold hover:bg-[#F3F5FA] ${
        danger ? 'text-[#C9425A]' : 'text-[#17213A]'
      }`}
    >
      {children}
    </button>
  )
}

function OptionsMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen((value) => !value)}
        aria-label="خيارات"
        className="grid h-8 w-8 place-items-center rounded-full text-[#5D6780]"
      >
        <Icon name="dots" size={20} strokeWidth={3} />
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="absolute left-0 top-9 z-20 w-40 rounded-[14px] bg-white p-1.5 shadow-[0_12px_28px_rgba(26,42,108,0.16)]"
        >
          {children}
        </div>
      )}
    </div>
  )
}

function TaskRow({
  task,
  subject,
  actions,
  back,
}: {
  task: StudyTask
  subject?: Subject
  actions: TaskActions
  back: Screen
}) {
  const [confirming, setConfirming] = useState(false)
  const due = new Date(task.deadline)
  const label = isToday(due)
    ? due.toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit' })
    : due.toLocaleString('ar', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
  const done = !!task.done
  return (
    <div className={`${CARD} flex items-center gap-3 px-4 py-4 ${done ? 'opacity-60' : ''}`}>
      <button
        onClick={() => actions.toggle(task.id)}
        aria-label={done ? 'إلغاء إنجاز المهمة' : 'تمت المهمة'}
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
          done ? 'border-[#1F9D78] bg-[#1F9D78] text-white' : 'border-[#C5CCDB] text-transparent'
        }`}
      >
        <Icon name="check" size={15} strokeWidth={3} />
      </button>
      <button onClick={() => actions.open(task.id, back)} className="min-w-0 flex-1 text-right">
        <h3 className={`truncate text-[17px] font-bold text-[#17213A] ${done ? 'line-through' : ''}`}>{task.name}</h3>
        <p className="mt-0.5 flex items-center gap-2 truncate text-[14px] font-medium text-[#5D6780]">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: subject?.color ?? '#8A93A6' }} />
          <span className="truncate">{subject?.name ?? 'مادة غير محددة'}</span>
        </p>
      </button>
      <span className="shrink-0 rounded-full bg-[#EAF0FF] px-2.5 py-1 text-[12px] font-bold text-[#2B4ACB]">{label}</span>
      <OptionsMenu>
        <MenuItem onClick={() => actions.open(task.id, back)}>عرض</MenuItem>
        <MenuItem onClick={() => actions.edit(task.id, back)}>تعديل</MenuItem>
        {confirming ? (
          <MenuItem danger onClick={() => actions.remove(task.id)}>تأكيد الحذف</MenuItem>
        ) : (
          <MenuItem danger onClick={() => setConfirming(true)}>حذف</MenuItem>
        )}
      </OptionsMenu>
    </div>
  )
}

function LectureCard({
  lecture,
  subject,
  date,
  now,
  back,
  actions,
}: {
  lecture: Lecture
  subject?: Subject
  date: Date
  now: Date
  back: Screen
  actions: LectureActions
}) {
  const [confirming, setConfirming] = useState(false)
  const iso = toISODate(date)
  const done = lecture.doneDates.includes(iso)
  const missed = !done && occurrenceAt(lecture, date) < now
  const accent = done ? '#1F9D78' : missed ? '#A3AAB9' : subject?.color ?? '#8A93A6'
  return (
    <article className={`${CARD} ${done ? 'bg-[#F1FAF6]' : missed ? 'bg-[#EEF0F4]' : 'bg-white'}`}>
      <div className="flex items-start gap-3">
        <span className="mt-1 h-12 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className={`text-[13px] font-bold ${missed ? 'text-[#8A93A6]' : 'text-[#2B4ACB]'}`}>
              {formatTime(lecture.time)}
            </p>
            {done && <span className="rounded-full bg-[#D7F0E5] px-2 py-0.5 text-[11px] font-bold text-[#1F9D78]">تمت</span>}
            {missed && <span className="rounded-full bg-[#E1E4EA] px-2 py-0.5 text-[11px] font-bold text-[#5D6780]">فاتت</span>}
          </div>
          <button
            onClick={() => actions.open(lecture.id, back)}
            className={`mt-0.5 block w-full truncate text-right text-[17px] font-bold ${
              done ? 'text-[#5D6780] line-through' : missed ? 'text-[#8A93A6]' : 'text-[#17213A]'
            }`}
          >
            {lecture.title}
          </button>
          <p className={`mt-0.5 truncate text-[14px] font-medium ${missed ? 'text-[#A3AAB9]' : 'text-[#5D6780]'}`}>
            {subject ? subject.name : 'المادة محذوفة'}
          </p>
          {lecture.note && <p className="mt-2 text-[13px] leading-6 text-[#737D94]">{lecture.note}</p>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a
          href={lecture.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex h-10 items-center rounded-[12px] px-4 text-[14px] font-bold text-white ${PRIMARY_BTN}`}
        >
          فتح الرابط
        </a>
        <button
          onClick={() => actions.toggleDone(lecture.id, iso)}
          className={`flex h-10 items-center gap-1.5 rounded-[12px] px-3 text-[14px] font-bold ${
            done ? 'bg-[#E3F6EF] text-[#1F9D78]' : 'bg-[#F3F5FA] text-[#5D6780]'
          }`}
        >
          <Icon name="check" size={16} strokeWidth={2.3} />
          تمت
        </button>
        <button
          onClick={() => actions.edit(lecture.id, back)}
          className="h-10 rounded-[12px] bg-[#EEF1FF] px-3 text-[14px] font-bold text-[#2B4ACB]"
        >
          تعديل
        </button>
        {confirming ? (
          <>
            <button
              onClick={() => actions.remove(lecture.id)}
              className="h-10 rounded-[12px] bg-[#C9425A] px-3 text-[14px] font-bold text-white"
            >
              تأكيد الحذف
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="h-10 rounded-[12px] bg-[#F3F5FA] px-3 text-[14px] font-bold text-[#5D6780]"
            >
              إلغاء
            </button>
          </>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="h-10 rounded-[12px] bg-[#FFF7F8] px-3 text-[14px] font-bold text-[#C9425A]"
          >
            حذف
          </button>
        )}
      </div>
    </article>
  )
}

function Home({
  goTo,
  subjects,
  tasks,
  lectures,
  actions,
  onOpenLecture,
}: {
  goTo: (screen: Screen) => void
  subjects: Subject[]
  tasks: StudyTask[]
  lectures: Lecture[]
  actions: TaskActions
  onOpenLecture: (id: string) => void
}) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const upcomingTasks = tasks
    .filter((task) => !task.done && new Date(task.deadline).getTime() > now)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
  const nearestTask = upcomingTasks[0]
  const nearestSubject = subjects.find((subject) => subject.id === nearestTask?.subjectId)
  const todayTasks = tasks
    .filter((task) => isToday(new Date(task.deadline)))
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
  const next = nextLecture(lectures, new Date(now))
  const nextSubject = subjects.find((subject) => subject.id === next?.lecture.subjectId)

  const quickActions: { label: string; icon: IconName; screen: Screen; color: string; bg: string }[] = [
    { label: 'المواد', icon: 'bookUser', screen: 'courses', color: '#8B3FB0', bg: '#F4E8FA' },
    { label: 'المهام', icon: 'clipboardCheck', screen: 'tasks', color: '#1F9D78', bg: '#E3F6EF' },
    { label: 'خطة الدراسة', icon: 'calendarClock', screen: 'schedule', color: '#2B4ACB', bg: '#EAF0FF' },
    { label: 'ملخصات', icon: 'fileText', screen: 'summaries', color: '#D6456B', bg: '#FCE8EE' },
  ]

  return (
    <main className="px-6 pb-10 pt-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-tight text-[#17213A]">تنظيم دروسي</h1>
          <p className="mt-1 text-[15px] font-medium text-[#5D6780]">
            {new Date(now).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <button
          onClick={() => goTo('account')}
          className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#5D6780] shadow-[0_4px_16px_rgba(26,42,108,0.08)]"
          aria-label="حسابي"
        >
          <Icon name="user" size={26} strokeWidth={1.7} />
        </button>
      </header>

      <section className="mt-7 rounded-[28px] bg-gradient-to-br from-[#3A5BEA] to-[#1F37A8] px-6 py-6 text-white shadow-[0_12px_28px_rgba(43,74,203,0.25)]">
        <p className="text-[14px] font-medium text-[#DCE3FF]">المهمة الأقرب</p>
        {nearestTask ? (
          <>
            <button onClick={() => actions.open(nearestTask.id, 'home')} className="mt-2 block w-full truncate text-right text-[26px] font-bold leading-snug">
              {nearestTask.name}
            </button>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-white/60" style={{ backgroundColor: nearestSubject?.color ?? '#FFFFFF' }} />
              <span className="text-[15px] font-medium text-[#DCE3FF]">{nearestSubject?.name ?? 'مادة غير محددة'}</span>
            </div>
            <p className="mt-4 inline-block rounded-full bg-white/18 px-4 py-2 text-[15px] font-bold">
              {remainingTime(nearestTask.deadline, now)}
            </p>
          </>
        ) : (
          <>
            <h2 className="mt-2 text-[24px] font-bold">لا توجد مهام قادمة</h2>
            <button
              onClick={() => goTo('addSubject')}
              className="mt-5 flex h-11 items-center gap-1 rounded-[14px] bg-white px-5 text-[15px] font-bold text-[#2B4ACB]"
            >
              <Icon name="chevron" size={15} strokeWidth={2.4} />
              أضيفي مادة للبدء
            </button>
          </>
        )}
      </section>

      <h2 className="mt-8 text-[18px] font-bold text-[#17213A]">الوصول السريع</h2>
      <section className="mt-3 grid grid-cols-2 gap-3">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => goTo(action.screen)}
            className="flex h-[76px] items-center gap-3 rounded-[20px] bg-white px-4 shadow-[0_4px_16px_rgba(26,42,108,0.06)]"
          >
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px]"
              style={{ color: action.color, backgroundColor: action.bg }}
            >
              <Icon name={action.icon} size={22} strokeWidth={1.9} />
            </span>
            <span className="text-[16px] font-bold text-[#17213A]">{action.label}</span>
          </button>
        ))}
      </section>

      <h2 className="mt-8 text-[18px] font-bold text-[#17213A]">مهام اليوم</h2>
      <section className="mt-3">
        {todayTasks.length > 0 ? (
          <div className="space-y-2">
            {todayTasks.slice(0, 5).map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                subject={subjects.find((subject) => subject.id === task.subjectId)}
                actions={actions}
                back="home"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-[22px] bg-white px-6 py-8 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-[18px] bg-[#EAF0FF] text-[#2B4ACB]">
              <Icon name="check" size={26} strokeWidth={2} />
            </div>
            <h3 className="mt-3 text-[17px] font-bold text-[#17213A]">لا توجد مهام اليوم</h3>
          </div>
        )}
      </section>

      <h2 className="mt-8 text-[18px] font-bold text-[#17213A]">نشاطاتك</h2>
      <section className="mt-3 rounded-[24px] bg-white p-5 shadow-[0_4px_16px_rgba(26,42,108,0.06)]">
        <p className="text-[14px] font-medium text-[#5D6780]">محاضرتك القادمة</p>
        {next ? (
          <>
            <button onClick={() => onOpenLecture(next.lecture.id)} className="mt-2 block w-full truncate text-right text-[20px] font-bold text-[#17213A]">
              {next.lecture.title}
            </button>
            <p className="mt-1 text-[14px] font-medium text-[#5D6780]">
              {nextSubject ? nextSubject.name : 'المادة محذوفة'} · {DAY_NAMES[next.at.getDay()]} {formatTime(next.lecture.time)}
            </p>
            <a
              href={next.lecture.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex h-11 items-center rounded-[14px] px-5 text-[15px] font-bold text-white ${PRIMARY_BTN}`}
            >
              فتح الرابط
            </a>
          </>
        ) : (
          <>
            <h2 className="mt-2 text-[18px] font-bold text-[#17213A]">لا توجد محاضرات قادمة</h2>
            <button
              onClick={() => goTo('addLecture')}
              className="mt-4 flex h-11 items-center rounded-[14px] bg-[#EEF1FF] px-5 text-[15px] font-bold text-[#2B4ACB]"
            >
              أضيفي محاضرة
            </button>
          </>
        )}
      </section>
    </main>
  )
}

function Tasks({
  goTo,
  subjects,
  tasks,
  actions,
}: {
  goTo: (screen: Screen) => void
  subjects: Subject[]
  tasks: StudyTask[]
  actions: TaskActions
}) {
  const todayTasks = tasks
    .filter((task) => isToday(new Date(task.deadline)))
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
  const upcomingTasks = tasks
    .filter((task) => !isToday(new Date(task.deadline)) && new Date(task.deadline).getTime() > Date.now())
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())

  const list = (items: StudyTask[], message: string) =>
    items.length > 0 ? (
      <div className="space-y-2">
        {items.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            subject={subjects.find((subject) => subject.id === task.subjectId)}
            actions={actions}
            back="tasks"
          />
        ))}
      </div>
    ) : (
      <p className="rounded-[22px] bg-white py-7 text-center text-[15px] font-medium text-[#5D6780]">{message}</p>
    )

  return (
    <>
      <TopBar title="المهام" subtitle="تابعي جميع مهامك خطوة بخطوة" onBack={() => goTo('home')} />
      <main className="px-5 pb-10">
        <button onClick={() => goTo('add')} className={`mb-6 flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} />
          إضافة مهمة
        </button>
        <section>
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[17px] font-bold text-[#17213A]">مهام اليوم</h2>
            <span className="rounded-lg bg-[#EDF2FF] px-2.5 py-1 text-[13px] font-bold text-[#3154C5]">{todayTasks.length} مهام</span>
          </div>
          {list(todayTasks, 'لا توجد مهام اليوم')}
        </section>
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[17px] font-bold text-[#17213A]">المهام القادمة</h2>
            <span className="text-[14px] font-semibold text-[#8A93A6]">{upcomingTasks.length} مهام</span>
          </div>
          {list(upcomingTasks, 'لا توجد مهام قادمة')}
        </section>
      </main>
    </>
  )
}

function TaskDetail({
  task,
  subject,
  onBack,
  actions,
}: {
  task: StudyTask
  subject?: Subject
  onBack: () => void
  actions: TaskActions
}) {
  const [confirming, setConfirming] = useState(false)
  const due = new Date(task.deadline)
  return (
    <>
      <TopBar title="تفاصيل المهمة" onBack={onBack} />
      <main className="px-5 pb-10">
        <section className={`${CARD} p-5`}>
          <h2 className={`text-[20px] font-bold text-[#17213A] ${task.done ? 'line-through text-[#8A93A6]' : ''}`}>{task.name}</h2>
          <div className="mt-4">
            <DetailRow label="المادة">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subject?.color ?? '#8A93A6' }} />
                {subject?.name ?? 'مادة غير محددة'}
              </span>
            </DetailRow>
            <DetailRow label="الموعد">
              {due.toLocaleString('ar', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
            </DetailRow>
            <DetailRow label="المدة المتبقية">{task.done ? 'منجزة' : remainingTime(task.deadline, Date.now())}</DetailRow>
            <DetailRow label="الحالة">{task.done ? 'تمت' : 'لم تُنجز بعد'}</DetailRow>
          </div>
        </section>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={() => actions.toggle(task.id)}
            className={`h-12 rounded-[16px] py-3.5 text-[15px] font-bold ${task.done ? 'bg-[#F3F5FA] text-[#5D6780]' : 'bg-[#E3F6EF] text-[#1F9D78]'}`}
          >
            {task.done ? 'إلغاء التمت' : 'تمت المهمة'}
          </button>
          <button onClick={() => actions.edit(task.id, 'taskDetail')} className="h-12 rounded-[16px] bg-[#EEF1FF] py-3.5 text-[15px] font-bold text-[#2B4ACB]">
            تعديل
          </button>
        </div>
        {confirming ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={() => { actions.remove(task.id); onBack() }} className="h-12 rounded-[16px] bg-[#C9425A] text-[15px] font-bold text-white">تأكيد الحذف</button>
            <button onClick={() => setConfirming(false)} className="h-12 rounded-[16px] bg-[#F3F5FA] text-[15px] font-bold text-[#5D6780]">إلغاء</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className="mt-3 h-12 w-full rounded-[16px] bg-[#FFF7F8] text-[15px] font-bold text-[#C9425A]">
            حذف المهمة
          </button>
        )}
      </main>
    </>
  )
}

function TaskForm({
  title,
  subtitle,
  subjects,
  initial,
  onBack,
  onSave,
}: {
  title: string
  subtitle: string
  subjects: Subject[]
  initial?: StudyTask
  onBack: () => void
  onSave: (task: Omit<StudyTask, 'id' | 'done'>) => void
}) {
  const initDate = initial ? toISODate(new Date(initial.deadline)) : ''
  const initTime = initial ? hhmm(new Date(initial.deadline)) : ''
  const [name, setName] = useState(initial?.name ?? '')
  const [subjectId, setSubjectId] = useState(() => {
    if (!initial) return subjects[0]?.id ?? ''
    return subjects.some((subject) => subject.id === initial.subjectId) ? initial.subjectId : ''
  })
  const [date, setDate] = useState(initDate)
  const [time, setTime] = useState(initTime)

  return (
    <>
      <TopBar title={title} subtitle={subtitle} onBack={onBack} />
      <main className="px-5 pb-10">
        {subjects.length === 0 ? (
          <section className="rounded-[24px] bg-white px-6 py-12 text-center shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
            <h2 className="text-[18px] font-bold text-[#17213A]">أضيفي مادة أولًا</h2>
          </section>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              onSave({ name: name.trim(), subjectId, deadline: new Date(`${date}T${time}:00`).toISOString() })
            }}
            className="rounded-[24px] bg-white p-5 shadow-[0_9px_20px_rgba(30,42,85,0.07)]"
          >
            <label className="block">
              <span className={LABEL}>اسم المهمة</span>
              <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: حل الواجب الثالث" className={INPUT} />
            </label>
            <label className="mt-5 block">
              <span className={LABEL}>المادة</span>
              <select required value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className={`${INPUT} appearance-none text-[#5D6780]`}>
                <option value="" disabled>اختاري المادة</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </label>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className={LABEL}>التاريخ</span>
                <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className={`${INPUT} text-[#5D6780]`} />
              </label>
              <label className="block">
                <span className={LABEL}>الوقت</span>
                <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className={`${INPUT} px-3 text-[#5D6780]`} />
              </label>
            </div>
            <button type="submit" className={`mt-7 flex h-14 w-full items-center justify-center rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
              حفظ
            </button>
          </form>
        )}
      </main>
    </>
  )
}

function ColorPicker({
  initial,
  onCancel,
  onConfirm,
}: {
  initial: string
  onCancel: () => void
  onConfirm: (hex: string) => void
}) {
  const start = hexToHsv(initial) ?? { h: 225, s: 80, v: 80 }
  const [hsv, setHsv] = useState(start)
  const [hexText, setHexText] = useState(hsvToHex(start.h, start.s, start.v))
  const areaRef = useRef<HTMLDivElement>(null)

  function update(next: { h: number; s: number; v: number }) {
    setHsv(next)
    setHexText(hsvToHex(next.h, next.s, next.v))
  }

  function pick(clientX: number, clientY: number) {
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width)
    const y = Math.min(Math.max(clientY - rect.top, 0), rect.height)
    update({ h: hsv.h, s: (x / rect.width) * 100, v: 100 - (y / rect.height) * 100 })
  }

  const hex = hsvToHex(hsv.h, hsv.s, hsv.v)

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={onCancel}>
      <div dir="rtl" onClick={(event) => event.stopPropagation()} className="w-full rounded-t-[28px] bg-white p-5 pb-8">
        <div className="flex items-center justify-between">
          <button onClick={onCancel} aria-label="إغلاق" className="grid h-10 w-10 place-items-center rounded-full bg-[#F3F5FA] text-[#5D6780]">
            <span className="text-[18px] leading-none">×</span>
          </button>
          <h2 className="text-[18px] font-bold text-[#17213A]">اختيار لون</h2>
        </div>

        <div
          ref={areaRef}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            pick(event.clientX, event.clientY)
          }}
          onPointerMove={(event) => {
            if (event.buttons) pick(event.clientX, event.clientY)
          }}
          className="relative mt-5 h-[200px] w-full touch-none overflow-hidden rounded-[18px]"
          style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
        >
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, #fff, rgba(255,255,255,0))' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #000, rgba(0,0,0,0))' }} />
          <span
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
            style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: hex }}
          />
        </div>

        <input
          type="range"
          min={0}
          max={360}
          value={Math.round(hsv.h)}
          onChange={(event) => update({ ...hsv, h: Number(event.target.value) })}
          aria-label="درجة اللون"
          className="mt-5 h-3 w-full cursor-pointer appearance-none rounded-full"
          style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
        />

        <div className="mt-5 flex items-center gap-3">
          <span className="h-12 w-12 shrink-0 rounded-full border border-[#E4E7EF]" style={{ backgroundColor: hex }} />
          <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[14px] border border-[#DDE2EC] bg-[#F8F9FC] px-3">
            <input
              dir="ltr"
              value={hexText}
              onChange={(event) => {
                setHexText(event.target.value)
                const parsed = hexToHsv(event.target.value)
                if (parsed) setHsv(parsed)
              }}
              className="min-w-0 flex-1 bg-transparent text-[15px] font-bold text-[#17213A] outline-none"
            />
            <button
              type="button"
              aria-label="نسخ اللون"
              onClick={() => navigator.clipboard?.writeText(hex).catch(() => undefined)}
              className="text-[#8A93A6]"
            >
              <Icon name="copy" size={18} />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onCancel} className="h-14 rounded-[16px] bg-[#F3F5FA] text-[16px] font-bold text-[#5D6780]">إلغاء</button>
          <button onClick={() => onConfirm(hex)} className={`h-14 rounded-[16px] text-[16px] font-bold ${PRIMARY_BTN}`}>تأكيد</button>
        </div>
      </div>
    </div>
  )
}

function SubjectForm({
  title,
  subtitle,
  initial,
  onBack,
  onSave,
}: {
  title: string
  subtitle: string
  initial?: Subject
  onBack: () => void
  onSave: (subject: { name: string; color: string }) => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState(initial?.color ?? '#2B4ACB')
  const [pickerOpen, setPickerOpen] = useState(false)
  const isPreset = PRESET_COLORS.includes(color)

  return (
    <>
      <TopBar title={title} subtitle={subtitle} onBack={onBack} />
      <main className="px-5 pb-10">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSave({ name: name.trim(), color })
          }}
          className="rounded-[24px] bg-white p-5 shadow-[0_9px_20px_rgba(30,42,85,0.07)]"
        >
          <label className="block">
            <span className={LABEL}>اسم المادة</span>
            <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتبي اسم المادة" className={INPUT} />
          </label>

          <fieldset className="mt-6">
            <legend className={LABEL}>لون المادة</legend>
            <div className="flex items-center justify-between" dir="ltr">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                aria-label="اختيار لون مخصص"
                className={`grid h-11 w-11 place-items-center rounded-full ${!isPreset ? 'ring-2 ring-[#17213A] ring-offset-2' : 'border-2 border-white shadow-[0_0_0_1px_#DDE2EC]'}`}
                style={{ background: RAINBOW }}
              >
                <span className="h-5 w-5 rounded-full border-2 border-white" style={{ backgroundColor: !isPreset ? color : 'transparent' }} />
              </button>
              {PRESET_COLORS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setColor(item)}
                  aria-label={`اختيار اللون ${item}`}
                  className={`grid h-11 w-11 place-items-center rounded-full text-white ${color === item ? 'ring-2 ring-[#17213A] ring-offset-2' : ''}`}
                  style={{ backgroundColor: item }}
                >
                  {color === item && <Icon name="check" size={18} strokeWidth={2.3} />}
                </button>
              ))}
            </div>
          </fieldset>

          <button type="submit" className={`mt-7 flex h-14 w-full items-center justify-center rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
            حفظ
          </button>
        </form>
      </main>
      {pickerOpen && (
        <ColorPicker
          initial={color}
          onCancel={() => setPickerOpen(false)}
          onConfirm={(hex) => {
            setColor(hex)
            setPickerOpen(false)
          }}
        />
      )}
    </>
  )
}

function Courses({
  goTo,
  subjects,
  onEdit,
  onDelete,
}: {
  goTo: (screen: Screen) => void
  subjects: Subject[]
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  return (
    <>
      <TopBar title="المواد" subtitle="جميع موادك في مكان واحد" onBack={() => goTo('home')} />
      <main className="flex min-h-[590px] flex-col px-5 pb-10">
        <button onClick={() => goTo('addSubject')} className={`flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} strokeWidth={2.2} />
          إضافة مادة
        </button>

        {subjects.length === 0 ? (
          <div className="mt-5 flex flex-1 items-center justify-center rounded-[24px] border border-dashed border-[#CED4E2] bg-white/55">
            <EmptyState icon="book" title="لا توجد مواد بعد" message="أضيفي أول مادة لتنظيم مهامك وامتحاناتك بسهولة" />
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {subjects.map((subject) => (
              <div key={subject.id} className={`${CARD} p-4`}>
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: subject.color }} />
                  <h3 className="min-w-0 flex-1 truncate text-[17px] font-bold text-[#17213A]">{subject.name}</h3>
                  <OptionsMenu>
                    <MenuItem onClick={() => onEdit(subject.id)}>تعديل</MenuItem>
                    <MenuItem danger onClick={() => setConfirmingId(subject.id)}>حذف</MenuItem>
                  </OptionsMenu>
                </div>
                {confirmingId === subject.id && (
                  <div className="mt-3 rounded-[14px] bg-[#FFF7F8] p-3">
                    <p className="text-[13px] font-medium leading-6 text-[#737D94]">
                      المحاضرات المرتبطة بهذه المادة ستبقى، وستظهر عليها ملاحظة أن المادة انحذفت
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => {
                          onDelete(subject.id)
                          setConfirmingId(null)
                        }}
                        className="h-10 rounded-[12px] bg-[#C9425A] px-4 text-[14px] font-bold text-white"
                      >
                        تأكيد الحذف
                      </button>
                      <button onClick={() => setConfirmingId(null)} className="h-10 rounded-[12px] bg-white px-4 text-[14px] font-bold text-[#5D6780]">
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

function SummaryRow({ summary, onOpen, onDelete }: { summary: SummaryFile; onOpen: () => void; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="flex items-center gap-2 rounded-[14px] bg-[#F7F8FB] px-3 py-2.5">
      <button onClick={onOpen} className="min-w-0 flex-1 truncate text-right text-[14px] font-medium text-[#5D6780]">
        {summary.fileName}
      </button>
      <OptionsMenu>
        <MenuItem onClick={onOpen}>فتح</MenuItem>
        {confirming ? (
          <MenuItem danger onClick={onDelete}>تأكيد الحذف</MenuItem>
        ) : (
          <MenuItem danger onClick={() => setConfirming(true)}>حذف</MenuItem>
        )}
      </OptionsMenu>
    </div>
  )
}

function Summaries({
  goTo,
  subjects,
  summaries,
  onOpenSubject,
}: {
  goTo: (screen: Screen) => void
  subjects: Subject[]
  summaries: SummaryFile[]
  onOpenSubject: (id: string) => void
}) {
  return (
    <>
      <TopBar title="ملخصات" subtitle="احتفظي بملخصاتك مرتبة حسب المادة" onBack={() => goTo('home')} />
      <main className="px-5 pb-10">
        <button onClick={() => goTo('summaryAdd')} className={`mb-6 flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} />
          إضافة ملخص
        </button>
        {subjects.length === 0 ? (
          <section className="rounded-[24px] bg-white px-6 py-12 text-center shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
            <h2 className="text-[18px] font-bold text-[#17213A]">أضيفي مادة أولًا</h2>
            <p className="mt-2 text-[15px] text-[#737D94]">الملخصات تنحفظ داخل كل مادة</p>
          </section>
        ) : (
          <div className="space-y-3">
            {subjects.map((subject) => {
              const count = summaries.filter((summary) => summary.subjectId === subject.id).length
              return (
                <button key={subject.id} onClick={() => onOpenSubject(subject.id)} className={`${CARD} flex w-full items-center gap-3 p-4`}>
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: subject.color }} />
                  <span className="min-w-0 flex-1 truncate text-right text-[17px] font-bold text-[#17213A]">{subject.name}</span>
                  <span className="shrink-0 text-[14px] font-medium text-[#8A93A6]">{count === 0 ? 'لا توجد ملخصات' : `${count} ملخصات`}</span>
                  <span className="rotate-180 text-[#8A93A6]"><Icon name="chevron" size={16} /></span>
                </button>
              )
            })}
          </div>
        )}
      </main>
    </>
  )
}

function SummaryAdd({
  goTo,
  subjects,
  onUpload,
}: {
  goTo: (screen: Screen) => void
  subjects: Subject[]
  onUpload: (summary: Omit<SummaryFile, 'id'>, file: File) => void
}) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '')
  const [file, setFile] = useState<File | null>(null)

  return (
    <>
      <TopBar title="إضافة ملخص" subtitle="اختاري المادة وارفعي الملف" onBack={() => goTo('summaries')} />
      <main className="px-5 pb-10">
        {subjects.length === 0 ? (
          <section className="rounded-[24px] bg-white px-6 py-12 text-center shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
            <h2 className="text-[18px] font-bold text-[#17213A]">أضيفي مادة أولًا</h2>
            <button onClick={() => goTo('addSubject')} className={`mt-5 h-11 rounded-[14px] px-6 text-[15px] font-bold text-white ${PRIMARY_BTN}`}>إضافة مادة</button>
          </section>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (file && subjectId) onUpload({ subjectId, fileName: file.name }, file)
            }}
            className="rounded-[24px] bg-white p-5 shadow-[0_9px_20px_rgba(30,42,85,0.07)]"
          >
            <label className="block">
              <span className={LABEL}>المادة</span>
              <select required value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className={`${INPUT} appearance-none text-[#5D6780]`}>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </label>
            <label className="mt-5 block">
              <span className={LABEL}>الملف</span>
              <input
                required
                type="file"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="block w-full rounded-[15px] border border-[#E4E7EF] bg-[#F8F9FC] p-3 text-[14px] text-[#5D6780]"
              />
            </label>
            <button type="submit" className={`mt-7 flex h-14 w-full items-center justify-center rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
              حفظ الملخص
            </button>
          </form>
        )}
      </main>
    </>
  )
}

function SummarySubject({
  goTo,
  subject,
  summaries,
  onOpen,
  onDelete,
}: {
  goTo: (screen: Screen) => void
  subject?: Subject
  summaries: SummaryFile[]
  onOpen: (summary: SummaryFile) => void
  onDelete: (summary: SummaryFile) => void
}) {
  if (!subject) return null
  return (
    <>
      <TopBar title={subject.name} subtitle="ملخصات هذه المادة" onBack={() => goTo('summaries')} />
      <main className="px-5 pb-10">
        <section className={`${CARD} p-4`}>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
            <h2 className="text-[16px] font-bold text-[#17213A]">{subject.name}</h2>
          </div>
          {summaries.length === 0 ? (
            <p className="rounded-[14px] bg-[#F7F8FB] py-6 text-center text-[14px] font-medium text-[#8A93A6]">ما رفعتِ ملخصات لهذي المادة بعد</p>
          ) : (
            <div className="space-y-2">
              {summaries.map((summary) => (
                <SummaryRow key={summary.id} summary={summary} onOpen={() => onOpen(summary)} onDelete={() => onDelete(summary)} />
              ))}
            </div>
          )}
        </section>
        <button onClick={() => goTo('summaryAdd')} className={`mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} />
          إضافة ملخص
        </button>
      </main>
    </>
  )
}

function LectureForm({
  title,
  subtitle,
  subjects,
  initial,
  onBack,
  onSave,
}: {
  title: string
  subtitle: string
  subjects: Subject[]
  initial?: Lecture
  onBack: () => void
  onSave: (lecture: Omit<Lecture, 'id' | 'doneDates'>) => void
}) {
  const [lectureTitle, setLectureTitle] = useState(initial?.title ?? '')
  const [subjectId, setSubjectId] = useState(() => {
    if (!initial) return subjects[0]?.id ?? ''
    return subjects.some((subject) => subject.id === initial.subjectId) ? initial.subjectId : ''
  })
  const [day, setDay] = useState(initial?.day ?? new Date().getDay())
  const [time, setTime] = useState(initial?.time ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [note, setNote] = useState(initial?.note ?? '')

  return (
    <>
      <TopBar title={title} subtitle={subtitle} onBack={onBack} />
      <main className="px-5 pb-10">
        {subjects.length === 0 ? (
          <section className="rounded-[24px] bg-white px-6 py-12 text-center shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-[18px] bg-[#EDF2FF] text-[#3154C5]">
              <Icon name="book" size={26} />
            </div>
            <h2 className="mt-4 text-[18px] font-bold text-[#17213A]">أضيفي مادة أولًا</h2>
            <p className="mt-2 text-[15px] font-medium text-[#737D94]">المحاضرة لازم تكون تابعة لمادة</p>
          </section>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              onSave({
                title: lectureTitle.trim(),
                subjectId,
                day,
                time,
                link: normalizeLink(link),
                note: note.trim(),
              })
            }}
            className="rounded-[24px] bg-white p-5 shadow-[0_9px_20px_rgba(30,42,85,0.07)]"
          >
            <label className="block">
              <span className={LABEL}>عنوان المحاضرة</span>
              <input required value={lectureTitle} onChange={(event) => setLectureTitle(event.target.value)} placeholder="مثال: محاضرة التفاضل الأولى" className={INPUT} />
            </label>
            <label className="mt-5 block">
              <span className={LABEL}>المادة</span>
              <select required value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className={`${INPUT} appearance-none text-[#5D6780]`}>
                <option value="" disabled>اختاري المادة</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </label>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className={LABEL}>اليوم</span>
                <select value={day} onChange={(event) => setDay(Number(event.target.value))} className={`${INPUT} appearance-none px-3 text-[#5D6780]`}>
                  {WEEK_ORDER.map((dayValue) => (
                    <option key={dayValue} value={dayValue}>{DAY_NAMES[dayValue]}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={LABEL}>الوقت</span>
                <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className={`${INPUT} px-3 text-[#5D6780]`} />
              </label>
            </div>
            <label className="mt-5 block">
              <span className={LABEL}>رابط المحاضرة</span>
              <input required dir="ltr" inputMode="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="Zoom, Meet, YouTube..." className={`${INPUT} text-left`} />
            </label>
            <label className="mt-5 block">
              <span className={LABEL}>
                ملاحظة <span className="font-medium text-[#8A93A6]">(اختيارية)</span>
              </span>
              <textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} className="w-full resize-none rounded-[15px] border border-[#E4E7EF] bg-[#F8F9FC] px-4 py-3 text-[15px] font-medium text-[#17213A] outline-none transition focus:border-[#2B4ACB]" />
            </label>
            <button type="submit" className={`mt-7 flex h-14 w-full items-center justify-center rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
              حفظ
            </button>
          </form>
        )}
      </main>
    </>
  )
}

function Schedule({
  goTo,
  lectures,
  subjects,
  weeks,
  notice,
  actions,
  onAdd,
  onOpenWeek,
  onAddWeek,
}: {
  goTo: (screen: Screen) => void
  lectures: Lecture[]
  subjects: Subject[]
  weeks: Week[]
  notice: string
  actions: LectureActions
  onAdd: () => void
  onOpenWeek: (id: string) => void
  onAddWeek: () => void
}) {
  const now = new Date()
  const weekStart = startOfSaturdayWeek(now)
  const [selected, setSelected] = useState(WEEK_ORDER.indexOf(now.getDay()))
  const weekDates = WEEK_ORDER.map((_, index) => addDays(weekStart, index))
  const dayLectures = lectures
    .filter((lecture) => lecture.day === WEEK_ORDER[selected])
    .sort((a, b) => a.time.localeCompare(b.time))

  return (
    <>
      <TopBar title="خطة الدراسة" subtitle="محاضراتك الأونلاين موزعة على أيام الأسبوع" onBack={() => goTo('home')} />
      <main className="px-5 pb-10">
        <button onClick={onAdd} className={`mb-5 flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} />
          إضافة محاضرة
        </button>

        {notice && <p className="mb-4 rounded-[14px] bg-[#FFF6E5] px-4 py-2.5 text-[13px] font-medium text-[#8A5A00]">{notice}</p>}

        <div className="grid grid-cols-7 gap-1">
          {weekDates.map((date, index) => (
            <button
              key={index}
              onClick={() => setSelected(index)}
              className={`min-w-0 rounded-[14px] px-0.5 py-2.5 text-[11px] font-bold ${
                index === selected ? `text-white ${PRIMARY_BTN}` : 'bg-white text-[#687289]'
              }`}
            >
              <span className="block truncate">{DAY_NAMES[date.getDay()]}</span>
              <span className="mt-1 block text-[13px]">{date.getDate()}</span>
            </button>
          ))}
        </div>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[17px] font-bold text-[#17213A]">{DAY_NAMES[WEEK_ORDER[selected]]}</h2>
            <span className="rounded-lg bg-[#EDF2FF] px-2.5 py-1 text-[13px] font-bold text-[#3154C5]">{dayLectures.length} محاضرات</span>
          </div>
          {dayLectures.length === 0 ? (
            <div className="rounded-[24px] bg-white shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
              <EmptyState icon="calendar" title="لا توجد محاضرات لهذا اليوم" message="أضيفي محاضراتك ورتّبيها حسب اليوم والوقت" />
            </div>
          ) : (
            <div className="space-y-3">
              {dayLectures.map((lecture) => (
                <LectureCard
                  key={lecture.id}
                  lecture={lecture}
                  subject={subjects.find((item) => item.id === lecture.subjectId)}
                  date={weekDates[selected]}
                  now={now}
                  back="schedule"
                  actions={actions}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-8">
          <h2 className="mb-3 px-1 text-[17px] font-bold text-[#17213A]">الأسابيع</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {weeks.map((week, index) => (
              <button
                key={week.id}
                onClick={() => onOpenWeek(week.id)}
                className="shrink-0 rounded-[16px] bg-white px-4 py-3 text-right shadow-[0_4px_12px_rgba(26,42,108,0.06)]"
              >
                <span className="block text-[14px] font-bold text-[#17213A]">{weekLabel(index)}</span>
                <span className="mt-0.5 block text-[12px] font-medium text-[#8A93A6]">{weekRangeText(parseISODate(week.start))}</span>
              </button>
            ))}
            <button
              onClick={onAddWeek}
              className="shrink-0 rounded-[16px] border border-dashed border-[#B9C3DB] px-4 py-3 text-[14px] font-bold text-[#2B4ACB]"
            >
              إضافة أسبوع
            </button>
          </div>
        </section>
      </main>
    </>
  )
}

function WeekPage({
  label,
  week,
  lectures,
  subjects,
  actions,
  onBack,
  onAdd,
}: {
  label: string
  week: Week
  lectures: Lecture[]
  subjects: Subject[]
  actions: LectureActions
  onBack: () => void
  onAdd: () => void
}) {
  const now = new Date()
  const start = parseISODate(week.start)
  const doneCount = lectures.filter((lecture) =>
    lecture.doneDates.includes(toISODate(addDays(start, dayOffset(lecture.day)))),
  ).length
  const percent = lectures.length ? Math.round((doneCount / lectures.length) * 100) : 0

  return (
    <>
      <TopBar title={label} subtitle={weekRangeText(start)} onBack={onBack} />
      <main className="px-5 pb-10">
        <section className={`${CARD} p-5`}>
          <p className="text-[15px] font-bold text-[#17213A]">
            أنهيتي {doneCount} من {lectures.length} محاضرات
          </p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E8ECF5]">
            <div className="h-full rounded-full bg-[#2B4ACB]" style={{ width: `${percent}%` }} />
          </div>
        </section>

        <button onClick={onAdd} className={`mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}>
          <Icon name="plus" size={19} />
          إضافة محاضرة
        </button>

        {lectures.length === 0 ? (
          <div className="mt-5 rounded-[24px] bg-white shadow-[0_9px_20px_rgba(30,42,85,0.07)]">
            <EmptyState icon="calendar" title="لا توجد محاضرات في هذا الأسبوع" message="أضيفي محاضراتك وبتظهر هنا حسب أيامها" />
          </div>
        ) : (
          WEEK_ORDER.map((dayValue) => {
            const items = lectures
              .filter((lecture) => lecture.day === dayValue)
              .sort((a, b) => a.time.localeCompare(b.time))
            if (items.length === 0) return null
            const date = addDays(start, dayOffset(dayValue))
            return (
              <section key={dayValue} className="mt-6">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-[16px] font-bold text-[#17213A]">{DAY_NAMES[dayValue]}</h2>
                  <span className="text-[13px] font-semibold text-[#8A93A6]">{date.getDate()}</span>
                </div>
                <div className="space-y-3">
                  {items.map((lecture) => (
                    <LectureCard
                      key={lecture.id}
                      lecture={lecture}
                      subject={subjects.find((item) => item.id === lecture.subjectId)}
                      date={date}
                      now={now}
                      back="week"
                      actions={actions}
                    />
                  ))}
                </div>
              </section>
            )
          })
        )}
      </main>
    </>
  )
}

function LectureDetail({
  lecture,
  subject,
  onBack,
  actions,
}: {
  lecture: Lecture
  subject?: Subject
  onBack: () => void
  actions: LectureActions
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <>
      <TopBar title="تفاصيل المحاضرة" onBack={onBack} />
      <main className="px-5 pb-10">
        <section className={`${CARD} p-5`}>
          <h2 className="text-[20px] font-bold text-[#17213A]">{lecture.title}</h2>
          <div className="mt-4">
            <DetailRow label="المادة">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subject?.color ?? '#8A93A6' }} />
                {subject ? subject.name : 'المادة محذوفة'}
              </span>
            </DetailRow>
            <DetailRow label="اليوم">{DAY_NAMES[lecture.day]}</DetailRow>
            <DetailRow label="الوقت">{formatTime(lecture.time)}</DetailRow>
            <DetailRow label="التكرار">أسبوعياً</DetailRow>
          </div>
          {lecture.note && (
            <div className="mt-4 rounded-[14px] bg-[#F7F8FB] p-3">
              <p className="text-[13px] font-bold text-[#8A93A6]">ملاحظة</p>
              <p className="mt-1 text-[14px] leading-6 text-[#17213A]">{lecture.note}</p>
            </div>
          )}
        </section>
        <a
          href={lecture.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 flex h-14 w-full items-center justify-center rounded-[18px] text-[16px] font-bold ${PRIMARY_BTN}`}
        >
          فتح الرابط
        </a>
        <button onClick={() => actions.edit(lecture.id, 'lectureDetail')} className="mt-3 h-12 w-full rounded-[16px] bg-[#EEF1FF] text-[15px] font-bold text-[#2B4ACB]">
          تعديل المحاضرة
        </button>
        {confirming ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={() => { actions.remove(lecture.id); onBack() }} className="h-12 rounded-[16px] bg-[#C9425A] text-[15px] font-bold text-white">تأكيد الحذف</button>
            <button onClick={() => setConfirming(false)} className="h-12 rounded-[16px] bg-[#F3F5FA] text-[15px] font-bold text-[#5D6780]">إلغاء</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className="mt-3 h-12 w-full rounded-[16px] bg-[#FFF7F8] text-[15px] font-bold text-[#C9425A]">
            حذف المحاضرة
          </button>
        )}
      </main>
    </>
  )
}

function Account({ goTo }: { goTo: (screen: Screen) => void }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('طالبة جامعية')
  const [email, setEmail] = useState('student@example.com')

  return (
    <>
      <TopBar title="حسابي" subtitle="معلوماتك الشخصية" onBack={() => goTo('home')} />
      <main className="px-5 pb-10">
        <section className="rounded-[26px] bg-white px-5 py-6 text-center shadow-[0_6px_24px_rgba(29,44,84,0.055)]">
          <div className="mx-auto grid h-[78px] w-[78px] place-items-center rounded-[26px] bg-[#E9EDFF] text-[#2B4ACB]">
            <Icon name="user" size={35} strokeWidth={1.65} />
          </div>
          <div className="mt-5 space-y-3 text-right">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-bold text-[#7A8499]">الاسم</span>
              <input
                value={name}
                readOnly={!editing}
                onChange={(event) => setName(event.target.value)}
                className={`h-12 w-full rounded-[14px] px-4 text-[15px] font-bold text-[#17213A] outline-none ${
                  editing ? 'border border-[#DDE2EC] bg-[#F8F9FC] focus:border-[#2B4ACB]' : 'bg-[#F5F6FA]'
                }`}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-bold text-[#7A8499]">
                البريد الإلكتروني
              </span>
              <input
                dir="ltr"
                type="email"
                value={email}
                readOnly={!editing}
                onChange={(event) => setEmail(event.target.value)}
                className={`h-12 w-full rounded-[14px] px-4 text-left text-[15px] font-medium text-[#17213A] outline-none ${
                  editing ? 'border border-[#DDE2EC] bg-[#F8F9FC] focus:border-[#2B4ACB]' : 'bg-[#F5F6FA]'
                }`}
              />
            </label>
          </div>
          <button
            onClick={() => setEditing((value) => !value)}
            className="mt-5 rounded-xl bg-[#EEF1FF] px-5 py-2.5 text-[14px] font-bold text-[#2B4ACB]"
          >
            {editing ? 'حفظ التعديلات' : 'تعديل المعلومات'}
          </button>
        </section>

        <button
          onClick={() => goTo('welcome')}
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-[16px] border border-[#F1D8DD] bg-[#FFF7F8] text-[15px] font-bold text-[#C9425A]"
        >
          <Icon name="logout" size={19} />
          تسجيل الخروج
        </button>
      </main>
    </>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [subjects, setSubjects] = usePersistentState<Subject[]>('subjects', [])
  const [tasks, setTasks] = usePersistentState<StudyTask[]>('tasks', [])
  const [summaries, setSummaries] = usePersistentState<SummaryFile[]>('summaries', [])
  const [lectures, setLectures] = usePersistentState<Lecture[]>('lectures', [])
  const [weeks, setWeeks] = usePersistentState<Week[]>('weeks', [])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailBack, setDetailBack] = useState<Screen>('home')
  const [formReturn, setFormReturn] = useState<Screen>('schedule')
  const [formAddBack, setFormAddBack] = useState<Screen>('schedule')
  const [notice, setNotice] = useState('')

  // تجهيز الأسابيع: إنشاء الأسبوع الحالي والأسابيع الناقصة، وحذف الأسابيع الأقدم من 30 يوماً
  useEffect(() => {
    const today = startOfSaturdayWeek(new Date())
    let list: Week[] = [...weeks]
    if (list.length === 0) {
      list = [{ id: crypto.randomUUID(), start: toISODate(today) }]
    } else {
      const latest = list.reduce((max, week) => (week.start > max ? week.start : max), list[0].start)
      let cursor = parseISODate(latest)
      while (cursor < today) {
        cursor = addDays(cursor, 7)
        list.push({ id: crypto.randomUUID(), start: toISODate(cursor) })
      }
    }
    const cutoff = addDays(new Date(), -30)
    const expired = list.filter((week) => addDays(parseISODate(week.start), 7) < cutoff)
    if (expired.length > 0) {
      const expiredDates = new Set<string>()
      expired.forEach((week) => {
        const start = parseISODate(week.start)
        for (let i = 0; i < 7; i++) expiredDates.add(toISODate(addDays(start, i)))
      })
      setLectures((current) =>
        current.map((lecture) => ({
          ...lecture,
          doneDates: lecture.doneDates.filter((date) => !expiredDates.has(date)),
        })),
      )
      setNotice('تم حذف الأسابيع الأقدم من 30 يوماً')
    }
    list = list.filter((week) => !expired.includes(week)).sort((a, b) => a.start.localeCompare(b.start))
    setWeeks(list)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const orderedWeeks = [...weeks].sort((a, b) => a.start.localeCompare(b.start))
  const selectedTask = tasks.find((task) => task.id === selectedId)
  const selectedLecture = lectures.find((lecture) => lecture.id === selectedId)
  const selectedSubject = subjects.find((subject) => subject.id === selectedId)
  const selectedWeekIndex = orderedWeeks.findIndex((week) => week.id === selectedId)
  const selectedWeek = orderedWeeks[selectedWeekIndex]

  const taskActions: TaskActions = {
    toggle: (id) => setTasks((current) => current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))),
    open: (id, back) => {
      setSelectedId(id)
      setDetailBack(back)
      setScreen('taskDetail')
    },
    edit: (id, back) => {
      setSelectedId(id)
      setFormReturn(back)
      setScreen('editTask')
    },
    remove: (id) => setTasks((current) => current.filter((task) => task.id !== id)),
  }

  const lectureActions: LectureActions = {
    open: (id, back) => {
      setSelectedId(id)
      setDetailBack(back)
      setScreen('lectureDetail')
    },
    edit: (id, back) => {
      setSelectedId(id)
      setFormReturn(back)
      setScreen('editLecture')
    },
    remove: (id) => setLectures((current) => current.filter((lecture) => lecture.id !== id)),
    toggleDone: (id, iso) =>
      setLectures((current) =>
        current.map((lecture) =>
          lecture.id !== id
            ? lecture
            : {
                ...lecture,
                doneDates: lecture.doneDates.includes(iso)
                  ? lecture.doneDates.filter((date) => date !== iso)
                  : [...lecture.doneDates, iso],
              },
        ),
      ),
  }

  return (
    <div className="mx-auto h-dvh w-full max-w-[390px] overflow-hidden bg-[#F3F5FA] sm:h-[844px]">
      <div
        dir="rtl"
        className="flex h-full w-full flex-col overflow-x-hidden overflow-y-auto bg-[#F3F5FA] text-[#17213A]"
        style={{ color: COLORS.text }}
      >
        <div className="flex-1">
          {screen === 'welcome' && <Welcome goTo={setScreen} />}
          {screen === 'login' && <Login goTo={setScreen} />}
          {screen === 'verification' && <Verification goTo={setScreen} />}
          {screen === 'home' && (
            <Home
              goTo={setScreen}
              subjects={subjects}
              tasks={tasks}
              lectures={lectures}
              actions={taskActions}
              onOpenLecture={(id) => lectureActions.open(id, 'home')}
            />
          )}
          {screen === 'tasks' && <Tasks goTo={setScreen} subjects={subjects} tasks={tasks} actions={taskActions} />}
          {screen === 'taskDetail' && selectedTask && (
            <TaskDetail
              task={selectedTask}
              subject={subjects.find((subject) => subject.id === selectedTask.subjectId)}
              onBack={() => setScreen(detailBack)}
              actions={taskActions}
            />
          )}
          {screen === 'add' && (
            <TaskForm
              title="إضافة مهمة"
              subtitle="خطوة صغيرة تصنع فرقًا كبيرًا"
              subjects={subjects}
              onBack={() => setScreen('tasks')}
              onSave={(task) => {
                setTasks((current) => [...current, { ...task, id: crypto.randomUUID(), done: false }])
                setScreen('tasks')
              }}
            />
          )}
          {screen === 'editTask' && selectedTask && (
            <TaskForm
              title="تعديل المهمة"
              subtitle="عدّلي بيانات المهمة"
              subjects={subjects}
              initial={selectedTask}
              onBack={() => setScreen(formReturn)}
              onSave={(task) => {
                setTasks((current) => current.map((item) => (item.id === selectedTask.id ? { ...item, ...task } : item)))
                setScreen(formReturn)
              }}
            />
          )}
          {screen === 'courses' && (
            <Courses
              goTo={setScreen}
              subjects={subjects}
              onEdit={(id) => {
                setSelectedId(id)
                setScreen('editSubject')
              }}
              onDelete={(id) => setSubjects((current) => current.filter((subject) => subject.id !== id))}
            />
          )}
          {screen === 'addSubject' && (
            <SubjectForm
              title="إضافة مادة"
              subtitle="أضيفي مادة جديدة إلى خطتك الدراسية"
              onBack={() => setScreen('courses')}
              onSave={(subject) => {
                setSubjects((current) => [...current, { ...subject, id: crypto.randomUUID() }])
                setScreen('courses')
              }}
            />
          )}
          {screen === 'editSubject' && selectedSubject && (
            <SubjectForm
              title="تعديل المادة"
              subtitle="عدّلي اسم المادة أو لونها"
              initial={selectedSubject}
              onBack={() => setScreen('courses')}
              onSave={(subject) => {
                setSubjects((current) => current.map((item) => (item.id === selectedSubject.id ? { ...item, ...subject } : item)))
                setScreen('courses')
              }}
            />
          )}
          {screen === 'summaries' && (
            <Summaries
              goTo={setScreen}
              subjects={subjects}
              summaries={summaries}
              onOpenSubject={(id) => {
                setSelectedId(id)
                setScreen('summarySubject')
              }}
            />
          )}
          {screen === 'summaryAdd' && (
            <SummaryAdd
              goTo={setScreen}
              subjects={subjects}
              onUpload={async (summary, file) => {
                const id = crypto.randomUUID()
                await saveFile(id, file)
                setSummaries((current) => [...current, { ...summary, id }])
                setScreen('summaries')
              }}
            />
          )}
          {screen === 'summarySubject' && selectedSubject && (
            <SummarySubject
              goTo={setScreen}
              subject={selectedSubject}
              summaries={summaries.filter((summary) => summary.subjectId === selectedSubject.id)}
              onOpen={async (summary) => {
                const file = await loadFile(summary.id)
                if (!file) return
                const url = URL.createObjectURL(file)
                window.open(url, '_blank')
                window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
              }}
              onDelete={async (summary) => {
                setSummaries((current) => current.filter((item) => item.id !== summary.id))
                await deleteFile(summary.id)
              }}
            />
          )}
          {screen === 'schedule' && (
            <Schedule
              goTo={setScreen}
              lectures={lectures}
              subjects={subjects}
              weeks={orderedWeeks}
              notice={notice}
              actions={lectureActions}
              onAdd={() => {
                setFormAddBack('schedule')
                setScreen('addLecture')
              }}
              onOpenWeek={(id) => {
                setSelectedId(id)
                setScreen('week')
              }}
              onAddWeek={() => {
                const last = orderedWeeks[orderedWeeks.length - 1]
                const start = last ? addDays(parseISODate(last.start), 7) : startOfSaturdayWeek(new Date())
                setWeeks((current) => [...current, { id: crypto.randomUUID(), start: toISODate(start) }])
              }}
            />
          )}
          {screen === 'week' && selectedWeek && (
            <WeekPage
              label={weekLabel(selectedWeekIndex)}
              week={selectedWeek}
              lectures={lectures}
              subjects={subjects}
              actions={lectureActions}
              onBack={() => setScreen('schedule')}
              onAdd={() => {
                setFormAddBack('week')
                setScreen('addLecture')
              }}
            />
          )}
          {screen === 'addLecture' && (
            <LectureForm
              title="إضافة محاضرة"
              subtitle="حطي المحاضرة مع رابطها، وبتتكرر كل أسبوع في اليوم اللي تختارينه"
              subjects={subjects}
              onBack={() => setScreen(formAddBack)}
              onSave={(lecture) => {
                setLectures((current) => [...current, { ...lecture, id: crypto.randomUUID(), doneDates: [] }])
                setScreen(formAddBack)
              }}
            />
          )}
          {screen === 'editLecture' && selectedLecture && (
            <LectureForm
              title="تعديل المحاضرة"
              subtitle="عدّلي بيانات المحاضرة"
              subjects={subjects}
              initial={selectedLecture}
              onBack={() => setScreen(formReturn)}
              onSave={(lecture) => {
                setLectures((current) => current.map((item) => (item.id === selectedLecture.id ? { ...item, ...lecture } : item)))
                setScreen(formReturn)
              }}
            />
          )}
          {screen === 'lectureDetail' && selectedLecture && (
            <LectureDetail
              lecture={selectedLecture}
              subject={subjects.find((subject) => subject.id === selectedLecture.subjectId)}
              onBack={() => setScreen(detailBack)}
              actions={lectureActions}
            />
          )}
          {screen === 'account' && <Account goTo={setScreen} />}
        </div>
      </div>
    </div>
  )
}

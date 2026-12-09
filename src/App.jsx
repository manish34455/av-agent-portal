import { useState, useEffect } from 'react'
import * as I from 'lucide-react'
import { WIZ, LEADS, FOLLOW, COMM, TX, ST, CAPS, CAP_ST, fm, badge } from './data'

const Ic = ({ n, ...p }) => { const C = I[n]; return C ? <C {...p} /> : null }
const MENU = [
  ['Overview', [['dash', 'Dashboard', 'LayoutDashboard']]],
  ['Leads & Applications', [['leads', 'My Leads', 'Briefcase'], ['caps', 'Captured Leads', 'Inbox'], ['new', 'New Application', 'FilePlus2'], ['follow', 'Follow-ups', 'CalendarClock']]],
  ['Tools', [['tools', 'CIBIL & EMI Tools', 'Calculator']]],
  ['Earnings', [['comm', 'My Commissions', 'Award'], ['wallet', 'Wallet', 'Wallet']]],
  ['Account', [['profile', 'My Profile & KYC', 'UserCheck']]],
]
const ALL = MENU.flatMap(g => g[1])
const SC = { blue: ['border-l-blue-600', 'text-blue-600'], cyan: ['border-l-cyan-600', 'text-cyan-600'], emerald: ['border-l-emerald-600', 'text-emerald-600'], amber: ['border-l-amber-500', 'text-amber-500'] }
const card = 'rounded-xl border border-gray-100 bg-white shadow-sm'
const btn = 'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors'
const inp = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-normal text-gray-800 outline-none focus:border-purple-400'
const CIBIL = { l: 'Check CIBIL Score', svc: 'CIBIL Report', cost: 45, fields: [['Customer name', 'Gurpreet Singh'], ['PAN', 'ABCPS1234K']], steps: ['Validating PAN', 'Requesting credit bureau', 'Parsing score and accounts', 'Report ready'], result: [['CIBIL score', '742'], ['Active accounts', '4'], ['Overdue', 'None']] }

const Badge = ({ s }) => <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge(s)}`}>{s}</span>
const SRC = { self: 'Self Submitted', chatbot: 'Online Chatbot', call: 'Call Captured' }
const SRCC = { self: 'bg-gray-100 text-gray-600 border-gray-200', chatbot: 'bg-violet-50 text-violet-700 border-violet-200', call: 'bg-cyan-50 text-cyan-700 border-cyan-200' }
const Src = ({ s }) => <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SRCC[s]}`}>{s === 'chatbot' ? <I.Bot size={12} /> : s === 'call' ? <I.PhoneIncoming size={12} /> : <I.PenLine size={12} />}{SRC[s]}</span>
const mask = m => m.slice(0, 6) + 'XXXXX' + m.slice(-3)
const Hd = ({ ic, t, s, children }) => (
  <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg">
    <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg"><Ic n={ic} size={26} /></div><div><h1 className="text-2xl font-black tracking-tight">{t}</h1><p className="mt-1 text-sm text-slate-300">{s}</p></div></div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  </div>
)
const Stats = ({ s }) => (
  <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{s.map(([l, v, c]) => <div key={l} className={`${card} border-l-4 p-5 ${SC[c][0]}`}><span className="text-xs font-bold uppercase tracking-wider text-gray-400">{l}</span><h3 className={`mt-1 text-2xl font-bold ${SC[c][1]}`}>{v}</h3></div>)}</div>
)
const Tbl = ({ cols, rows, b = [], money = [] }) => (
  <div className={`${card} overflow-x-auto`}><table className="w-full min-w-[640px] text-left text-sm"><thead><tr className="border-b border-gray-200 bg-gray-50/70 text-xs font-semibold uppercase tracking-wider text-gray-400">{cols.map(c => <th key={c} className="px-4 py-3">{c}</th>)}</tr></thead>
    <tbody className="divide-y divide-gray-100">{rows.map((r, i) => <tr key={i} className="hover:bg-purple-50/40">{r.map((v, j) => <td key={j} className={`whitespace-nowrap px-4 py-3.5 ${j < 2 ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{b.includes(j) ? <Badge s={v} /> : money.includes(j) ? <b>{fm(v)}</b> : v}</td>)}</tr>)}</tbody></table></div>
)

function Run({ a, ctx, onClose }) {
  const [st, setSt] = useState(-1), n = a.steps.length
  useEffect(() => {
    if (st >= 0 && st < n) { const t = setTimeout(() => setSt(st + 1), 750); return () => clearTimeout(t) }
    if (st === n) ctx.charge(a.svc, a.cost)
  }, [st])
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">{a.l}</h3>{(st < 0 || st === n) && <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><I.X size={18} /></button>}</div>
      {st < 0 ? <>{a.fields.map(([l, v]) => <label key={l} className="mb-3 block text-xs font-semibold text-gray-500">{l}<input defaultValue={v} className={inp} /></label>)}<p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">{fm(a.cost)} will be deducted from your wallet. Balance: {fm(ctx.wal)}</p><button onClick={() => setSt(0)} className={`${btn} w-full justify-center bg-slate-900 text-white`}>Run now</button></> : <>
        <ul className="space-y-3">{a.steps.map((s, i) => <li key={s} className={`flex items-center gap-3 text-sm ${i > st ? 'text-gray-300' : ''}`}>{i < st ? <I.CheckCircle2 size={18} className="text-emerald-500" /> : i === st ? <I.Loader2 size={18} className="animate-spin text-purple-600" /> : <I.Circle size={18} />}{s}</li>)}</ul>
        {st === n && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="mb-2 text-sm font-bold text-emerald-800">Completed</p>{a.result.map(([k, v]) => <div key={k} className="flex justify-between py-1 text-sm"><span className="text-emerald-900/70">{k}</span><b className="text-emerald-900">{v}</b></div>)}<button onClick={onClose} className={`${btn} mt-3 w-full justify-center bg-emerald-600 text-white`}>Done</button></div>}</>}
    </div></div>
  )
}

const Stepper = ({ steps, i }) => (
  <div className="mb-6 flex items-center overflow-x-auto pb-2">{steps.map((s, k) => <div key={s.t} className="flex items-center"><div className="flex items-center gap-2"><span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${k < i ? 'bg-emerald-500 text-white' : k === i ? 'bg-slate-900 text-white' : 'bg-gray-200 text-gray-500'}`}>{k < i ? <I.Check size={15} /> : k + 1}</span><span className={`whitespace-nowrap text-sm font-semibold ${k === i ? 'text-gray-900' : 'text-gray-400'}`}>{s.t}</span></div>{k < steps.length - 1 && <span className={`mx-3 h-0.5 w-8 ${k < i ? 'bg-emerald-400' : 'bg-gray-200'}`} />}</div>)}</div>
)
const SAMPLE = { t: 'Gurpreet Singh', tel: '9876543210', email: 'gurpreet@example.com', pan: 'ABCPS1234K', date: '1996-05-14', n: '500000' }

function Wizard({ w, ctx, onExit, pf }) {
  const [d, setD] = useState(pf?.pre || {}), [i, setI] = useState(0), [done, setDone] = useState(null), [chk, setChk] = useState(false)
  const steps = [...w.steps(d), { t: 'Review & Submit', rv: 1 }]
  const k = Math.min(i, steps.length - 1), S = steps[k]
  const set = (key, v) => setD(p => ({ ...p, [key]: v }))
  const fill = () => { const o = {}; (S.f || []).forEach(([key, l, t, op]) => { o[key] = t === 'f' ? l + '.pdf' : t === 's' ? op[0] : /name|^cn$|^sn$|^po$|^r\dn$|^rn$|^bn$/.test(key) ? 'Gurpreet Singh' : t === 't' ? 'Sample ' + l.toLowerCase() : SAMPLE[t] }); setD(p => ({ ...p, ...o })); }
  const miss = (S.f || []).filter(([key, , , , r]) => r && !d[key]).length
  const gate = S.gate?.(d) || (S.cibil && !d.score ? 'Run the co-applicant CIBIL check to continue.' : S.cibil && d.score < 690 ? `Score ${d.score} is below the required 690. Add a different co-applicant to continue.` : null)
  const check = () => { setChk(true); setTimeout(() => { setChk(false); set('score', /X$/i.test(d.cpan || '') ? 640 : 742); ctx.charge('CIBIL Report', 45) }, 900) }
  const submit = () => { const id = ctx.addLead(w, d, pf); setDone(id) }
  if (done) return (
    <div className={`${card} mx-auto max-w-lg p-8 text-center`}><div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><I.CheckCircle2 size={34} /></div>
      <h2 className="text-2xl font-black">Application submitted</h2><p className="mt-1 text-gray-500">{w.t} · <b>{done}</b></p>
      <ol className="my-6 space-y-2 text-left text-sm">{['Manager reviews your documents', 'Application is matched and sent to the banker', 'You get the banker reply here and on WhatsApp', 'Sanction and disbursal update your commission'].map((x, n) => <li key={x} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-700">{n + 1}</span>{x}</li>)}</ol>
      <div className="flex gap-2"><button onClick={() => ctx.go('leads')} className={`${btn} flex-1 justify-center bg-slate-900 text-white`}>Track in My Leads</button><button onClick={onExit} className={`${btn} flex-1 justify-center border border-gray-200`}>New application</button></div></div>
  )
  return (
    <>
      <Hd ic={w.ic} t={w.t} s={w.d}><button onClick={onExit} className={`${btn} bg-white/10 text-white hover:bg-white/20`}><I.ArrowLeft size={16} />All loan types</button></Hd>
      {pf && <div className="mb-4 flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-800"><I.Sparkles size={16} /><span>Pre-filled from <b>{SRC[pf.src]}</b> lead <b>{pf.capId}</b>. Check the details and complete the remaining steps.</span></div>}
      <div className={`${card} p-6`}><Stepper steps={steps} i={k} />
        <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">{S.t}</h3>{!S.rv && <button onClick={fill} className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-100">Fill sample data</button>}</div>
        {S.rv ? <dl className="grid gap-x-8 sm:grid-cols-2">{steps.filter(s => s.f).flatMap(s => s.f).map(([key, l, t]) => <div key={key} className="flex justify-between gap-4 border-b border-gray-100 py-2 text-sm"><dt className="text-gray-500">{l}</dt><dd className="text-right font-semibold">{t === 'f' ? (d[key] ? <span className="text-emerald-600">✓ Uploaded</span> : <span className="text-gray-300">—</span>) : d[key] || <span className="text-gray-300">—</span>}</dd></div>)}</dl> :
          <div className="grid gap-4 sm:grid-cols-2">{S.f.map(([key, l, t, op, r]) => t === 'f' ? (
            <button key={key} onClick={() => set(key, l + '.pdf')} className={`flex items-center justify-between rounded-lg border border-dashed px-3 py-3 text-left text-sm ${d[key] ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-gray-300 text-gray-500 hover:bg-gray-50'}`}><span>{l}{r && ' *'}</span>{d[key] ? <I.CheckCircle2 size={18} /> : <span className="flex items-center gap-1 text-xs font-semibold"><I.Upload size={14} />Upload</span>}</button>
          ) : (
            <label key={key} className="block text-xs font-semibold text-gray-500">{l}{r && ' *'}
              {t === 's' ? <select value={d[key] || ''} onChange={e => set(key, e.target.value)} className={inp}><option value="">Select…</option>{op.map(o => <option key={o}>{o}</option>)}</select> : <input type={t === 'date' ? 'date' : 'text'} value={d[key] || ''} onChange={e => set(key, e.target.value)} className={inp} />}
            </label>))}</div>}
        {S.cibil && <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm"><button disabled={!d.cpan || chk} onClick={check} className={`${btn} bg-slate-900 text-white disabled:opacity-40`}>{chk ? <I.Loader2 size={16} className="animate-spin" /> : <I.ShieldCheck size={16} />}Check co-applicant CIBIL (₹45)</button>{d.score && <Badge s={d.score >= 690 ? `Score ${d.score} · Good` : `Score ${d.score} · Low`} />}<span className="text-xs text-gray-400">Demo tip: a PAN ending in X returns a low score.</span></div>}
        {gate && <p className="mt-5 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><I.AlertTriangle size={18} className="shrink-0" />{gate}</p>}
        <div className="mt-6 flex justify-between border-t border-gray-100 pt-4">
          <button disabled={k === 0} onClick={() => setI(k - 1)} className={`${btn} border border-gray-200 disabled:opacity-40`}>Back</button>
          {S.rv ? <button onClick={submit} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>Submit application</button> : <button disabled={miss > 0 || !!gate} onClick={() => setI(k + 1)} className={`${btn} bg-slate-900 text-white disabled:opacity-40`}>{miss > 0 ? `${miss} required field${miss > 1 ? 's' : ''} left` : 'Next step'}</button>}
        </div>
      </div>
    </>
  )
}

function NewApp({ ctx }) {
  const [w, setW] = useState(ctx.pf?.k || null)
  if (w) return <Wizard w={WIZ[w]} ctx={ctx} pf={ctx.pf} onExit={() => { setW(null); ctx.setPf(null) }} />
  return (
    <>
      <Hd ic="FilePlus2" t="New Application" s="Pick a loan product. Each form follows the same steps your bank partners expect." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(WIZ).map(([k, x]) => <button key={k} onClick={() => setW(k)} className={`${card} p-6 text-left transition hover:-translate-y-0.5 hover:shadow-md`}><div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${x.c}`}><Ic n={x.ic} size={24} /></div><h3 className="text-lg font-bold">{x.t}</h3><p className="mt-1 text-sm text-gray-500">{x.d}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-purple-700">Start application <I.ArrowRight size={15} /></span></button>)}</div>
    </>
  )
}

function Leads({ ctx }) {
  const TABS = ['All', 'Personal Loan', 'Business Loan', 'Education', 'Home / LAP', 'Mudra'], KEY = [null, 'pl', 'bl', 'edu', 'home', 'mud']
  const [t, setT] = useState(0), [q, setQ] = useState(''), [sel, setSel] = useState(null), [sf, setSf] = useState('all')
  const rows = ctx.leads.filter(l => (!KEY[t] || l.w === KEY[t]) && (sf === 'all' || l.src === sf) && Object.values(l).join(' ').toLowerCase().includes(q.toLowerCase()))
  const L = ctx.leads.find(l => l.id === sel), status = l => l.back ? 'Sent Back' : ST[l.stage]
  return (
    <>
      <Hd ic="Briefcase" t="My Leads" s="Every application you have submitted, with live status from the manager and banker.">
        <button onClick={() => ctx.go('new')} className={`${btn} bg-white text-slate-900 hover:bg-slate-100`}><I.Plus size={16} />New Application</button></Hd>
      <Stats s={[['My Leads', ctx.leads.length, 'blue'], ['In Process', ctx.leads.filter(l => l.stage < 3 && !l.back).length, 'amber'], ['Sanctioned', ctx.leads.filter(l => l.stage === 3).length, 'emerald'], ['Disbursed', ctx.leads.filter(l => l.stage === 4).length, 'cyan']]} />
      <div className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="flex flex-wrap gap-1">{TABS.map((x, i) => <button key={x} onClick={() => setT(i)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${i === t ? 'bg-slate-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>{x}</button>)}</div>
          <select value={sf} onChange={e => setSf(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium outline-none"><option value="all">All sources</option>{Object.entries(SRC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <div className="relative"><I.Search size={15} className="absolute left-3 top-2.5 text-gray-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, ID, bank…" className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-purple-400 sm:w-64" /></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="bg-gray-50/70 text-xs font-semibold uppercase tracking-wider text-gray-400">{['Application', 'Customer', 'Product · Bank', 'Amount', 'Source', 'Status', 'Date'].map(c => <th key={c} className="px-4 py-3">{c}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100">{rows.map(l => <tr key={l.id} onClick={() => setSel(l.id)} className="cursor-pointer hover:bg-purple-50/40"><td className="px-4 py-3.5 font-mono text-xs text-gray-500">{l.id}</td><td className="px-4 py-3.5"><b>{l.name}</b><p className="text-xs text-gray-400">{l.mobile}</p></td><td className="px-4 py-3.5 text-gray-600">{l.prod} · {l.bank}</td><td className="px-4 py-3.5 font-bold">{fm(l.amt)}</td><td className="px-4 py-3.5"><Src s={l.src} /></td><td className="px-4 py-3.5"><Badge s={status(l)} /></td><td className="px-4 py-3.5 text-gray-500">{l.date}</td></tr>)}
            {!rows.length && <tr><td colSpan={7} className="py-10 text-center text-gray-400">No leads match</td></tr>}</tbody></table></div>
      </div>
      {L && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm" onClick={() => setSel(null)}><aside onClick={e => e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-start justify-between"><div><h3 className="text-lg font-bold">{L.name}</h3><p className="text-xs text-gray-400">{L.id} · {L.prod}</p></div><button onClick={() => setSel(null)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><I.X size={18} /></button></div>
        <ol className="my-5 space-y-3">{ST.map((s, i) => <li key={s} className="flex items-center gap-3 text-sm"><span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i <= L.stage ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'}`}>{i <= L.stage ? <I.Check size={13} /> : i + 1}</span><span className={i <= L.stage ? 'font-semibold' : 'text-gray-400'}>{s}</span>{i === L.stage && <Badge s={status(L)} />}</li>)}</ol>
        {L.back && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm"><p className="mb-1 font-bold text-red-700">Sent back for correction</p><p className="text-red-700/80">{L.note}</p><button onClick={() => { ctx.upd(L.id, { back: false, stage: 1, note: '' }); ctx.toast('Re-uploaded and resubmitted for review') }} className={`${btn} mt-3 bg-red-600 text-white hover:bg-red-700`}><I.Upload size={15} />Re-upload and resubmit</button></div>}
        <dl>{[['Source', SRC[L.src]], ['Mobile', L.mobile], ['Bank', L.bank], ['Loan amount', fm(L.amt)], ['Applied on', L.date]].map(([a, b]) => <div key={a} className="flex justify-between border-b border-gray-100 py-2.5 text-sm"><dt className="text-gray-500">{a}</dt><dd className="font-semibold">{b}</dd></div>)}</dl>
        {L.stage >= 2 && !L.back && <div className="mt-4 rounded-xl bg-violet-50 p-4 text-sm"><p className="mb-1 text-xs font-bold text-violet-700">Banker reply · {L.bank}</p>{L.stage >= 3 ? `Sanctioned ${fm(L.amt)} at 10.75% for 60 months. Sanction letter attached.` : 'Documents received. Credit appraisal in progress, reply expected within 24 hours.'}</div>}
        <div className="mt-5 grid grid-cols-3 gap-2">{[['MessageCircle', 'WhatsApp', 'Opening WhatsApp chat'], ['Phone', 'Call', 'Dialling customer…'], ['Upload', 'Add document', 'Document uploaded']].map(([ic, l, m]) => <button key={l} onClick={() => ctx.toast(m)} className="flex flex-col items-center gap-1 rounded-lg border border-gray-200 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"><Ic n={ic} size={18} />{l}</button>)}</div>
      </aside></div>}
    </>
  )
}

function Cap({ ctx }) {
  const [t, setT] = useState('chatbot'), [f, setF] = useState('All'), [sel, setSel] = useState(null), [rev, setRev] = useState({})
  const all = ctx.caps.filter(c => c.src === t), rows = all.filter(c => f === 'All' || c.status === f), C = ctx.caps.find(c => c.id === sel)
  const start = c => { ctx.setPf({ k: c.w, pre: c.pre, capId: c.id, src: c.src }); ctx.go('new') }
  const num = c => rev[c.id] ? c.mobile : mask(c.mobile)
  const act = c => c.status === 'Converted' ? <Badge s="Application created" /> : <button onClick={e => { e.stopPropagation(); start(c) }} className={`${btn} bg-slate-900 py-1.5 text-xs text-white hover:bg-slate-800`}>Start application</button>
  return (
    <>
      <Hd ic="Inbox" t="Captured Leads" s="Leads that came to you from the education chatbot and incoming calls. Start the application with details already filled." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">{[['chatbot', 'Online Chatbot', 'Students who chatted with the WhatsApp education bot and shared documents.', 'Bot'], ['call', 'Call Captured', 'Callers captured by the IVR and sales calls, with AI call summary.', 'PhoneIncoming']].map(([k, l, d, ic]) => <button key={k} onClick={() => { setT(k); setF('All') }} className={`${card} flex items-start gap-3 p-4 text-left ${t === k ? 'ring-2 ring-purple-500' : ''}`}><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${k === 'chatbot' ? 'bg-violet-50 text-violet-600' : 'bg-cyan-50 text-cyan-600'}`}><Ic n={ic} size={20} /></span><span><b>{l} <span className="text-gray-400">({ctx.caps.filter(c => c.src === k).length})</span></b><span className="block text-sm text-gray-500">{d}</span></span></button>)}</div>
      <Stats s={[['Total Captured', all.length, 'blue'], ['New (Not Updated)', all.filter(c => c.status === 'Not Updated').length, 'amber'], [t === 'chatbot' ? 'Docs Received' : 'Hot (Positive)', t === 'chatbot' ? all.filter(c => c.docs[0] > 0).length : all.filter(c => c.status === 'Positive').length, 'cyan'], ['Converted', all.filter(c => c.status === 'Converted').length, 'emerald']]} />
      <div className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/50 p-4"><Src s={t} /><select value={f} onChange={e => setF(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium outline-none"><option>All</option>{CAP_ST.map(x => <option key={x}>{x}</option>)}</select></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead><tr className="bg-gray-50/70 text-xs font-semibold uppercase tracking-wider text-gray-400">{['Applicant', t === 'chatbot' ? 'Course · Destination' : 'Loan type', t === 'chatbot' ? 'Documents' : 'Call', 'Captured', 'Interest status', 'Actions'].map(c => <th key={c} className="px-4 py-3">{c}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100">{rows.map(c => <tr key={c.id} onClick={() => setSel(c.id)} className="cursor-pointer hover:bg-purple-50/40">
            <td className="px-4 py-3.5"><b>{c.name}</b><p className="flex items-center gap-2 text-xs text-gray-400">{num(c)}{!rev[c.id] && <button onClick={e => { e.stopPropagation(); setRev(r => ({ ...r, [c.id]: 1 })); ctx.toast('Number revealed') }} className="font-semibold text-purple-700">Reveal</button>}</p></td>
            <td className="px-4 py-3.5 text-gray-600">{c.title}<p className="text-xs text-gray-400">{fm(c.amt)}</p></td>
            <td className="px-4 py-3.5">{t === 'chatbot' ? <div className="w-28"><div className="h-1.5 rounded-full bg-gray-100"><div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${c.docs[0] / c.docs[1] * 100}%` }} /></div><p className="mt-1 text-xs text-gray-500">{c.docs[0]} / {c.docs[1]} docs</p></div> : <span className="text-xs text-gray-500">{c.call.dur}<br />{c.call.time}</span>}</td>
            <td className="px-4 py-3.5 text-gray-500">{c.date}</td>
            <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}><select value={c.status} onChange={e => { ctx.updCap(c.id, { status: e.target.value }); ctx.toast('Interest status updated') }} className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none ${badge(c.status)}`}>{CAP_ST.map(x => <option key={x}>{x}</option>)}</select></td>
            <td className="px-4 py-3.5"><div className="flex items-center gap-2">{act(c)}<button onClick={e => { e.stopPropagation(); ctx.toast(t === 'call' ? 'Automated call started to ' + c.name : 'Dialling ' + c.name) }} className="rounded-lg bg-emerald-50 p-2 text-emerald-600" aria-label="Call"><I.Phone size={15} /></button><button onClick={e => { e.stopPropagation(); ctx.toast('WhatsApp chat opened') }} className="rounded-lg bg-blue-50 p-2 text-blue-600" aria-label="Chat"><I.MessageCircle size={15} /></button></div></td></tr>)}
            {!rows.length && <tr><td colSpan={6} className="py-10 text-center text-gray-400">No captured leads with this status</td></tr>}</tbody></table></div>
      </div>
      {C && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm" onClick={() => setSel(null)}><aside onClick={e => e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between"><div><h3 className="text-lg font-bold">{C.name}</h3><p className="text-xs text-gray-400">{C.id} · {C.title}</p></div><button onClick={() => setSel(null)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><I.X size={18} /></button></div>
        <div className="mb-4 flex gap-2"><Src s={C.src} /><Badge s={C.status} /></div>
        {C.chat ? <><h4 className="mb-2 text-sm font-bold text-gray-700">Chatbot conversation</h4><div className="space-y-2 rounded-xl bg-[#efeae2]/60 p-3">{C.chat.map(([d, x], i) => <div key={i} className={`flex ${d === 'me' ? 'justify-end' : ''}`}><p className={`max-w-[85%] rounded-xl px-3 py-2 text-sm shadow-sm ${d === 'me' ? 'bg-emerald-100' : 'bg-white'}`}>{x}</p></div>)}</div>
          <h4 className="mb-2 mt-5 text-sm font-bold text-gray-700">Documents shared ({C.docs[0]} / {C.docs[1]})</h4><div className="flex flex-wrap gap-2">{['Passport', 'Offer letter', 'Marksheets', 'Aadhaar', 'PAN', 'Co-applicant ITR'].map((x, i) => <span key={x} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${i < C.docs[0] ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-400'}`}>{i < C.docs[0] ? '✓ ' : ''}{x}</span>)}</div></>
          : <><h4 className="mb-2 text-sm font-bold text-gray-700">Call details</h4><div className="rounded-xl bg-cyan-50 p-4 text-sm"><p className="mb-1 flex justify-between text-cyan-900"><span>{C.call.time}</span><b>{C.call.dur}</b></p><p className="mb-1 mt-3 text-xs font-bold text-cyan-700">Call AI summary</p><p className="text-cyan-900/80">{C.call.sum}</p></div><button onClick={() => ctx.toast('Playing call recording')} className={`${btn} mt-3 border border-gray-200`}><I.Play size={15} />Play recording</button></>}
        <div className="mt-6 grid grid-cols-2 gap-2"><button onClick={() => ctx.toast(C.src === 'call' ? 'Automated call started' : 'Dialling ' + C.name)} className={`${btn} justify-center border border-gray-200`}><I.Phone size={15} />{C.src === 'call' ? 'Call lead' : 'Call'}</button><button onClick={() => ctx.toast('WhatsApp chat opened')} className={`${btn} justify-center border border-gray-200`}><I.MessageCircle size={15} />WhatsApp</button></div>
        {C.status !== 'Converted' && <button onClick={() => start(C)} className={`${btn} mt-3 w-full justify-center bg-slate-900 text-white hover:bg-slate-800`}>Start application with these details</button>}
      </aside></div>}
    </>
  )
}

function Dash({ ctx }) {
  return (
    <>
      <div className="mb-6 flex items-center justify-between"><h2 className="text-2xl font-extrabold tracking-tight text-slate-800">Welcome back, Simran</h2><span className="text-sm text-slate-500">09 Dec 2026</span></div>
      <Stats s={[['My Leads', ctx.leads.length, 'blue'], ['Sanctioned', ctx.leads.filter(l => l.stage === 3).length, 'emerald'], ['Commission earned', '₹42,300', 'amber'], ['Wallet', fm(ctx.wal), 'cyan']]} />
      {ctx.caps.some(c => c.status === 'Not Updated') && <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white"><I.Inbox size={20} /></span><div><p className="font-bold text-violet-900">{ctx.caps.filter(c => c.status === 'Not Updated').length} new leads captured for you</p><p className="text-sm text-violet-700">From the education chatbot and incoming calls. Follow up before they go cold.</p></div></div><button onClick={() => ctx.go('caps')} className={`${btn} bg-violet-600 text-white hover:bg-violet-700`}>Open captured leads</button></div>}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${card} p-5 lg:col-span-2`}><h3 className="mb-3 font-bold">Start a new application</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{Object.entries(WIZ).map(([k, x]) => <button key={k} onClick={() => ctx.go('new')} className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 p-4 text-center text-xs font-semibold hover:bg-gray-50"><span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white ${x.c}`}><Ic n={x.ic} size={20} /></span>{x.t}</button>)}</div></div>
        <div className={`${card} p-5`}><h3 className="mb-3 font-bold">December target</h3><p className="text-3xl font-black">₹18.4L <span className="text-sm font-medium text-gray-400">/ ₹25L</span></p><div className="mt-3 h-2.5 rounded-full bg-gray-100"><div className="h-2.5 rounded-full" style={{ width: '74%', background: ctx.brand.color }} /></div><p className="mt-2 text-xs text-gray-500">74% reached · 22 days left</p></div>
        <div className={`${card} p-5 lg:col-span-2`}><h3 className="mb-3 font-bold">Today's follow-ups</h3>{FOLLOW.filter(f => f[3] === 'Today').map(f => <div key={f[0]} className="flex items-center justify-between border-b border-gray-50 py-2.5 text-sm last:border-0"><div><b>{f[0]}</b><p className="text-xs text-gray-400">{f[2]}</p></div><div className="flex items-center gap-3"><Badge s={f[4]} /><button onClick={() => ctx.toast('Dialling ' + f[0])} className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><I.Phone size={15} /></button></div></div>)}</div>
        <div className={`${card} p-5`}><h3 className="mb-3 font-bold">Recent updates</h3>{ctx.leads.slice(0, 5).map(l => <p key={l.id} className="flex gap-2 py-1.5 text-sm text-gray-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-500" /><span><b>{l.name}</b> · {l.back ? 'Sent back' : ST[l.stage]}</span></p>)}</div>
      </div>
    </>
  )
}

function Tools({ ctx }) {
  const [p, setP] = useState(1000000), [r, setR] = useState(10.5), [y, setY] = useState(5)
  const m = r / 1200, n = y * 12, emi = Math.round(p * m * (1 + m) ** n / ((1 + m) ** n - 1))
  return (
    <>
      <Hd ic="Calculator" t="CIBIL & EMI Tools" s="Quick checks to qualify a customer before you start the application." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${card} p-6`}><h3 className="mb-4 font-bold">EMI calculator</h3>
          {[['Loan amount', p, setP, 100000, 10000000, 50000, fm(p)], ['Interest rate', r, setR, 6, 24, 0.25, r + '%'], ['Tenure', y, setY, 1, 30, 1, y + ' yrs']].map(([l, v, f, lo, hi, s, d]) => <label key={l} className="mb-4 block text-xs font-semibold text-gray-500"><span className="flex justify-between"><span>{l}</span><b className="text-gray-800">{d}</b></span><input type="range" min={lo} max={hi} step={s} value={v} onChange={e => f(+e.target.value)} className="mt-2 w-full accent-purple-600" /></label>)}
          <div className="grid grid-cols-3 gap-3 text-center">{[['Monthly EMI', fm(emi)], ['Total interest', fm(emi * n - p)], ['Total payable', fm(emi * n)]].map(([a, b]) => <div key={a} className="rounded-lg bg-gray-50 p-3"><p className="text-xs text-gray-500">{a}</p><b className="text-sm">{b}</b></div>)}</div></div>
        <div className={`${card} p-6`}><h3 className="mb-1 font-bold">CIBIL score check</h3><p className="mb-5 text-sm text-gray-500">Pull a live bureau report before you quote a loan. Charged from your wallet per check.</p><button onClick={() => ctx.run(CIBIL)} className={`${btn} bg-slate-900 text-white`}><I.ShieldCheck size={16} />Check CIBIL score · ₹45</button><p className="mt-4 text-xs text-gray-400">Wallet balance: {fm(ctx.wal)}</p></div>
      </div>
    </>
  )
}

function Wallet({ ctx }) {
  return (
    <>
      <Hd ic="Wallet" t="Wallet" s="Top up once. Every CIBIL pull and verification is deducted automatically." />
      <div className="mb-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-900 p-6 text-white"><p className="text-sm text-slate-300">Available balance</p><h2 className="mt-1 text-4xl font-black">{fm(ctx.wal)}</h2><div className="mt-5 flex gap-2">{[2000, 5000, 10000].map(v => <button key={v} onClick={() => ctx.fund(v)} className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-semibold hover:bg-white/25">+ {fm(v)}</button>)}</div></div>
      <Tbl cols={['Txn ID', 'Service', 'Date', 'Amount']} rows={ctx.txs.map(t => [t.id, t.svc, t.date, (t.amt > 0 ? '+' : '−') + fm(Math.abs(t.amt))])} />
    </>
  )
}

function Profile({ ctx }) {
  return (
    <>
      <Hd ic="UserCheck" t="My Profile & KYC" s="Your onboarding status with the agency." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${card} p-6`}><div className="mb-5 flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-black text-white" style={{ background: ctx.brand.color }}>S</div><div><h3 className="text-lg font-bold">Simran Kaur</h3><p className="text-sm text-gray-500">Agent ID AG-2031 · Ludhiana</p></div></div>
          {[['Mobile', '+91 98765 43210'], ['Email', 'simran@example.com'], ['Reporting to', 'Rohit Verma (Sales Manager)'], ['Services', 'Loans + Credit Report']].map(([a, b]) => <div key={a} className="flex justify-between border-b border-gray-100 py-2.5 text-sm"><span className="text-gray-500">{a}</span><b>{b}</b></div>)}</div>
        <div className={`${card} p-6`}><h3 className="mb-4 font-bold">Verification</h3>{[['Aadhaar eSign', 'Verified'], ['PAN', 'Verified'], ['Bank account', 'Verified'], ['Agent agreement', 'Signed']].map(([a, b]) => <div key={a} className="flex items-center justify-between border-b border-gray-100 py-3 text-sm"><span>{a}</span><Badge s={b} /></div>)}</div>
      </div>
    </>
  )
}

export default function App() {
  const [tab, setTab] = useState(location.hash.slice(1) || 'dash'), [open, setOpen] = useState(false), [msg, setMsg] = useState(''), [run, setRun] = useState(null)
  const [brand] = useState({ name: 'Sharma Finserv', sub: 'sharmafinserv', color: '#9333ea' })
  const [caps, setCaps] = useState(CAPS), [pf, setPf] = useState(null), [leads, setLeads] = useState(LEADS), [wal, setWal] = useState(6820), [txs, setTxs] = useState(TX)
  useEffect(() => { location.hash = tab }, [tab])
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 2200); return () => clearTimeout(t) } }, [msg])
  const add = (svc, amt) => { setWal(w => w + amt); setTxs(t => [{ id: 'TXN' + (49000 + t.length), svc, amt, date: '09 Dec 2026' }, ...t]) }
  const ctx = {
    brand, leads, caps, pf, setPf, wal, txs, toast: setMsg, run: setRun, go: setTab,
    updCap: (id, p) => setCaps(C => C.map(c => c.id === id ? { ...c, ...p } : c)),
    charge: (svc, c) => add(svc, -c), fund: v => { add('Wallet top-up (Razorpay)', v); setMsg(`${fm(v)} added to wallet`) },
    upd: (id, p) => setLeads(L => L.map(l => l.id === id ? { ...l, ...p } : l)),
    addLead: (w, d, pf) => { if (pf?.capId) setCaps(C => C.map(c => c.id === pf.capId ? { ...c, status: 'Converted' } : c)); const id = 'AP-' + (2100 + leads.length); setLeads(L => [{ id, w: Object.keys(WIZ).find(k => WIZ[k] === w), name: w.nm(d) || 'New customer', mobile: d.mobile || d.cm || '+91 98765 43210', prod: w.prod(d), bank: 'Not assigned', amt: +d[w.amt] || 0, stage: 0, back: false, src: pf?.src || 'self', date: '09 Dec 2026', note: '' }, ...L]); return id },
  }
  const item = ALL.find(m => m[0] === tab) || ALL[0]
  const body = { dash: <Dash ctx={ctx} />, leads: <Leads ctx={ctx} />, caps: <Cap ctx={ctx} />, new: <NewApp ctx={ctx} />, tools: <Tools ctx={ctx} />, wallet: <Wallet ctx={ctx} />, profile: <Profile ctx={ctx} />,
    follow: <><Hd ic="CalendarClock" t="Follow-ups" s="Customers waiting on you today and this week." /><Tbl cols={['Customer', 'Mobile', 'Next action', 'Due', 'Product']} rows={FOLLOW} b={[3]} /></>,
    comm: <><Hd ic="Award" t="My Commissions" s="Earned automatically when a lead is disbursed." /><Stats s={[['Earned this month', '₹42,300', 'emerald'], ['Pending payout', '₹11,850', 'amber'], ['Paid out', '₹30,450', 'blue']]} /><Tbl cols={['Application', 'Customer', 'Loan type', 'Bank', 'Disbursed', 'Rate', 'Commission', 'Status']} rows={COMM} b={[7]} money={[4, 6]} /></> }[item[0]]
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      {open && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed top-0 z-40 flex h-screen w-72 flex-col bg-slate-900 text-white transition-transform md:sticky ${open ? '' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center gap-3 p-6"><div className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-black" style={{ background: brand.color }}>{brand.name[0]}</div><div className="min-w-0"><p className="truncate text-sm font-bold">{brand.name}</p><p className="truncate text-[11px] text-slate-400">agents.{brand.sub}.yourcrm.com</p></div></div>
        <nav className="nav flex-1 space-y-4 overflow-y-auto px-3 pb-4" style={{ scrollbarWidth: 'thin' }}>{MENU.map(([g, items]) => <div key={g}><p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">{g}</p>{items.map(([id, l, ic]) => <button key={id} onClick={() => { setTab(id); setOpen(false) }} style={tab === id ? { background: brand.color } : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${tab === id ? 'text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}><Ic n={ic} size={18} className="shrink-0" /><span className="flex-1 text-left">{l}</span>{id === 'caps' && caps.some(c => c.status === 'Not Updated') && <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-slate-900">{caps.filter(c => c.status === 'Not Updated').length}</span>}</button>)}</div>)}</nav>
        <div className="border-t border-slate-800 p-4"><button onClick={() => setMsg('Demo workspace — nothing to sign out of')} className="flex w-full items-center rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-slate-800"><I.LogOut size={18} className="mr-3" />Logout</button></div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 shadow-sm">
          <div className="flex items-center gap-3"><button onClick={() => setOpen(true)} className="text-gray-500 md:hidden" aria-label="Open menu"><I.Menu size={24} /></button><span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 sm:inline">Agent portal · demo data</span></div>
          <div className="flex items-center gap-3"><button onClick={() => setTab('wallet')} className="hidden items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-bold sm:flex"><I.Wallet size={14} />{fm(wal)}</button><I.Bell size={20} className="text-gray-400" /><div className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: brand.color }}>S</div></div>
        </header>
        <div className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">{body}</div>
      </main>
      {run && <Run a={run} ctx={ctx} onClose={() => setRun(null)} />}
      {msg && <div className="fixed bottom-5 right-5 z-[70] rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">{msg}</div>}
    </div>
  )
}

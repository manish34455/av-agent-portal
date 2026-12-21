import {lazy,Suspense} from "react"
import ReviewQueue from "./ReviewQueue"
﻿import { useEffect, useState } from "react"
import { GraduationCap, Building2, House, KeyRound, UserRound, Check, LayoutDashboard, Briefcase, Inbox, FilePlus2, CalendarClock, Calculator, Award, Wallet, UserCheck, LogOut, Menu, ArrowRight, Landmark, RefreshCw } from "lucide-react"
import { call, identity } from "./portal"

const Applications=lazy(()=>import("./Applications"))
const site = identity("agent")
const key = "agent-session:" + JSON.stringify(site)
const routes = [
  ["dash","Dashboard",LayoutDashboard], ["leads","My leads",Briefcase], ["caps","Captured leads",Inbox],
  ["new","New application",FilePlus2], ["follow","Follow-ups",CalendarClock], ["tools","CIBIL & EMI tools",Calculator],
  ["comm","My commissions",Award], ["wallet","Wallet",Wallet], ["profile","My profile & KYC",UserCheck],
]
const money = n => Number(n).toLocaleString("en-IN", {style:"currency",currency:"INR"})
const errorStyle = "rounded-lg bg-red-50 text-red-800 p-4 text-sm"
const input = "block w-full border border-slate-300 bg-white rounded-lg p-3 mt-1 text-slate-900"
const primary = "rounded-lg px-5 py-3 bg-[var(--brand)] font-semibold text-white inline-flex gap-2 items-center disabled:opacity-50"
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5"
const area = id => "/accounts/agent-workspace/" + id + "/"

function Brand({brand}) {
  return <div className="flex gap-3 items-center">
    {brand.logo ? <img className="bg-white rounded-lg p-1 w-14 h-14 object-contain" alt="" src={brand.logo}/> : <Landmark size={32}/>}
    <div><strong className="text-xl">{brand.name}</strong><div className="text-xs tracking-widest uppercase opacity-75">Agent portal</div></div>
  </div>
}

function Login({brand,onLogin}) {
  const [busy,setBusy] = useState(false), [error,setError] = useState(""), [otp,setOtp] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      const login = await call("/auth/login/", null, {...fields,...site,portal:"agent"})
      await onLogin(login)
    } catch(err) { setError(err.message); if(err.otp) setOtp(true) }
    finally { setBusy(false) }
  }
  return <main className="min-h-screen grid place-items-center bg-slate-950 px-5">
    <form className="w-full max-w-md rounded-3xl bg-white p-8 space-y-5" onSubmit={submit}>
      <Brand brand={brand}/><h1 className="text-2xl font-semibold pt-2">Sign in to your account</h1>
      <label className="block">Email<input className={input} required type="email" name="email" autoComplete="username"/></label>
      <label className="block">Password<input className={input} required type="password" name="password" autoComplete="current-password"/></label>
      {otp && <label className="block">One-time code<input className={input} name="otp" required autoComplete="one-time-code"/></label>}
      {error && <p role="alert" className={errorStyle}>{error}</p>}
      <button disabled={busy} className={primary+" w-full justify-center"}>{busy?"Checking…":"Sign in"}<ArrowRight size={18}/></button>
    </form>
  </main>
}

function Records({rows}) {
  const [query,setQuery]=useState("")
  const filtered=rows.filter(row=>Object.values(row).some(value=>String(value??"").toLowerCase().includes(query.trim().toLowerCase())))
  if (!rows.length) return <p className={card}>No records yet.</p>
  const cols = Object.keys(rows[0])
  return <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
    <div className="flex gap-3 items-center justify-between p-4">
      <input type="search" className="border border-slate-200 rounded-lg p-2 w-full max-w-xs" placeholder="Search loaded records" aria-label="Search loaded records" value={query} onChange={e=>setQuery(e.target.value)}/>
      <span className="text-xs text-slate-500 shrink-0">{filtered.length} records</span>
    </div>
    <table className="w-full text-left whitespace-nowrap text-sm"><thead className="bg-slate-100">
      <tr>{cols.map(k=><th key={k} className="p-4 capitalize">{k.replaceAll("_"," ")}</th>)}</tr>
    </thead><tbody>{filtered.map((row,i)=><tr key={i} className="border-t border-slate-100 hover:bg-slate-50">{cols.map(k=>
      <td key={k} className="p-4">{k==="created_at"?new Date(row[k]).toLocaleString("en-IN"):k==="amount"||k==="loan_amount"?(row[k]==null?"-":money(row[k])):row[k] || "—"}</td>)}</tr>)}</tbody></table>
    {rows.length===100 && <p className="p-4 text-sm">Showing the first 100 records.</p>}
  </div>
}

const products = [
  ["Education loan", GraduationCap, "Course", "Institution", "bg-indigo-50 text-indigo-700"],
  ["Personal loan", UserRound, "Employer", "Monthly income", "bg-sky-50 text-sky-700"],
  ["Business loan", Building2, "Business name", "Annual turnover", "bg-amber-50 text-amber-700"],
  ["Home loan", House, "Property city", "Property value", "bg-emerald-50 text-emerald-700"],
  ["Loan against property", KeyRound, "Property city", "Property value", "bg-purple-50 text-purple-700"],
]

function ProductPicker({selected,onChoose,available}) {
  return <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
    {available.map(([name,Icon,,,tone])=>
      <button type="button" key={name} onClick={()=>onChoose(name)} aria-pressed={name===selected}
        className={"relative text-left bg-white rounded-xl p-4 border shadow-sm transition hover:shadow-md hover:border-blue-400 "+(name===selected?"border-[var(--brand)] ring-1 ring-[var(--brand)]":"border-slate-200")}>
        <span className={"inline-flex p-2.5 rounded-xl mb-3 "+tone}><Icon size={22}/></span>
        {name===selected && <Check className="absolute right-3 top-3 text-[var(--brand)]" size={17}/>}
        <span className="block text-sm font-semibold">{name==="Loan against property"?"LAP loan":name}</span>
        <span className="block text-xs text-slate-500 mt-1">{name==="Loan against property"?name:"Start enquiry"}</span>
      </button>)}
  </div>
}

function Enquiry({request,initial:product,go}) {
  const [,Icon,first,second,tone]=products.find(([name])=>name===product)
  const [review,setReview]=useState(null), [busy,setBusy]=useState(false)
  const [message,setMessage]=useState(""), [error,setError]=useState("")
  const [savedId,setSavedId]=useState(null)
  function prepare(e) {
    e.preventDefault()
    const {detail1,detail2,...body}=Object.fromEntries(new FormData(e.currentTarget))
    if(!body.follow_up) delete body.follow_up
    setReview({...body, product, details:Object.fromEntries([[first,detail1],[second,detail2]].filter(([,v])=>v))})
    setMessage("");setError("")
  }
  async function save(){
    setBusy(true)
    try {
      const saved=await request(area("new"),review)
      setSavedId(saved.id)
      setMessage(product+" enquiry #"+saved.id+" saved for "+review.name+".")
      setReview(null)
    } catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  return <div className="space-y-5">
    {message && <p role="status" className="rounded-xl p-4 bg-emerald-50 text-emerald-800">{message}</p>}
    {message && go && <button className="text-blue-700 font-semibold" onClick={go}>View my leads &rarr;</button>}
    <section className={card}>
      <div className="flex gap-3 items-center pb-5 border-b border-slate-100">
        <span className={"rounded-lg p-3 "+tone}><Icon/></span>
        <div><h2 className="font-semibold text-lg">{product}</h2><p className="text-sm text-slate-500">{review?"Review enquiry":"Customer and loan details"}</p></div>
        <span className="ml-auto text-xs font-semibold text-slate-500">Step {review?2:1} of 2</span>
      </div>
      <form key={savedId} hidden={!!review} onSubmit={prepare}>
        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4 py-5 text-sm font-medium">
          {[["name","Customer name","text"],["mobile","Mobile number","tel"],["amount","Requested amount (INR)","number"],["follow_up","Follow-up date","date"],["detail1",first,"text"],["detail2",second,second==="Institution"?"text":"number"]].map(([name,label,type])=>{
            const optional=name.startsWith("detail")||name==="follow_up"
            return <div key={name+label} className="contents">
              {name==="name" && <h3 className="sm:col-span-2 font-semibold text-base">Applicant details</h3>}
              {name==="amount" && <h3 className="sm:col-span-2 font-semibold text-base pt-4 border-t border-slate-100">Loan requirements</h3>}
              {name==="detail1" && <h3 className="sm:col-span-2 font-semibold text-base pt-4 border-t border-slate-100">{{"Course":"Education details","Employer":"Employment details","Business name":"Business details","Property city":"Property details"}[first]}</h3>}
              <label>{label}{name==="detail2" && type==="number"?" (INR)":""}
              {optional && <span className="ml-2 text-xs text-slate-500">Optional</span>}
              <input className={input} type={type} name={name} required={!optional} min={type==="number"?1:undefined}
                maxLength={type==="tel"?15:120} placeholder={type==="tel"?"10-digit mobile number":type==="number"?"0":""}/></label></div>
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">This enquiry stays in your CRM until you submit it to a lender separately.</p>
          <button className={primary}>Review enquiry <ArrowRight size={16}/></button>
        </div>
      </form>
      {review && <div className="space-y-5 pt-5">
        <dl className="grid sm:grid-cols-2 gap-4">{Object.entries({"Customer":review.name,Mobile:review.mobile,Amount:money(review.amount),"Follow-up":review.follow_up||"Unscheduled",...review.details}).map(([k,v])=><div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}</dl>
        {error && <p role="alert" className={errorStyle}>{error}</p>}
        <div className="flex justify-end gap-5"><button disabled={busy} onClick={()=>{setReview(null);setError("")}}>Edit</button><button disabled={busy} className={primary} onClick={save}>{busy?"Saving...":"Save enquiry"}</button></div>
      </div>}
    </section>
  </div>
}

function EMI() {
  const [p,setP]=useState(500000),[r,setR]=useState(12),[n,setN]=useState(36)
  const rate=r/1200
  return <section className={card}><h2 className="font-bold">Monthly EMI estimate</h2>
    <div className="grid md:grid-cols-3 gap-4 my-4">{[["Amount (INR)",p,setP],["Annual rate (%)",r,setR],["Months",n,setN]].map(([label,v,set])=>
      <label key={label}>{label}<input className={input} type="number" min="0" step="any" value={v} onChange={e=>set(e.target.value)}/></label>)}</div>
    <strong className="text-xl">{n>0 && p>0 && r>=0?money(rate?p*rate/(1-(1+rate)**(-n)):p/n):"Enter valid amounts"}</strong>
  </section>
}

function Content({tab,request,initial,start,available,go}) {
  const [data,setData]=useState(null),[error,setError]=useState("")
  useEffect(()=>{
    let current=true
    if(tab!=="new") request(area(tab)).then(value=>{if(current)setData(value)}).catch(e=>{if(current)setError(e.message)})
    return ()=>{ current=false }
  },[tab])
  if(tab==="new")return initial ? <Enquiry request={request} initial={initial} go={go}/> :
    <ProductPicker available={available} onChoose={start}/>
  if(error)return <p role="alert" className={errorStyle}>{error}</p>
  if(!data)return <p>Loading…</p>
  if(["dash","profile"].includes(tab)) return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {Object.entries(data).map(([k,v])=><article className={card} key={k}><span className="inline-flex rounded-xl bg-blue-50 text-[var(--brand)] p-2 mb-3">{k.includes("Balance")?<Wallet/>:k.includes("Commission")?<Award/>:<Briefcase/>}</span><p className="text-slate-500">{k}</p><p className="mt-3 text-xl font-semibold break-words">{k.includes("(INR)") && v!=null?money(v):v??"—"}</p></article>)}
    {!Object.keys(data).length && <p>Choose a section from the menu.</p>}</div>
    {tab==="dash" && start && <section className="mt-7"><h2 className="text-lg font-semibold mb-3">Start a loan enquiry</h2><ProductPicker available={available} onChoose={start}/></section>}</>
  return <div className="space-y-5">
    {tab==="tools" && <><EMI/><h2 className="font-bold">CIBIL report history</h2></>}
    {tab==="wallet" && <p className={card}>Wallet balance <strong>{data.balance===null?"Unavailable":money(data.balance)}</strong></p>}
    {tab==="comm" && <p className={card}>Total commissions <strong>{money(data.total)}</strong></p>}
    <Records rows={data.rows}/>
    {data.applications && <><h2 className="font-bold">Loan applications</h2><Records rows={data.applications}/></>}
  </div>
}

export default function App(){
  const [brand,setBrand]=useState(null),[session,setSession]=useState(null),[error,setError]=useState("")

  const [selected,select]=useState(""),[open,setOpen]=useState(false),[version,refresh]=useState(0)
  async function login(login,branding=brand){
    const info=await call(area("session"),login.access)
    if(info.company!== (branding.subdomain || null))throw new Error("Please sign in on your company’s portal.")
    const tokens={access:login.access,refresh:login.refresh}
    sessionStorage.setItem(key,JSON.stringify(tokens))
    setSession({...info,...tokens})
  }
  useEffect(()=>{
    async function start(){
      const branding=Object.keys(site).length?await call("/accounts/company-config/?"+new URLSearchParams(site)): {name:"AV Management"}
      document.title=branding.name+" | Agent portal"
      const saved=sessionStorage.getItem(key)
      if(saved)try {await login(JSON.parse(saved),branding)} catch {sessionStorage.removeItem(key)}
      setBrand(branding)
    }
    start().catch(e=>setError(e.message))
  },[])
  function logout(){
    sessionStorage.removeItem(key);setSession(null);select("");setOpen(false)
    call("/auth/logout/",session.access,{refresh:session.refresh}).catch(()=>{})
  }
  async function request(path,body){
    try{return await call(path,session.access,body)}
    catch(e){if(e.status===401)logout(); throw e}
  }
  useEffect(()=>{
    if(!session) return
    let active=true
    async function sync(){
      try{
        const info=await call(area("session"),session.access)
        if(active && info.company===(brand.subdomain||null)) setSession(prev=>prev && {...prev,...info})
      }catch(err){if(active && [401,403].includes(err.status)) logout()}
    }
    window.addEventListener("focus",sync)
    return ()=>{active=false;window.removeEventListener("focus",sync)}
  },[session?.access,brand])
  if(error)return <p className={errorStyle}>{error}</p>
  if(!brand)return <p className="p-8">Loading portal…</p>
  const available=products.filter(([name])=>session?.items.includes("new") && (!session.products || session.products.includes(name)))
  const menu=routes.filter(([id])=>session?.items.includes(id))
  if(session?.company && (available.length || session.items.includes("leads"))) menu.push(["cases","My applications",FilePlus2])
  const current=menu.find(([id])=>id===selected) || menu[0]
  const product=available.find(([name])=>name===selected)?.[0]
  const tab=product?"new":current?.[0]
  const title=product || (tab==="dash"?"Overview":current?.[1]) || "No sections enabled"
  function navigate(id){
    select(id)
    setOpen(false)
    window.scrollTo(0,0)
  }
  const groups=[
    ["Menu",menu.filter(([id])=>["dash","leads","caps","follow","cases"].includes(id))],
    ["Loan applications",available.map(([name,Icon])=>[name,name==="Loan against property"?"LAP loan":name,Icon])],
    ["Services",menu.filter(([id])=>["tools","comm","wallet","profile"].includes(id))],
  ]
  return <div style={{"--brand":brand.primary_color || "#2563eb"}} className="bg-gray-50 text-slate-900 min-h-screen">
    {!session?<Login brand={brand} onLogin={login}/>:<div className="flex min-h-screen">
      <aside className={(open?"flex":"hidden")+" md:flex fixed md:sticky top-0 h-dvh w-70 max-w-[88vw] shrink-0 z-30 bg-slate-900 text-white flex-col"}>
        <div className="px-5 py-6 border-b border-slate-800">
          {brand.logo?<img src={brand.logo} alt={brand.name} className="h-10 max-w-full object-contain"/>:<strong className="text-base">{brand.name}</strong>}
        </div>
        <nav className="nav flex-1 overflow-y-auto pr-3 pl-1 pb-4 text-sm font-medium">
          {groups.map(([label,items])=>items.length>0 && <section key={label}>
            <h2 className="px-3 pt-5 pb-2 uppercase tracking-wider text-xs font-semibold text-slate-400">{label}</h2>
            {items.map(([id,text,Icon])=>{
              const active=(product||tab)===id
              return <button key={id} aria-current={active?"page":undefined} onClick={()=>navigate(id)}
                className={"flex w-full items-center text-left gap-3 rounded-lg px-3 py-3 mb-1 transition-colors "+(active?"bg-[var(--brand)] shadow-lg shadow-purple-900/50 text-white":"text-slate-300 hover:bg-slate-800 hover:text-white")}>
                <Icon size={20}/>{text}
              </button>
            })}
          </section>)}
        </nav>
        <button onClick={logout} className="flex items-center gap-3 px-6 py-5 border-t border-slate-800 text-red-400 text-sm font-medium hover:bg-slate-800"><LogOut size={19}/>Sign out</button>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 bg-black/40 md:hidden z-20" onClick={()=>setOpen(false)}/>}
      <main className="min-w-0 flex-1 text-sm">
        <header className="bg-white sticky top-0 z-10 h-16 px-4 border-b border-gray-200 shadow-sm flex gap-4 items-center">
          <button aria-label="Menu" className="md:hidden" onClick={()=>setOpen(true)}><Menu/></button>
          <div className="flex-1"/>
          {session.items.includes("wallet") && <button aria-label="Open balance" onClick={()=>navigate("wallet")} className="flex items-center gap-2 rounded-lg px-3 py-2 bg-blue-50 text-blue-800 font-semibold"><Wallet size={17}/>Wallet</button>}
          {available.length>0 && <button onClick={()=>navigate("new")} aria-label="New application" className="flex gap-2 items-center font-semibold text-slate-600 hover:text-blue-700"><FilePlus2 size={18}/><span className="hidden lg:inline">New application</span></button>}
          <button aria-label="Refresh" onClick={()=>refresh(version+1)} disabled={!!product} className="text-slate-500 disabled:hidden"><RefreshCw size={18}/></button>
          <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
            <div className="hidden md:block text-right"><strong className="capitalize">{session.name}</strong><div><span className="rounded border border-slate-200 bg-gray-50 text-[10px] px-2 font-semibold">AGENT</span></div></div>
            <span className="grid place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white font-bold text-lg size-10 shadow-sm">{session.name?.[0]?.toUpperCase()}</span>
          </div>
        </header>
        <div className="p-4 lg:p-6 max-w-[1550px] mx-auto">
          <div className="flex items-center gap-3 justify-between mb-5">
            <h1 className="font-bold text-2xl">{title}</h1>
            {product && <button onClick={()=>navigate("new")} className="text-blue-700 font-semibold">All loans</button>}
          </div>
          {tab==="cases" ? <ReviewQueue token={session.access} agent/> :
           product && session.company ? <Suspense fallback={<p>Loading form...</p>}><Applications key={product} product={product} token={session.access} view={()=>navigate("cases")}/></Suspense> :
           tab && <Content initial={product} available={available} go={session.items.includes("leads")?()=>navigate("leads"):null}
            start={available.length?navigate:null} key={(product||tab)+version} tab={tab} request={request}/>}
        </div>
      </main>
    </div>}
  </div>
}

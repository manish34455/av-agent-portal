import { useEffect, useState } from "react"
import { api } from "./portal"

export async function caseRequest(token,path="",body,method){
  const multipart=body instanceof FormData
  const response=await fetch(api+"/accounts/applications/"+path,{
    headers:{Authorization:"Bearer "+token,...(body&&!multipart?{"Content-Type":"application/json"}:{})},
    method:method || (multipart?"POST":body?"PATCH":"GET"),
    body:multipart?body:JSON.stringify(body),cache:"no-store"
  })
  const result=await response.json().catch(()=>null)
  if(response.status===404 && !result) throw new Error("Application API missing. Restart the updated Django server and sign in again.")
  if(response.status===401) throw new Error("Session expired. Please sign in again.")
  if(!response.ok || !result)throw new Error(result?.detail||result?.[0]||Object.values(result||{})[0]?.[0]||"Unable to load application")
  return result
}

function Fields({data}){
  return <dl className="grid gap-3 sm:grid-cols-2">
    {Object.entries(data).filter(([,v])=>v!=null && v!=="" && (typeof v!=="object" || Object.keys(v).length)).map(([key,value])=>
    <div key={key} className={typeof value==="object"?"col-span-full":"min-w-0"}>
      <dt className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{Array.isArray(data)?Number(key)+1:key.replaceAll("_"," ").replaceAll("."," ")}</dt>
      <dd className="break-words font-medium mt-1">{typeof value==="object"?<Fields data={value}/>:typeof value==="boolean"?(value?"Yes":"No"):key==="loan_amount"?caseAmount(value):String(value)}</dd>
    </div>)}
  </dl>
}

export function caseAmount(amount){
  const value=Number(String(amount??"").replaceAll(",",""))
  return value>0 && Number.isFinite(value)?value.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}):"Not supplied"
}

function AgentDesk({rows,open,busy,refresh}){
  const [product,setProduct]=useState("All loans")
  const [filter,setFilter]=useState("All applications")
  const [search,setSearch]=useState("")
  const cases=rows.filter(r=>product==="All loans"||product===r.product)
  const groups=[
    ["All applications",cases,"bg-slate-900 text-white"],
    ["Pending review",cases.filter(r=>["Submitted","In review"].includes(r.status)),"bg-indigo-50 text-indigo-900 border-indigo-200"],
    ["Accepted",cases.filter(r=>r.status==="Accepted"),"bg-emerald-50 text-emerald-900 border-emerald-200"],
    ["Declined",cases.filter(r=>r.status==="Declined"),"bg-amber-50 text-amber-900 border-amber-200"]
  ]
  const shown=groups.find(([label])=>label===filter)[1].filter(r=>
    [r.applicant,r.product,r.reviewer,r.course,"#"+r.id].join(" ").toLowerCase().includes(search.toLowerCase().trim()))
  return <div className="space-y-5">
    <div className="flex flex-wrap gap-4 items-center justify-between">
      <div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">{product==="Education loan"?"Education loan desk":"Loan desk"}</p>
        <h2 className="mt-1 text-xl font-bold">Application review</h2></div>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Loan product" className="rounded-xl border border-slate-200 px-3 py-2" value={product} onChange={e=>{setProduct(e.target.value);setFilter("All applications");setSearch("")}}>
          {["All loans",...new Set(rows.map(r=>r.product))].map(name=><option key={name}>{name}</option>)}
        </select>
        <button disabled={busy} onClick={refresh} className="rounded-xl bg-slate-900 text-white font-semibold px-4 py-2">Refresh</button>
      </div>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{groups.map(([label,list,tone])=>
      <button key={label} onClick={()=>setFilter(label)} className={"rounded-2xl border p-4 text-left "+tone}>
        <span className="text-[11px] uppercase font-bold tracking-wide opacity-80">{label}</span>
        <strong className="mt-2 block text-3xl">{list.length}</strong>
      </button>)}</div>
    <div className="rounded-2xl border border-slate-200 overflow-hidden">
      <div className="flex flex-wrap gap-2 items-center p-4">{groups.map(([label])=>
        <button key={label} onClick={()=>setFilter(label)} className={"px-3 py-2 text-xs rounded-xl font-bold "+(label===filter?"bg-slate-900 text-white":"bg-slate-100 text-slate-600")}>{label}</button>)}
        <input type="search" value={search} onChange={e=>setSearch(e.target.value)} className="lg:ml-auto border rounded-xl border-slate-200 px-3 py-2 max-w-full" placeholder="Search applicant, course or ID"/>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-xs whitespace-nowrap">
        <thead className="bg-slate-50 text-slate-500 uppercase"><tr>{["Ref #","Applicant details","Loan amount","Course / type","Reviewer","Status & tracking","Action"].map(label=><th key={label} className="p-4">{label}</th>)}</tr></thead>
        <tbody>{shown.map(r=><tr key={r.id} onClick={()=>open(r.id)} className="cursor-pointer border-t border-slate-100 hover:bg-emerald-50/40">
          <td className="p-4 font-bold">#{r.id}</td><td className="p-4"><strong>{r.applicant}</strong><p className="mt-1 text-slate-500">{new Date(r.created_at).toLocaleDateString("en-IN")}</p></td>
          <td className="p-4 font-semibold">{caseAmount(r.amount)}</td><td className="p-4 capitalize">{r.course || r.product}<p className="text-slate-500">{r.loan_type?.replaceAll("_"," ")||r.product}</p></td>
          <td className="p-4">{r.reviewer||"Awaiting review"}</td><td className="p-4"><span className="rounded-full bg-indigo-50 text-indigo-800 px-3 py-1 font-bold">{r.status}</span></td>
          <td className="p-4"><button className="border border-slate-200 rounded-xl px-3 py-2 font-semibold">Review lead</button></td>
        </tr>)}</tbody>
      </table></div>
      {!shown.length && !busy && <p className="p-8 text-center">No applications match your filters.</p>}
    </div>
  </div>
}

export default function ReviewQueue({token,agent=true,initialId=null,onClose,onUpdate}){
  const [rows,setRows]=useState([]),[item,setItem]=useState(null),[note,setNote]=useState("")
  const [busy,setBusy]=useState(false),[error,setError]=useState("")
  const [sending,setSending]=useState(false)
  async function load(id,state){
    setBusy(true);setError("")
    try{
      const result=await caseRequest(token,id?id+"/":"",state?{status:state,remark:note}:undefined)
      if(state)onUpdate?.()
      if(id)setItem(result)
      else {setItem(null);setRows(result)}
      setNote("")
    }catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  useEffect(()=>{load(initialId)},[token,initialId])
  const button="rounded-lg bg-blue-700 text-white py-2 px-4 text-sm disabled:opacity-50"
  return <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-sm">
    {!agent && !item && <div className="flex items-center justify-between"><h2 className="font-semibold text-lg">{agent?"My applications":"Agent applications"}</h2>
      <button disabled={busy} onClick={()=>onClose?onClose():load()} className="text-blue-700">{onClose?"Close review":item?"Back to list":"Refresh list"}</button></div>}
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {busy && <p>Loading...</p>}
    {agent && <div hidden={!!item}><AgentDesk rows={rows} busy={busy} open={load} refresh={()=>load()}/></div>}
    {!agent && !item && !busy && !rows.length && !error && <p>No applications yet.</p>}
    {!agent && !item && rows.map(row=><button disabled={busy} key={row.id} onClick={()=>load(row.id)}
      className="grid sm:grid-cols-4 w-full gap-2 text-left border-t py-4 hover:bg-slate-50">
      <strong>#{row.id} / {row.applicant}</strong><span>{row.product}</span>
      <span>{agent?row.reviewer||"Awaiting review":row.agent}</span><span className="text-blue-700">{row.status}</span>
    </button>)}
    {item && <div className="fixed inset-0 z-[100] flex justify-end bg-slate-950/50" role="dialog" aria-modal="true" aria-label="Application review">
      <div className="w-full max-w-3xl bg-slate-50 shadow-2xl flex flex-col min-h-0">
        <header className="bg-slate-900 text-white px-6 py-5">
          <div className="flex justify-between gap-4 items-center">
            <p className="uppercase text-xs font-bold tracking-widest text-emerald-300">{item.product} / #{item.id}</p>
            <button disabled={busy||sending} className="text-sm text-slate-200" onClick={()=>onClose?onClose():load()}>{onClose?"Close review":"Back to list"}</button>
          </div>
          <h2 className="font-bold text-2xl mt-3">{item.applicant}</h2>
          <div className="mt-3 flex flex-wrap gap-3 items-center text-xs"><strong className="bg-white/15 rounded-full px-3 py-1">{item.status}</strong>
            <span>{caseAmount(item.amount)}</span><span>Agent / {item.agent}</span><span>Reviewer / {item.reviewer||"Unassigned"}</span>
          </div>
        </header>
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain">
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <section className={panel}><h3 className={heading}>Application timeline</h3>
            <ol className="border-l-2 border-indigo-100 ml-2 pl-5 space-y-4">{item.history?.map((event,i)=>
              <li key={i} className="relative"><span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-indigo-50"/>
                <strong>{event.action}</strong><p className="text-xs text-slate-500">{event.actor} / {new Date(event.created).toLocaleString("en-IN")}</p>
                {event.note && <p className="mt-1 break-words">{event.note}</p>}</li>)}</ol>
          </section>
          {item.remark && <p className="p-3 rounded-xl bg-indigo-50">Review note / {item.remark}</p>}
          {item.bank && <div className={panel}><strong>{item.bank} / {item.banker}</strong><p>{item.dispatch}</p></div>}
          <section className={panel}><h3 className={heading}>Documents ({item.documents.length})</h3>
            <div className="grid sm:grid-cols-2 gap-2">{item.documents.map(doc=><a key={doc.id} className="rounded-xl border p-3 text-blue-800 font-semibold capitalize break-words" target="_blank" rel="noreferrer" href={doc.url}>{doc.label.replace(/[._]/g," ")} &nearr;</a>)}</div>
          </section>
          {Object.entries(groupFields(item.fields)).map(([title,data])=><section key={title} className={panel}><h3 className={heading}>{title}</h3><Fields data={data}/></section>)}
        </div>
      </div>
    </div>}
  </section>
}

const panel="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
const heading="text-base font-bold text-slate-900 mb-4"
const action="rounded-xl bg-indigo-700 text-white font-semibold px-4 py-2 disabled:opacity-50"
function groupFields(fields){
  const groups={}
  for(const [key,value] of Object.entries(fields)){
    if(value==null||value===""||(typeof value==="object"&&!Object.keys(value).length))continue
    const title=/^co_?applicant/i.test(key)?"Co-applicants":/^student/.test(key)?"Student and family":
      /^property|^owner|^guarantor/.test(key)?"Property and guarantor":/loan|course|country|bank|qualification/i.test(key)?"Loan details":"Applicant details"
    ;(groups[title]??={})[key]=value
  }
  return groups
}


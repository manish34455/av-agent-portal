import {useEffect, useState, useMemo} from "react"
import {Toaster} from "react-hot-toast"
import Education from "./ClientEducation"
import {HomeLapLoanApplication} from "./ClientHome"
import {caseRequest} from "./ReviewQueue"
import Personal from "./PLLeadForm"
import Business from "./BusinessLoanForm"

export default function Applications({product,token,view}){
  const [reference]=useState(()=>crypto.randomUUID())
  const [result,setResult]=useState(null)
  const initialData=useMemo(()=>({loan_type:product==="Home loan"?"home_loan":"lap_loan"}),[product])
  const [check,setCheck]=useState(0)
  const [connection,setConnection]=useState(null)
  useEffect(()=>{
    let active=true
    caseRequest(token,"?ready=1").then(()=>{
      if(active)setConnection({ready:true})
    }).catch(error=>{
      if(active)setConnection({error:error.message})
    })
    return ()=>{active=false}
  },[token,check])
  if(!connection)return <p>Checking the application service...</p>
  if(connection.error)return <section role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5">
    <h2 className="font-semibold">Application service unavailable</h2>
    <p className="my-3">{connection.error}</p>
    <button className="text-blue-800 font-semibold" onClick={()=>{setConnection(null);setCheck(check+1)}}>Try again</button>
  </section>
  async function submit(fields,files){
    const body=new FormData()
    body.append("reference",reference)
    body.append("product",product)
    body.append("fields",JSON.stringify(fields))
    for(const [name,file] of Object.entries(files))if(file instanceof File)body.append(name,file)
    setResult(await caseRequest(token,"",body))
  }
  if(result)return <div className="bg-white p-6 rounded-xl shadow-sm"><h2 role="status">Application #{result.id} submitted for company review</h2>
    <button onClick={view} className="text-blue-700 mt-4">View my applications</button></div>
  return <><Toaster/><p className="mb-4 text-slate-600">Your company reviews this application before any lender submission. Credit checks and OTP verification remain separate.</p>
    {product==="Education loan"?<Education submit={submit}/>:product==="Personal loan"?<Personal submit={submit} view={view}/>:
     product==="Business loan"?<Business submit={submit} view={view}/>:<HomeLapLoanApplication agentSubmit={submit} initialData={initialData}/>}
  </>
}

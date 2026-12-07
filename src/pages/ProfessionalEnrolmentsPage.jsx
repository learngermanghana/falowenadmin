import {useCallback,useEffect,useRef,useState} from "react";
import {useAuth} from "../context/AuthContext.jsx";
import "./ProfessionalEnrolmentsPage.css";

const API="https://europe-west1-falowen-examiner-trainer.cloudfunctions.net/api";
const formatDate=value=>Number.isFinite(value)?new Date(value).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"—";
const labels={paid:"Active",expired:"Expired",payment_required:"Awaiting payment",initializing:"Checkout preparing",pending:"Pending",duplicate_charge_review:"Duplicate charge review",not_configured:"Mailer not configured",failed:"Delivery failed",sent:"Sent",not_recorded:"Not recorded"};
const label=value=>labels[value]||value||"—";
export default function ProfessionalEnrolmentsPage(){
 const {user,role}=useAuth();
 const [rows,setRows]=useState([]),[cursor,setCursor]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[filter,setFilter]=useState("all"),[industry,setIndustry]=useState("all"),[search,setSearch]=useState(""),[sending,setSending]=useState("");
 const generation=useRef(0);
 const request=useCallback(async(path,body)=>{
  const token=await user.getIdToken();
  const response=await fetch(API+path,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},cache:"no-store",...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error||"Professional enrolments unavailable.");
  return data;
 },[user]);
 const load=useCallback(async(next=null)=>{
  if(!user||role!=="admin")return;
  const id=++generation.current;setLoading(true);setError("");
  try{
   const data=await request("/professional/admin/enrolments"+(next?"?cursor="+encodeURIComponent(next):""));
   if(id!==generation.current)return;
   setRows(old=>next?[...old,...data.rows.filter(row=>!old.some(x=>x.uid===row.uid&&x.courseId===row.courseId))]:data.rows);setCursor(data.nextCursor||null);
  }catch(e){if(id===generation.current)setError(e.message);}
  finally{if(id===generation.current)setLoading(false);}
 },[role,user,request]);
 useEffect(()=>{void load();return()=>{generation.current++;};},[load]);
 async function retry(row){
  if(sending||!row.reference)return;
  setSending(row.reference);setNotice("");setError("");
  try{
   const data=await request("/professional/admin/welcome",{reference:row.reference});
   setRows(old=>old.map(x=>x.uid===row.uid&&x.courseId===row.courseId?{...x,welcomeStatus:data.status}:x));
   setNotice(data.status==="sent"?"Welcome email sent or already delivered.":label(data.status)+". No payment or access changes were made.");
  }catch(e){setError(e.message);}finally{setSending("");}
 }
 if(role!=="admin")return null;
 const shown=rows.filter(r=>(filter==="all"||r.status===filter)&&(industry==="all"||r.courseId===industry)&&[r.name,r.email,r.title].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
 const industries=[...new Map(rows.map(r=>[r.courseId,r.title])).entries()];
 return <main className="professional-enrolments">
  <header><div><h1>Professional Enrolments</h1><p>Monitor professional-course registration, verified payments, expiry and graded progress. Read-only access management.</p></div><button type="button" disabled={loading} onClick={()=>{setNotice("");void load();}}>Refresh</button></header>
  <div className="professional-enrolment-metrics">{[["Loaded enrolments",rows.length],["Active",rows.filter(r=>r.status==="paid").length],["Awaiting payment",rows.filter(r=>r.status==="payment_required").length],["Expired",rows.filter(r=>r.status==="expired").length]].map(([title,value])=><div key={title}><span>{title}</span><strong>{value}</strong></div>)}</div>
  <p>Counts and filters apply to loaded records only. Load more to include additional enrolments.</p>
  <div className="professional-enrolment-filters"><label>Search name or email<input value={search} onChange={e=>setSearch(e.target.value)} type="search"/></label><label>Industry<select value={industry} onChange={e=>setIndustry(e.target.value)}><option value="all">All industries</option>{industries.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label><label>Access<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option><option value="paid">Active</option><option value="payment_required">Awaiting payment</option><option value="expired">Expired</option></select></label></div>
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  <div className="professional-enrolment-table"><table><thead><tr><th>Student</th><th>Industry</th><th>Payment / access</th><th>Expiry</th><th>Graded progress</th><th>Welcome email</th></tr></thead><tbody>{shown.map(row=><tr key={row.uid+":"+row.courseId}><td><strong>{row.name||"—"}</strong><small>{row.email}</small></td><td>{row.title}</td><td><strong>{label(row.status)}</strong><small>{row.paidGhs!=null?"GH₵"+row.paidGhs+" · ":""}{label(row.paymentStatus)}</small>{row.reference&&<small className="professional-enrolment-ref">{row.reference}</small>}</td><td>{formatDate(row.expiresAtMs)}</td><td>{row.passedChapters}/{row.totalChapters} chapters passed<small>{row.finalPassed===null?"Final in preparation":row.finalPassed?"Final passed":"Final not passed"}</small></td><td>{label(row.welcomeStatus)}{row.status==="paid"&&["pending","failed","not_configured"].includes(row.welcomeStatus)&&row.reference&&<button disabled={Boolean(sending)} onClick={()=>retry(row)}>{sending===row.reference?"Sending…":"Retry welcome"}</button>}</td></tr>)}</tbody></table></div>
  {loading&&<p role="status">Loading enrolments…</p>}{!loading&&!error&&!shown.length&&<p>No matching enrolments in the loaded records.</p>}{cursor&&<button type="button" disabled={loading} onClick={()=>load(cursor)}>Load more</button>}
 </main>;
}

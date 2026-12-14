import { useCallback, useEffect, useMemo, useState } from "react";
import { auth } from "../firebase.js";
import { buildPlacementLeadRows, fetchPlacementAttempts, fetchPlacementLeads, savePlacementFollowup } from "../services/placementAttemptService.js";

const statuses={new:"New lead",contacted:"Contacted",follow_up:"Follow-up needed",registered:"Registered",not_interested:"Not interested",done:"Done"};
const closed=new Set(["registered","not_interested","done"]);
const initial={status:"contacted",note:"",nextFollowUpAt:""};
const box={background:"#fff",border:"1px solid #dce7e2",borderRadius:12,padding:16,display:"grid",gap:10};
const date=value=>value?String(value).slice(0,10):"—";
const label=row=>row.language==="swahili"?"Kiswahili":"German";
export default function PlacementLeadsPanel(){
  const [rows,setRows]=useState([]),[online,setOnline]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState(""),[onlineError,setOnlineError]=useState(""),[language,setLanguage]=useState("all"),[search,setSearch]=useState(""),[filter,setFilter]=useState("active"),[editing,setEditing]=useState(""),[form,setForm]=useState(initial),[saving,setSaving]=useState(false);
  const refresh=useCallback(async()=>{
    setLoading(true);setError("");setOnlineError("");
    // Clear stale permission-sensitive rows on any new fetch; no background polling.
    setRows([]);setOnline(null);
    const [attemptResult,leadResult]=await Promise.allSettled([fetchPlacementAttempts(auth),fetchPlacementLeads()]);
    if(attemptResult.status==="fulfilled")setRows(attemptResult.value.attempts);
    else setError(attemptResult.reason?.message||"Could not load placement leads.");
    if(leadResult.status==="fulfilled")setOnline(leadResult.value);
    else setOnlineError("Online lead matching is unavailable. Placement results can still be viewed.");
    setLoading(false);
  },[]);
  useEffect(()=>{refresh();},[refresh]);
  const leads=useMemo(()=>buildPlacementLeadRows(rows,online),[rows,online]);
  const isClosed=row=>closed.has(row.followup?.status)||["Registered","Active / paid student","Paid · registration review"].includes(row.conversionStage);
  const filtered=leads.filter(row=>(language==="all"||row.language===language)&&
    (filter==="all"||(filter==="active"&&!isClosed(row))||(filter==="closed"&&isClosed(row)))&&
    [row.name,row.email,row.phone,row.score?.level].some(value=>String(value||"").toLowerCase().includes(search.trim().toLowerCase())));
  const save=async(event,row)=>{
    event.preventDefault();if(saving)return;
    setSaving(true);setError("");
    try{await savePlacementFollowup(auth,row.id,form);setEditing("");await refresh();}
    catch(err){setError(err.message||"Could not save follow-up.");}
    finally{setSaving(false);}
  };
  return <section style={{display:"grid",gap:12}}>
    <div style={box}>
      <h2 style={{margin:0}}>Placement Test Leads</h2>
      <p style={{margin:0}}>Automatically collected from German and Kiswahili placement registrations. Only prospects with follow-up permission are listed; contact details remain in the private placement store. The recent-attempt feed is limited to 300 attempts.</p>
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}><strong>{leads.length} prospects</strong><span>{leads.filter(x=>x.completedAt).length} completed</span><span>{leads.filter(x=>x.canCall&&!isClosed(x)).length} callable</span><span>{leads.filter(isClosed).length} closed or converted</span></div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <input type="search" aria-label="Search placement leads" placeholder="Search name, email or phone" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select aria-label="Placement lead language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="all">All languages</option><option value="german">German</option><option value="swahili">Kiswahili</option></select>
        <select aria-label="Placement lead follow-up status" value={filter} onChange={e=>setFilter(e.target.value)}><option value="active">Active leads</option><option value="closed">Closed or converted</option><option value="all">All leads</option></select>
        <button type="button" onClick={refresh} disabled={loading||saving}>{loading?"Loading…":"Refresh leads"}</button>
      </div>
    </div>
    {error&&<p role="alert" style={{color:"#991b1b"}}>{error}</p>}
    {onlineError&&<p role="status">{onlineError}</p>}
    {!loading&&!error&&!filtered.length&&<p>No matching placement leads.</p>}
    {filtered.map(row=><article key={row.id} style={box}>
      <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
        <strong>{row.name||row.email||"Placement learner"}</strong><span>{statuses[row.followup?.status]||"New lead"}</span>
      </div>
      <div>{label(row)} · {row.completedAt?"Completed":"Started / incomplete"} · {row.score?.level||"Level pending"}{row.score&&" · "+row.score.total+"/"+(row.version==="a1-b2-v2"?40:30)} · {row.attemptCount} attempt(s)</div>
      <div style={{overflowWrap:"anywhere"}}>{row.email||"—"}{row.canCall&&" · "+row.phone}</div>
      <small>Started: {date(row.startedAt)} · Intended start: {row.intendedStart||"Not specified"} · Next follow-up: {date(row.followup?.nextFollowUpAt)}</small>
      <small>Contact permission: {row.canCall?"Phone / WhatsApp":""}{row.canCall&&row.canEmail?" · ":""}{row.canEmail?"Email":""} · Source: Placement Test</small>
      <small>Online lead: {row.lead?row.conversionStage:online===null?"Matching unavailable":"No match"}{row.lead?.studentCode?" · "+row.lead.studentCode:""}</small>
      {row.followup&&<p style={{margin:0}}>Last follow-up ({date(row.followup.at)}): {row.followup.note}</p>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        {row.canCall&&!isClosed(row)&&<><a href={"tel:"+row.phone}>Call</a><a href={"https://wa.me/"+row.phone.slice(1)} target="_blank" rel="noreferrer">WhatsApp</a></>}
        {row.canEmail&&!isClosed(row)&&<a href={"mailto:"+encodeURIComponent(row.email)}>Email</a>}
        <button type="button" disabled={saving||loading} onClick={()=>{setEditing(row.id);setForm({...initial,nextFollowUpAt:row.followup?.nextFollowUpAt||""});}}>Record follow-up</button>
      </div>
      {editing===row.id&&<form onSubmit={e=>save(e,row)} style={{display:"grid",gap:8}}>
        <label>Outcome <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{Object.entries(statuses).map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label>
        <label>Notes <textarea required maxLength={1000} value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))}/></label>
        <label>Next follow-up <input type="date" value={form.nextFollowUpAt} onChange={e=>setForm(f=>({...f,nextFollowUpAt:e.target.value}))}/></label>
        <div><button type="submit" disabled={saving||loading}>{saving?"Saving…":"Save follow-up"}</button> <button type="button" onClick={()=>setEditing("")} disabled={saving}>Cancel</button></div>
      </form>}
    </article>)}
  </section>;
}

import { useEffect, useState, useCallback } from "react";
import { collection, doc, getDocs, limit, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase.js";
import { useAuth } from "../context/AuthContext.jsx";

// Mounted only on Students > Needs attention. No polling or listeners.
const OPEN_STATUSES = ["pending", "ip_flag"];
export default function SignupRegistrationReviews() {
  const { role, user } = useAuth();
  if (role !== "admin" || !user) return null;
  return <><PendingSignupQueue user={user}/><ReviewQueue user={user} /></>;
}

function ReviewQueue({ user }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const snapshot = await getDocs(query(collection(db,"signupRegistrationReviews"),
        where("status","in",OPEN_STATUSES),limit(50)));
      setRows(snapshot.docs.map(record=>({id:record.id,...record.data()}))
        .sort((a,b)=>(b.updatedAt?.toMillis?.()||0)-(a.updatedAt?.toMillis?.()||0)));
    } catch { setError("Could not load registration reviews. Check Admin permissions and deployment of the new Firestore rules."); }
    finally { setLoading(false); }
  }, []);
  useEffect(()=>{void reload();},[reload]);
  const decide = async (row,status) => {
    if (busy) return;
    if (status === "rejected" && !window.confirm("Reject this applicant's trial request? They can contact admissions for help.")) return;
    if (status === "approved" && !window.confirm("Approve this applicant to retry registration using the same email, phone and language?")) return;
    setBusy(row.id);setError("");
    try {
      await updateDoc(doc(db,"signupRegistrationReviews",row.id),{
        status,reviewedBy:user.uid,reviewedAt:serverTimestamp(),
      });
      setRows(current=>current.filter(item=>item.id!==row.id));
    } catch {setError("The review decision could not be saved. Refresh and try again.");}
    finally {setBusy("");}
  };
  return <section aria-label="Duplicate registration reviews" style={{border:"1px solid #d1d5db",borderRadius:10,padding:12,marginBottom:16,display:"grid",gap:10}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
      <strong>Duplicate registration ({rows.length}{rows.length===50?"+":""})</strong>
      <button type="button" disabled={loading||Boolean(busy)} onClick={reload}>Refresh</button>
    </div>
    <p style={{margin:0,color:"#475569",fontSize:13}}>Browser matches hold a new free trial. Shared IP addresses alone do not block registration. An approved applicant must submit the same details again.</p>
    {loading && <p role="status">Loading registration reviews…</p>}
    {error && <p role="alert" style={{color:"#991b1b"}}>{error}</p>}
    {!loading&&!error&&!rows.length&&<p style={{margin:0}}>No open duplicate registration reviews.</p>}
    {rows.map(row=><article key={row.id} style={{border:"1px solid #e2e8f0",borderRadius:8,padding:10,display:"grid",gap:6}}>
      <strong style={{overflowWrap:"anywhere"}}>{row.email} · {row.program==="swahili"?"Kiswahili":"German"}</strong>
      <span>{row.status==="pending"?"Trial on hold — verification required":"IP match — registration allowed"}</span>
      <small>{row.browserMatch?"Browser match":"No browser match"} · {row.ipMatch?"IP match":"No IP match"}</small>
      {row.createdAt?.toDate && <small>Requested {row.createdAt.toDate().toLocaleString("en-GB")}</small>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {row.status==="pending"?<>
          <button type="button" disabled={Boolean(busy)} onClick={()=>decide(row,"approved")}>Approve registration</button>
          <button type="button" disabled={Boolean(busy)} onClick={()=>decide(row,"rejected")}>Reject trial</button>
        </>:<button type="button" disabled={Boolean(busy)} onClick={()=>decide(row,"acknowledged")}>Acknowledge</button>}
      </div>
    </article>)}
  </section>;
}


// Authenticated applicant drafts are not enrolled students until the backend
// rechecks identity and creates the profile and seven-day trial atomically.
function PendingSignupQueue({user}) {
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [fees,setFees]=useState({});
  const reload=useCallback(async()=>{
    setLoading(true);setError("");
    try {
      const snapshot=await getDocs(query(collection(db,"pendingSignupApplications"),where("status","==","pending"),limit(50)));
      const next=snapshot.docs.map(record=>({id:record.id,...record.data()}));
      setRows(next.sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0)));
      setFees(Object.fromEntries(next.map(row=>[row.id,row.profile?.tuitionFee ?? ""])));
    } catch {setError("Could not load pending signups. Confirm the student Firestore rules have been deployed.");}
    finally {setLoading(false);}
  },[]);
  useEffect(()=>{void reload();},[reload]);
  const decide=async(row,decision)=>{
    if(busy)return;
    const tuitionFee=row.profile?.program==="german"?Number(fees[row.id]):null;
    if(decision==="approved" && row.profile?.program==="german" && (!Number.isFinite(tuitionFee)||tuitionFee<=0)){
      setError("Enter the verified tuition fee before approval.");return;
    }
    if(!window.confirm(decision==="approved"?"Confirm this learner’s identity, class and tuition. Approval starts the seven-day trial today.":"Reject this pending registration? No trial will be activated."))return;
    setBusy(row.id);setError("");
    try{
      const token=await user.getIdToken();
      const response=await fetch("https://europe-west1-falowen-examiner-trainer.cloudfunctions.net/api/auth/pending-signup-review",{
        method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
        body:JSON.stringify({uid:row.id,decision,tuitionFee})
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok || !result.ok)throw new Error(result.error || "The decision could not be saved. Try again.");
      setRows(current=>current.filter(item=>item.id!==row.id));
    }catch(e){setError(e.message || "The decision could not be saved.");}
    finally{setBusy("");}
  };
  return <section aria-label="Pending signup verification" style={{border:"1px solid #d1d5db",borderRadius:10,padding:12,marginBottom:16,display:"grid",gap:10}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
      <strong>Pending signup verification ({rows.length}{rows.length===50?"+":""})</strong>
      <button type="button" disabled={loading||Boolean(busy)} onClick={reload}>Refresh</button>
    </div>
    <p style={{margin:0,color:"#475569",fontSize:13}}>These learners saved their registration but have no active trial. Confirm their details before approval. The server checks existing student identities again.</p>
    {loading&&<p role="status">Loading pending signups…</p>}
    {error&&<p role="alert" style={{color:"#991b1b"}}>{error}</p>}
    {!loading&&!error&&!rows.length&&<p style={{margin:0}}>No pending signups.</p>}
    {rows.map(row=><article key={row.id} style={{border:"1px solid #e2e8f0",borderRadius:8,padding:10,display:"grid",gap:6}}>
      <strong>{row.profile?.name} · {row.profile?.program==="swahili"?"Kiswahili":"German"} {row.profile?.level}</strong>
      <span style={{overflowWrap:"anywhere"}}>{row.email} · {row.profile?.phone}</span>
      <span>{row.profile?.className || "No class selected"}</span>
      {row.profile?.program==="german"&&<label>Verify tuition (GHS) <input type="number" min="1" step="0.01" value={fees[row.id]??""} disabled={Boolean(busy)} onChange={event=>setFees(current=>({...current,[row.id]:event.target.value}))}/></label>}
      {row.createdAt?.toDate&&<small>Received {row.createdAt.toDate().toLocaleString("en-GB")}</small>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button type="button" disabled={Boolean(busy)} onClick={()=>decide(row,"approved")}>Approve and start trial</button>
        <button type="button" disabled={Boolean(busy)} onClick={()=>decide(row,"rejected")}>Reject registration</button>
      </div>
    </article>)}
  </section>;
}

import {useMemo,useState} from "react";
import {auth} from "../firebase.js";

export default function OperationalSheetRecovery({students=[],classes=[]}) {
  const [busy,setBusy]=useState("");
  const [outcomes,setOutcomes]=useState({});
  const [open,setOpen]=useState(false);
  const rows=useMemo(()=>{
    const pending=(items,kind,prefix)=>items.filter(item=>item.id && ["pending","failed","skipped"].includes(String(item[prefix+"Status"]||"").toLowerCase()) && !item[prefix+"SyncedAt"]).map(item=>({key:kind+":"+item.id,id:item.id,kind,name:item.name||item.className||item.studentCode||item.id,status:item[prefix+"Status"],reason:item[prefix+"LastError"]||""}));
    return [...pending(students,"orientation","orientationSheetAutoSync"),...pending(classes,"class","classScheduleSheetAutoSync")];
  },[students,classes]);
  async function sync(row){
    if(!window.confirm("Retry the sheet synchronization for "+row.name+"?"))return;
    setBusy(row.key);
    try {
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error("Please sign in again.");
      const response=await fetch("/api/student-maintenance/operational-sheet-sync",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({kind:row.kind,id:row.id,confirm:true})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||data.reason||"Synchronization failed");
      setOutcomes(old=>({...old,[row.key]:data.status+(data.reason?" — "+data.reason:"")}));
    }catch(error){setOutcomes(old=>({...old,[row.key]:error.message}));}finally{setBusy("");}
  }
  return <section style={{border:"1px solid #ddd",padding:12,borderRadius:8}}>
    <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>Operational Google Sheets recovery ({rows.length})</button>
    {open && <div><p>Review recorded pending, failed or skipped orientation and class schedule syncs. New registrations and payments still use their existing automatic delivery. No extra database scan is needed to show these records.</p>
      {rows.length===0&&<p>No recorded recovery candidates in the loaded directory.</p>}
      {rows.map(row=><div key={row.key} style={{borderTop:"1px solid #ddd",padding:"8px 0"}}>
        <strong>{row.name}</strong> · {row.kind==="orientation"?"Orientation":"Class schedule"} · {row.status}
        {row.reason&&<div>{row.reason}</div>}
        <button type="button" disabled={Boolean(busy)||["sent","already_sent"].includes(outcomes[row.key])} onClick={()=>sync(row)}>{busy===row.key?"Syncing…":"Retry sync"}</button>
        {outcomes[row.key]&&<p role="status">{outcomes[row.key]}</p>}
      </div>)}
    </div>}
  </section>;
}

import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function CredentialManagementPanel() {
  const { user, role } = useAuth();
  const [id,setId]=useState("");
  const [confirmation,setConfirmation]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  if(role!=="admin") return null;
  const credentialId=id.trim().replace(/^https:\/\/falowen\.app\/api\/credentials\//,"");
  const valid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(credentialId);
  async function revoke(event) {
    event.preventDefault();
    if(!valid||confirmation!=="REVOKE"||busy||!user) return;
    setBusy(true);setMessage("");setError("");
    try {
      const token=await user.getIdToken(true);
      const response=await fetch("https://falowen.app/api/admin/credentials/"+encodeURIComponent(credentialId)+"/revoke",{
        method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({confirmation}),
      });
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Revocation failed.");
      setMessage("Credential revoked. This course cannot be republished without an authorised reinstatement workflow.");
      setId("");setConfirmation("");
    }catch(err){setError(err.message||"Revocation failed.");}finally{setBusy(false);}
  }
  return <details style={{border:"1px solid #e2e8f0",borderRadius:14,padding:16,background:"#fff"}}>
    <summary style={{cursor:"pointer",fontWeight:700}}>Credential management</summary>
    <p>Use academic revocation only for an invalid or withdrawn award. This disables public verification and prevents republication for the same account and course. Student-requested privacy withdrawal is handled separately.</p>
    <form onSubmit={revoke} style={{display:"grid",gap:10,maxWidth:640}}>
      <label>Credential ID or verification URL<input style={{display:"block",width:"100%"}} value={id} onChange={e=>setId(e.target.value)} disabled={busy} /></label>
      {valid&&<a href={"https://falowen.app/api/credentials/"+credentialId} target="_blank" rel="noreferrer">Inspect public verification page</a>}
      <label>Type REVOKE to confirm<input style={{display:"block",width:"100%"}} value={confirmation} onChange={e=>setConfirmation(e.target.value)} disabled={busy}/></label>
      <button type="submit" disabled={!valid||confirmation!=="REVOKE"||busy}>{busy?"Revoking…":"Revoke credential permanently"}</button>
      {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
    </form>
  </details>;
}

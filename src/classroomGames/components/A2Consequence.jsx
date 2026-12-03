import React from "react";
import "./A2Consequence.css";
export default function A2Consequence({kind,title,items=[]}){
 return <div className="a2-consequence" data-kind={kind} aria-label={title}>
 <strong>{title}</strong><div className="a2-consequence-items">
 {items.map(({id,label,icon})=><div className="a2-consequence-item" key={id}><span aria-hidden="true">{icon}</span><small>{label}</small></div>)}
 </div></div>;
}

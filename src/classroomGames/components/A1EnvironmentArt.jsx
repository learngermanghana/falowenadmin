import React from "react";

// Decorative art never intercepts input or supplies answers.
export default function A1EnvironmentArt({kind,solved=false,language="de"}){
 return <svg className="a1-environment-art" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
 {kind==="room"?<>
 <rect width="600" height="260" fill="#f2dfbc"/><rect y="185" width="600" height="75" fill="#b88a62"/>
 <path d="M0 185H600M0 215H600M0 243H600" stroke="#98714f" strokeWidth="2" opacity=".4"/>
 <rect x="234" y="20" width="132" height="104" rx="6" fill="#a9d9e5" stroke="#fff8e8" strokeWidth="9"/>
 <circle cx="332" cy="44" r="17" fill="#ffe08b"/><path d="M240 109L274 73 305 100 342 69 360 100V118H240Z" fill="#86b994"/><path d="M300 25V120M240 72H360" stroke="#fff8e8" strokeWidth="5"/>
 <path d="M215 14H245V136H215Q224 68 215 14M355 14H385Q376 68 385 136H355Z" fill="#c8796b"/>
 <rect x="26" y="30" width="70" height="55" rx="4" fill="#fff5df" stroke="#9a785a" strokeWidth="5"/><path d="M36 72L57 46 85 72Z" fill="#7da58e"/>
 <rect x="472" y="42" width="96" height="89" rx="5" fill="#d6b88e" stroke="#906849" strokeWidth="4"/><path d="M520 43V131" stroke="#906849" strokeWidth="3"/>
 <rect x="25" y="176" width="166" height="14" rx="4" fill="#976d4c"/><path d="M40 190V236M175 190V236" stroke="#976d4c" strokeWidth="9"/>
 <rect x="217" y="178" width="164" height="13" rx="4" fill="#9f7752"/><path d="M229 191V238M368 191V238" stroke="#9f7752" strokeWidth="8"/>
 <ellipse cx="300" cy="243" rx="133" ry="14" fill="#759b8e" opacity=".45"/>
 </>:kind==="street"?<>
 <rect width="600" height="260" fill="#bfe2ef"/><circle cx="520" cy="32" r="20" fill="#ffe09a"/>
 <g fill="#fff" opacity=".8"><ellipse cx="92" cy="35" rx="55" ry="14"/><ellipse cx="126" cy="28" rx="32" ry="16"/><ellipse cx="340" cy="42" rx="45" ry="12"/></g>
 <path d="M0 118L95 62 190 115 300 52 400 112 515 65 600 113V220H0Z" fill="#98bd9f"/>
 <rect y="169" width="600" height="91" fill="#a5c78c"/>
 <g fill="#648f67"><circle cx="17" cy="130" r="28"/><circle cx="581" cy="130" r="28"/></g><path d="M17 145V190M581 145V190" stroke="#84684b" strokeWidth="7"/>
 <path d="M0 211H600" stroke="#e3d7bf" strokeWidth="17"/>
 </>:<>
 <rect width="600" height="260" fill="#f3dfc7"/><rect y="0" width="600" height="45" fill="#75463e"/>
 <path d="M0 45H600" stroke="#ccaa79" strokeWidth="5"/><text x="300" y="30" fill="#fff6df" textAnchor="middle" fontSize="20" fontWeight="bold" letterSpacing="4">{language==="sw"?"MGAHAWA":"CAFÉ"}</text>
 <rect x="30" y="65" width="124" height="95" rx="6" fill="#a5cad8" stroke="#fff8e9" strokeWidth="7"/><path d="M92 65V160M30 111H154" stroke="#fff8e9" strokeWidth="5"/>
 <rect x="410" y="62" width="156" height="110" rx="5" fill="#a17a59"/>
 <path d="M410 95H566M410 132H566" stroke="#704e3b" strokeWidth="7"/>
 {[425,454,483,512,541].map(x=><g key={x}><rect x={x} y="75" width="15" height="16" rx="3" fill="#f6eee0"/><path d={`M${x+15} 78h4v8h-4`} fill="none" stroke="#f6eee0" strokeWidth="2"/><rect x={x} y="108" width="13" height="20" rx="3" fill="#d5b27e"/></g>)}
 <rect x="190" y="63" width="178" height="70" rx="5" fill="#436458" stroke="#a47b57" strokeWidth="5"/><path d="M207 82H350M207 98H323M207 113H338" stroke="#e7e0c6" strokeWidth="3" strokeLinecap="round"/>
 <rect y="179" width="600" height="81" fill="#bc875b"/>
 </>}
 {solved&&<g className="a1-environment-success" fill="#fff4bd"><path d="M554 25l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/><path d="M48 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>}
 </svg>;
}

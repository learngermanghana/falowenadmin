import React from "react";
import "./GameSceneLocations.css";

export const SCENE_LOCATIONS={
 shop:[{id:"entrance",label:"Eingang",stages:["greeting"]},{id:"aisles",label:"Regale",stages:["basket"]},{id:"checkout",label:"Kasse",stages:["checkout","payment"]},{id:"exit",label:"Ausgang",stages:["done"]}],
 restaurant:[{id:"entrance",label:"Eingang",stages:["greeting"]},{id:"dining",label:"Speisesaal",stages:["selection","order"]},{id:"service",label:"Am Tisch",stages:["bill"]},{id:"exit",label:"Ausgang",stages:["done"]}],
 station:[{id:"entrance",label:"Bahnhofshalle",stages:["greeting"]},{id:"tickets",label:"Fahrkartenschalter",stages:["selection","ticket"]},{id:"platform",label:"Bahnsteig",stages:["platform"]},{id:"journey",label:"Im Zug",stages:["done"]}]
};
export function getSceneLocation(kind,stage){
 const locations=SCENE_LOCATIONS[kind]||[];
 return locations.find(location=>location.stages.includes(stage))||locations[0];
}
export default function GameSceneLocations({kind,stage,children}){
 const current=getSceneLocation(kind,stage);
 return <div className="game-location-shell" data-location={current.id} data-world={kind}>
  <ol className="game-location-progress" aria-label="Mission locations">
   {SCENE_LOCATIONS[kind].map((location,index)=><li key={location.id} aria-current={location.id===current.id?"step":undefined} data-passed={index<SCENE_LOCATIONS[kind].indexOf(current)}>{location.label}</li>)}
  </ol>
  <div className="game-location-caption" role="status"><small>Aktueller Ort</small><strong lang="de">{current.label}</strong></div>
  <div className="game-location-view" data-location={current.id}>{children}<div key={current.id} className="game-location-transition" aria-hidden="true"/></div>
 </div>;
}

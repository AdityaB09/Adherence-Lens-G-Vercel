"use client";
import React,{useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
const base=(process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api").replace(/\/+$/,"");
const endpoint=base+"/health";
export default function EngineConnection(){
 const [state,setState]=useState("idle");
 const active=useRef<AbortController|null>(null);
 const router=useRouter();
 useEffect(()=>()=>{active.current?.abort();active.current=null},[]);
 async function start(){
  if(active.current)return;
  const c=new AbortController();active.current=c;setState("connecting");
  const timer=setTimeout(()=>c.abort(),120000);
  try{
   while(!c.signal.aborted){
    try{const r=await fetch(endpoint,{signal:c.signal,cache:"no-store"});
     if(!r.ok)throw Error("Not ready");const j=await r.json();
     if(j.status!=="ok"&&j.ok!==true)throw Error("Not ready");
     if(active.current===c){setState("ready");router.refresh();}return;
    }catch{if(c.signal.aborted)break;await new Promise(r=>setTimeout(r,3500))}
   }
   if(active.current===c)setState("retry");
  }finally{clearTimeout(timer);if(active.current===c)active.current=null}
 }
 return <section aria-label="Backend connection" style={{margin:"12px 0",padding:"12px 16px",border:"1px solid #52685c",borderRadius:10,background:"#202a26",color:"#f1f5f3",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><strong role="status" aria-live="polite">{state==="ready"?"Backend connected":state==="connecting"?"Starting backend…":state==="retry"?"Reconnect backend":"Analysis engine"}</strong>{state==="idle"&&<div style={{fontSize:12}}>Start the backend to access interactive features.</div>}</div><div style={{display:"flex",alignItems:"center",gap:12}}><a href={endpoint} target="_blank" rel="noopener noreferrer" style={{color:"#a4c5af",textDecoration:"underline"}}>Open backend ↗</a>{state!=="ready"&&<button type="button" disabled={state==="connecting"} onClick={start} style={{border:0,borderRadius:7,padding:"8px 14px",background:"#a4c5af",color:"#17231d",fontWeight:600}}>{state==="connecting"?"Connecting…":state==="retry"?"Retry":"Start backend"}</button>}</div></section>
}

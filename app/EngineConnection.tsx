"use client";
import React,{useEffect,useRef,useState,useCallback} from "react";
import {useRouter} from "next/navigation";
const base=(process.env.NEXT_PUBLIC_API_BASE_URL || "https://adherence-lens-api.onrender.com/api").replace(/\/+$/,"");
const endpoint=base+"/health";
export default function EngineConnection({children}:{children:React.ReactNode}){
 const [state,setState]=useState("checking"),[revision,setRevision]=useState(0);
 const active=useRef<AbortController|null>(null),ready=useRef(false);
 const router=useRouter();
 const probe=useCallback(async(manual:boolean)=>{
  if(active.current)return;
  const c=new AbortController();active.current=c;
  if(manual)setState("connecting");const timer=setTimeout(()=>c.abort(),manual?120000:12000);
  try{
   do{
    try{
     const r=await fetch("/engine/health",{signal:c.signal,cache:"no-store"});if(!r.ok)throw Error("Not ready");
     const j=await r.json();if(j.ok!==true&&!["ok","up","healthy"].includes(String(j.status).toLowerCase()))throw Error("Not ready");
     if(active.current===c){setState("ready");if(!ready.current){ready.current=true;setRevision(v=>v+1);router.refresh();}}return;
    }catch{if(!manual||c.signal.aborted)break;await new Promise(r=>setTimeout(r,3000))}
   }while(!c.signal.aborted);
   if(active.current===c){ready.current=false;setState("idle")}
  }finally{clearTimeout(timer);if(active.current===c)active.current=null}
 },[router]);
 useEffect(()=>{void probe(false);const focus=()=>void probe(false);window.addEventListener("focus",focus);return()=>{window.removeEventListener("focus",focus);active.current?.abort();active.current=null}},[probe]);
 return <><section aria-label="Backend connection" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 border border-slate-700 bg-slate-900/60 text-slate-100"><div><strong role="status" aria-live="polite">{state==="ready"?"Backend connected":state==="connecting"?"Starting backend…":state==="checking"?"Checking backend…":"Analysis engine"}</strong>{state==="idle"&&<p className="mt-1 text-xs opacity-70">Start the backend to access interactive features.</p>}</div><div className="flex flex-wrap items-center gap-3"><a href={endpoint} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open backend ↗</a>{state!=="ready"&&<button type="button" disabled={state==="connecting"} onClick={()=>void probe(true)} className="rounded-lg px-3 py-2 text-sm font-semibold border border-slate-600 bg-slate-800 text-slate-100">{state==="connecting"?"Connecting…":"Start backend"}</button>}</div></section><React.Fragment key={revision}>{children}</React.Fragment></>;
}

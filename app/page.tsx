"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BarChart3, CalendarDays, Goal, IndianRupee, Lightbulb, Menu, ShieldCheck, Sparkles, Target, TrendingUp, WalletCards, X } from "lucide-react";
import Link from "next/link";

type Profile = { income:number; essentials:number; lifestyle:number; debt:number; savings:number };
const rupee = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));

export default function Home(){
 const [tab,setTab]=useState<"health"|"budget"|"goal">("health");
 const [menu,setMenu]=useState(false);
 const [p,setP]=useState<Profile>({income:28000,essentials:12500,lifestyle:4500,debt:1800,savings:42000});
 const [goal,setGoal]=useState({target:90000,months:10});
 const [tilt,setTilt]=useState({x:-4,y:7});
 const stage=useRef<HTMLDivElement>(null);
 const m=useMemo(()=>{
  const spent=p.essentials+p.lifestyle+p.debt,free=p.income-spent;
  const saveRate=p.income?free/p.income*100:0,debtRate=p.income?p.debt/p.income*100:100,needsRate=p.income?p.essentials/p.income*100:100;
  const runway=p.essentials?p.savings/p.essentials:0;
  const score=Math.round(clamp(saveRate/20,0,1)*40+clamp((70-needsRate)/30,0,1)*25+clamp((25-debtRate)/25,0,1)*20+clamp(runway/6,0,1)*15);
  const goalMonthly=Math.max(0,goal.target-p.savings)/Math.max(goal.months,1);
  const goalTime=free>0?Math.ceil(Math.max(0,goal.target-p.savings)/free):0;
  return{spent,free,saveRate,debtRate,runway,score,goalMonthly,goalTime};
 },[p,goal]);
 const advice=m.free<0?"Your spending is above your income. Freeze lifestyle spending first.":m.runway<1?"Build one month of essential expenses before taking new financial risks.":m.debtRate>20?"Debt is consuming too much income. Redirect free cash toward repayment.":m.saveRate<15?"Your saving rate is weak. Move savings automatically on payday.":"Your plan is stable. Automate your goal contribution and protect the emergency fund.";
 const change=(k:keyof Profile,v:string)=>setP(x=>({...x,[k]:Math.max(0,Number(v)||0)}));
 useEffect(()=>{
  const context=(document as any).modelContext;
  if(!context?.registerTool)return;
  const lifecycle=new AbortController();
  void Promise.resolve(context.registerTool({
   name:"calculate_financial_health",title:"Calculate financial health",
   description:"Update the visible monthly money profile and recalculate its financial health.",
   inputSchema:{type:"object",properties:{income:{type:"number",minimum:0},essentials:{type:"number",minimum:0},lifestyle:{type:"number",minimum:0},debt:{type:"number",minimum:0},savings:{type:"number",minimum:0}},required:["income","essentials","lifestyle","debt","savings"],additionalProperties:false},
   annotations:{readOnlyHint:false,untrustedContentHint:false},
   execute(input:Profile){if(Object.values(input).some(v=>typeof v!=="number"||v<0))throw new Error("All amounts must be non-negative numbers.");setP(input);setTab("health");return{status:"updated",income:input.income};}
  },{signal:lifecycle.signal})).catch(()=>undefined);
  return()=>lifecycle.abort();
 },[]);
 const move=(e:React.PointerEvent<HTMLDivElement>)=>{const r=stage.current?.getBoundingClientRect();if(!r)return;setTilt({x:clamp(((e.clientY-r.top)/r.height-.5)*-16,-9,9),y:clamp(((e.clientX-r.left)/r.width-.5)*18,-10,10)})};
 return <main>
  <div className="glow g1"/><div className="glow g2"/>
  <header>
   <a href="#top" className="brand"><i><TrendingUp size={18}/></i><b>FCY</b></a>
   <nav><Link href="/dashboard">Dashboard</Link><Link href="/financial-health">Health</Link><Link href="/budget">Budget</Link><Link href="/goals">Goals</Link></nav>
   <Link className="plan" href="/ai-coach">Start coaching <ArrowRight size={16}/></Link>
   <button className="hamb" onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button>
   {menu&&<div className="mobile"><Link href="/dashboard">Dashboard</Link><Link href="/financial-health">Financial health</Link><Link href="/budget">Budget</Link><Link href="/goals">Goals</Link><Link href="/ai-coach">AI Coach</Link></div>}
  </header>
  <section id="top" className="hero">
   <div className="copy">
    <span className="eyebrow"><Sparkles size={15}/> Money skills for real life</span>
    <h1>Make your money<br/><em>move with purpose.</em></h1>
    <p>See where your money goes, understand what is holding you back, and get a plan you can actually follow.</p>
    <div className="proof"><Kpi v={String(m.score)} l="Health score"/><Kpi v={rupee.format(Math.max(0,m.free))} l="Free each month"/><Kpi v={m.runway.toFixed(1)+" mo"} l="Safety runway"/></div><div className="heroActions"><Link href="/financial-health">Check my financial health <ArrowRight size={16}/></Link><Link href="/ai-coach">Start coaching</Link></div>
   </div>
   <div className="stage" ref={stage} onPointerMove={move} onPointerLeave={()=>setTilt({x:-4,y:7})}>
    <div className="orbit a"/><div className="orbit b"/>
    <Float cls="cash" icon={<WalletCards/>} label="Monthly cash flow" value={rupee.format(m.free)}/>
    <Float cls="target" icon={<Target/>} label="Goal pace" value={(m.goalTime||"—")+" months"}/>
    <div className="coin c1">₹</div><div className="coin c2">%</div>
    <div className="phoneWrap" style={{transform:`rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`}}>
     <div className="phone"><div className="status"><span>9:41</span><i/><span>● ◒</span></div><div className="screen">
      <div className="hello"><span><small>Good afternoon</small><b>Nayaz</b></span><i>N</i></div>
      <div className="score"><small>FINANCIAL HEALTH</small><div><div className="ring" style={{"--score":`${m.score*3.6}deg`} as React.CSSProperties}><b>{m.score}</b></div><span><b>{m.score>=75?"Strong foundation":m.score>=50?"Building steadily":"Needs attention"}</b><small>{Math.round(m.saveRate)}% monthly saving capacity</small></span></div></div>
      <div className="phoneTitle"><b>This month</b><small>September</small></div>
      <div className="minis"><Mini title="Income" value={rupee.format(p.income)}/><Mini title="Spent" value={rupee.format(m.spent)}/></div>
      <div className="goalmini"><div className="phoneTitle"><b>Emergency fund</b><small>{Math.min(100,Math.round(p.savings/goal.target*100))}%</small></div><Progress value={p.savings/Math.max(goal.target,1)*100}/><div><small>{rupee.format(p.savings)} saved</small><small>{rupee.format(goal.target)}</small></div></div>
      <div className="dock"><span>⌂</span><span>▥</span><b>+</b><span>◎</span><span>◯</span></div>
     </div></div>
    </div>
   </div>
  </section>
  <section className="workspace">
   <div className="intro"><span>YOUR NUMBERS</span><h2>Turn a vague money problem into a clear next step.</h2><p>Change any amount. Your score, budget and goal plan update instantly.</p></div>
   <div className="panel">
    <div className="tabs"><Tab on={tab==="health"} icon={<ShieldCheck/>} text="Health check" go={()=>setTab("health")}/><Tab on={tab==="budget"} icon={<BarChart3/>} text="Budget map" go={()=>setTab("budget")}/><Tab on={tab==="goal"} icon={<Goal/>} text="Goal planner" go={()=>setTab("goal")}/></div>
    <div className="tools"><div className="inputs"><div className="cardHead"><span>01</span><h3>Your monthly picture</h3><small>Amounts in ₹</small></div>
     <Field label="Monthly income" value={p.income} change={v=>change("income",v)}/><Field label="Essentials" hint="Rent, food, travel" value={p.essentials} change={v=>change("essentials",v)}/><Field label="Lifestyle" hint="Eating out, shopping" value={p.lifestyle} change={v=>change("lifestyle",v)}/><Field label="Debt payments" value={p.debt} change={v=>change("debt",v)}/><Field label="Current savings" value={p.savings} change={v=>change("savings",v)}/>
    </div><div className="results" id="coach">
     {tab==="health"&&<Health m={m} advice={advice}/>}
     {tab==="budget"&&<Budget p={p} m={m}/>}
     {tab==="goal"&&<GoalView goal={goal} setGoal={setGoal} p={p} m={m}/>}
    </div></div>
   </div>
  </section>
  <section className="principles"><div><span>THE COACHING LOOP</span><h2>Know. Decide.<br/>Repeat.</h2></div><div><Principle n="01" t="See the truth" p="Income means nothing until you subtract commitments. Start with cash flow, not appearances."/><Principle n="02" t="Protect your base" p="Build a safety buffer before chasing investments or expensive purchases."/><Principle n="03" t="Fund one clear goal" p="A named goal with a monthly number beats a vague promise to save more."/></div></section>
  <footer><a href="#top" className="brand"><i><TrendingUp size={18}/></i><b>Financial Coaching for Youth</b></a><p>Educational guidance, not regulated financial advice.</p></footer>
 </main>
}
function Kpi({v,l}:{v:string;l:string}){return <div><b>{v}</b><span>{l}</span></div>}
function Float({cls,icon,label,value}:{cls:string;icon:React.ReactNode;label:string;value:string}){return <div className={"float "+cls}><i>{icon}</i><span><small>{label}</small><b>{value}</b></span></div>}
function Mini({title,value}:{title:string;value:string}){return <div><i><IndianRupee/></i><small>{title}</small><b>{value}</b></div>}
function Progress({value}:{value:number}){return <div className="progress"><i style={{width:Math.min(100,Math.max(0,value))+"%"}}/></div>}
function Tab({on,icon,text,go}:{on:boolean;icon:React.ReactNode;text:string;go:()=>void}){return <button aria-selected={on} onClick={go}>{icon}<span>{text}</span></button>}
function Field({label,hint,value,change}:{label:string;hint?:string;value:number;change:(v:string)=>void}){return <label className="field"><span><b>{label}</b>{hint&&<small>{hint}</small>}</span><span><IndianRupee/><input type="number" min="0" value={value} onChange={e=>change(e.target.value)}/></span></label>}
function ResultHead({icon,over,value}:{icon:React.ReactNode;over:string;value:React.ReactNode}){return <div className="resultHead"><i>{icon}</i><span><small>{over}</small><h3>{value}</h3></span></div>}
function Note({children}:{children:React.ReactNode}){return <div className="note"><Lightbulb/><span><small>YOUR NEXT BEST MOVE</small><p>{children}</p></span></div>}
function Health({m,advice}:{m:any;advice:string}){return <div><ResultHead icon={<ShieldCheck/>} over="FINANCIAL HEALTH SCORE" value={<>{m.score}<em>/100</em></>}/><p className="statusline">{m.score>=75?"You have a strong base.":m.score>=50?"You are moving in the right direction.":"Your plan needs immediate changes."}</p><div className="metrics"><Kpi v={m.saveRate.toFixed(0)+"%"} l="Saving capacity"/><Kpi v={m.debtRate.toFixed(0)+"%"} l="Debt load"/><Kpi v={m.runway.toFixed(1)+" mo"} l="Safety runway"/></div><Note>{advice}</Note></div>}
function Budget({p,m}:{p:Profile;m:any}){const parts=[["Essentials",p.essentials,"#7da8ff"],["Lifestyle",p.lifestyle,"#ff8c72"],["Debt",p.debt,"#c6a5ff"],["Available",Math.max(0,m.free),"#48e0b5"]] as const;return <div><ResultHead icon={<BarChart3/>} over="MONTHLY BUDGET MAP" value={rupee.format(p.income)}/><div className="budgetbar">{parts.map(x=><i key={x[0]} style={{width:x[1]/Math.max(p.income,1)*100+"%",background:x[2]}}/>)}</div><div className="budgetlist">{parts.map(x=><div key={x[0]}><span><i style={{background:x[2]}}/>{x[0]}</span><b>{rupee.format(x[1])}</b><small>{Math.round(x[1]/Math.max(p.income,1)*100)}%</small></div>)}</div><Note>{m.free>=0?`You can direct ${rupee.format(m.free)} toward savings or faster debt repayment.`:`Your plan is short by ${rupee.format(Math.abs(m.free))}. Cut lifestyle costs first.`}</Note></div>}
function GoalView({goal,setGoal,p,m}:{goal:{target:number;months:number};setGoal:any;p:Profile;m:any}){const ok=m.free>=m.goalMonthly;return <div><ResultHead icon={<Goal/>} over="GOAL PLANNER" value="Emergency fund"/><div className="goalform"><label><small>Goal amount</small><span><IndianRupee/><input type="number" min="0" value={goal.target} onChange={e=>setGoal({...goal,target:Number(e.target.value)||0})}/></span></label><label><small>Timeline</small><span><CalendarDays/><input type="number" min="1" value={goal.months} onChange={e=>setGoal({...goal,months:Math.max(1,Number(e.target.value)||1)})}/><em>months</em></span></label></div><div className="goalanswer"><small>YOU NEED TO SAVE</small><b>{rupee.format(m.goalMonthly)}<em>/month</em></b><p className={ok?"ok":"bad"}>{ok?"✓ This goal fits your current cash flow.":`✕ You are short by ${rupee.format(m.goalMonthly-m.free)} per month.`}</p></div><Progress value={p.savings/Math.max(goal.target,1)*100}/></div>}
function Principle({n,t,p}:{n:string;t:string;p:string}){return <article><b>{n}</b><span><h3>{t}</h3><p>{p}</p></span></article>}

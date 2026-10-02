export type HealthInput={income:number;essentials:number;lifestyle:number;debt:number;savings:number;emergencySavings:number;dependants:number;loanBalance:number}
const n=(v:number)=>Number.isFinite(v)?Math.max(0,v):0;
export const monthlySurplus=(p:HealthInput)=>n(p.income)-n(p.essentials)-n(p.lifestyle)-n(p.debt);
export const savingsRate=(p:HealthInput)=>p.income>0?monthlySurplus(p)/p.income*100:0;
export const expenseRatio=(p:HealthInput)=>p.income>0?(n(p.essentials)+n(p.lifestyle))/p.income*100:0;
export const debtPaymentRatio=(p:HealthInput)=>p.income>0?n(p.debt)/p.income*100:0;
export const emergencyCoverage=(p:HealthInput)=>p.essentials>0?n(p.emergencySavings)/p.essentials:0;
const cap=(v:number,min=0,max=100)=>Math.min(max,Math.max(min,v));
export function healthScore(p:HealthInput){const score=Math.round(cap(savingsRate(p)*2.5,0,35)+cap(100-expenseRatio(p),0,25)+cap(100-debtPaymentRatio(p)*3,0,25)+cap(emergencyCoverage(p)*2.5,0,15));return cap(score)}
export const scoreCategory=(score:number)=>score>=75?"Strong foundation":score>=55?"Building steadily":score>=35?"Needs attention":"Critical reset";
export const goalRequired=(target:number,current:number,months:number)=>months>0?Math.max(0,n(target)-n(current))/months:Infinity;
export const goalMonths=(target:number,current:number,contribution:number)=>contribution>0?Math.ceil(Math.max(0,n(target)-n(current))/contribution):target<=current?0:Infinity;
export const emi=(amount:number,annualRate:number,months:number)=>{const r=n(annualRate)/1200;if(!months)return 0;return r===0?n(amount)/months:n(amount)*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1)};
export const totalInterest=(amount:number,rate:number,months:number)=>Math.max(0,emi(amount,rate,months)*months-n(amount));
export const compoundIllustration=(principal:number,rate:number,years:number)=>n(principal)*Math.pow(1+n(rate)/100,Math.max(0,years));
export function affordability(price:number,down:number,rate:number,months:number,maintenance:number,subscription:number,savings:number,disposable:number){const loan=Math.max(0,price-down), payment=emi(loan,rate,months), monthly=payment+n(maintenance)+n(subscription), share=disposable>0?monthly/disposable*100:100;const category=share<=20&&savings>=price*.15?"Buy now":share<=35?"Wait":share<=50?"Choose cheaper":"Avoid";return{loan,payment,interest:totalInterest(loan,rate,months),total:down+emi(loan,rate,months)*months+(maintenance+subscription)*months,monthly,share,category}}

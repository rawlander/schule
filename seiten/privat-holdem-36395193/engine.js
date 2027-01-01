// Texas Hold'em für 2 bis 6: reine Spielregeln, ohne Oberfläche. Karte = 0..51, Wert = k%13 (0=2 … 12=Ass), Farbe = k/13|0
(function(root){
'use strict';
function zufall(n){const g=Math.floor(2**32/n)*n,a=new Uint32Array(1);do{root.crypto.getRandomValues(a)}while(a[0]>=g);return a[0]%n}
function deck(){const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=zufall(i+1);[d[i],d[j]]=[d[j],d[i]]}return d}
const EIN=['Zwei','Drei','Vier','Fünf','Sechs','Sieben','Acht','Neun','Zehn','Bube','Dame','König','Ass'];
const MEHR=['Zweien','Dreien','Vieren','Fünfen','Sechsen','Siebenen','Achten','Neunen','Zehnen','Buben','Damen','Könige','Asse'];
function wert5(c){
 const r=c.map(k=>k%13).sort((a,b)=>b-a),flush=c.every(k=>(k/13|0)===(c[0]/13|0));
 const z={};r.forEach(x=>z[x]=(z[x]||0)+1);
 const g=Object.keys(z).map(Number).sort((a,b)=>z[b]-z[a]||b-a),m=g.map(x=>z[x]);
 let st=-1;if(g.length===5){if(r[0]-r[4]===4)st=r[0];else if(r[0]===12&&r[1]===3)st=3}
 if(flush&&st>=0)return[8,st];if(m[0]===4)return[7,...g];if(m[0]===3&&m[1]===2)return[6,...g];
 if(flush)return[5,...r];if(st>=0)return[4,st];if(m[0]===3)return[3,...g];
 if(m[0]===2&&m[1]===2)return[2,...g];if(m[0]===2)return[1,...g];return[0,...r];
}
function vgl(a,b){for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]??-1)-(b[i]??-1);if(d)return d}return 0}
function beste(k){let b=null,w=null;const n=k.length;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let l=j+1;l<n;l++)for(let m=l+1;m<n;m++)for(let o=m+1;o<n;o++){const c=[k[i],k[j],k[l],k[m],k[o]],v=wert5(c);if(!b||vgl(v,b)>0){b=v;w=c}}
 return{v:b,c:w}}
function name(v){const[a,x,y]=v;switch(a){
 case 8:return x===12?'Royal Flush':'Straight Flush bis '+EIN[x];case 7:return'Vierling '+MEHR[x];case 6:return`Full House, ${MEHR[x]} und ${MEHR[y]}`;
 case 5:return'Flush, '+EIN[x]+' hoch';case 4:return'Straße bis '+EIN[x];case 3:return'Drilling '+MEHR[x];case 2:return`Zwei Paare, ${MEHR[x]} und ${MEHR[y]}`;
 case 1:return'Ein Paar '+MEHR[x];default:return'Höchste Karte '+EIN[x]}}
const MAX=6;
function spieler(id,name,art,stack,stufe){return{id,name,art,stufe,stack,bet:0,tot:0,fold:true,drin:false,acted:false,nurCall:false,hole:[],letzte:'',bereit:false,weg:false}}
function neu(o){return{v:1,hand:0,btn:null,start:o.start,sb:o.sb,auf:o.auf,P:[],board:[],deck:[],turn:-1,cur:0,minR:o.sb*2,phase:'warten',res:null,zeig:false}}
const blind=S=>S.sb*2**Math.min(S.auf?Math.floor(Math.max(0,S.hand-1)/S.auf):0,8);
const lebt=p=>p.stack>0&&!p.weg,dabei=p=>p.drin&&!p.fold,topf=S=>S.P.reduce((a,p)=>a+p.tot,0);
function weiter(S,i,f){for(let k=1;k<=S.P.length;k++){const j=(i+k)%S.P.length;if(f(S.P[j],j))return j}return -1}
function setze(p,x){x=Math.min(x,p.stack);p.stack-=x;p.bet+=x;p.tot+=x;return x}
function geben(S){
 let b=S.P.findIndex(p=>p.id===S.btn);b=S.P.length?weiter(S,b<0?zufall(S.P.length):b,lebt):-1;const bid=b<0?null:S.P[b].id;
 S.P=S.P.filter(p=>!p.weg);if(S.P.filter(lebt).length<2)return false;
 S.v++;S.hand++;S.btn=bid;b=S.P.findIndex(p=>p.id===bid);S.board=[];S.res=null;S.zeig=false;S.phase='preflop';S.deck=deck();
 for(const p of S.P){p.drin=p.stack>0;Object.assign(p,{bet:0,tot:0,fold:!p.drin,acted:false,nurCall:false,letzte:p.drin?'':'Ausgeschieden',bereit:false,hole:p.drin?[S.deck.pop(),S.deck.pop()]:[]})}
 const zwei=S.P.filter(p=>p.drin).length===2,s=zwei?b:weiter(S,b,p=>p.drin),g=weiter(S,s,p=>p.drin),bb=blind(S)*2;
 S.P[s].letzte='Small Blind '+setze(S.P[s],bb/2);S.P[g].letzte='Big Blind '+setze(S.P[g],bb);
 const r=S.P.filter(p=>p.drin).map(p=>p.bet+p.stack).sort((x,y)=>y-x)[1];
 S.cur=Math.max(Math.min(bb,r),...S.P.map(p=>p.bet));S.minR=bb;dran(S,g);return true}
function dran(S,von){
 const akt=S.P.filter(dabei);if(akt.length===1)return allein(S);
 const mit=akt.filter(p=>p.stack>0);
 if(mit.length===1&&mit[0].bet>=S.cur)S.turn=-1;else S.turn=weiter(S,von,p=>dabei(p)&&p.stack>0&&(!p.acted||p.bet<S.cur));
 if(S.turn<0)strassenende(S)}
function erlaubt(S,i){
 if(S.turn!==i||i<0)return null;const p=S.P[i],call=Math.min(Math.max(0,S.cur-p.bet),p.stack);
 const cap=Math.max(...S.P.filter((q,j)=>j!==i&&dabei(q)).map(q=>q.bet+q.stack)),max=Math.min(p.bet+p.stack,cap);
 return{call,kann:!p.nurCall&&max>S.cur,min:Math.min(S.cur+S.minR,max),max}}
function zug(S,i,a){
 const e=erlaubt(S,i);if(!e||!a)return false;const p=S.P[i];
 if(a.t==='fold'){if(!e.call)return false;p.fold=true;p.letzte='Passt'}
 else if(a.t==='call'){setze(p,e.call);p.letzte=p.stack?(e.call?'Geht mit '+e.call:'Schiebt'):'All-in '+p.bet}
 else if(a.t==='raise'){const x=Math.floor(Number(a.x));if(!e.kann||!(x>=e.min&&x<=e.max))return false;
  const vor=S.cur,d=x-vor;setze(p,x-p.bet);S.cur=x;
  for(const q of S.P)if(q!==p){if(d>=S.minR){q.acted=false;q.nurCall=false}else if(q.acted)q.nurCall=true}
  S.minR=Math.max(S.minR,d);p.letzte=(p.stack?(vor?'Erhöht auf ':'Setzt '):'All-in ')+x}
 else return false;
 p.acted=true;S.v++;dran(S,i);return true}
function einsammeln(S){const b=S.P.map(p=>p.bet).sort((x,y)=>y-x),p=S.P.find(q=>q.bet===b[0]);if(b[0]>(b[1]||0)){const d=b[0]-(b[1]||0);p.stack+=d;p.tot-=d}
 for(const q of S.P){q.bet=0;q.acted=false;q.nurCall=false}S.cur=0;S.minR=blind(S)*2}
function strassenende(S){einsammeln(S);S.turn=-1;
 if(S.P.filter(p=>dabei(p)&&p.stack>0).length<2){if(S.board.length===5)return zeigen(S);S.zeig=true;S.phase='lauf';return}
 if(S.board.length===5)return zeigen(S);karten(S);for(const p of S.P)if(dabei(p)&&p.stack)p.letzte='';
 dran(S,S.P.findIndex(p=>p.id===S.btn))}
function karten(S){S.deck.pop();const n=S.board.length?1:3;for(let i=0;i<n;i++)S.board.push(S.deck.pop());S.phase=['','','','flop','turn','river'][S.board.length]}
// nächster automatischer Schritt, wenn nicht mehr gesetzt werden kann
function schritt(S){if(S.phase!=='lauf')return false;S.v++;if(S.board.length===5)zeigen(S);else{karten(S);S.phase='lauf'}return true}
function toepfe(S){const t=[];let vor=0;const st=[...new Set(S.P.filter(dabei).map(p=>p.tot))].sort((a,b)=>a-b);
 for(const s of st){t.push({x:S.P.reduce((a,p)=>a+Math.min(p.tot,s)-Math.min(p.tot,vor),0),wer:S.P.map((p,i)=>i).filter(i=>dabei(S.P[i])&&S.P[i].tot>=s)});vor=s}
 const rest=topf(S)-t.reduce((a,b)=>a+b.x,0);if(rest&&t.length)t[t.length-1].x+=rest;return t}
function zeigen(S){S.zeig=true;const pot=topf(S),b=S.P.map(p=>dabei(p)?beste([...p.hole,...S.board]):null),g=S.P.map(()=>0),T=[],bi=S.P.findIndex(p=>p.id===S.btn);
 for(const t of toepfe(S)){let w=[];for(const i of t.wer){const d=w.length?vgl(b[i].v,b[w[0]].v):1;if(d>0)w=[i];else if(!d)w.push(i)}
  const n=S.P.length;w.sort((x,y)=>(x-bi-1+n)%n-(y-bi-1+n)%n);const h=Math.floor(t.x/w.length);let r=t.x-h*w.length;for(const i of w){g[i]+=h+(r-->0?1:0)}T.push({x:t.x,w,einer:t.wer.length<2})}
 fertig(S,{art:'show',pot,g,T,n:b.map(x=>x&&name(x.v)),c:b[T[0].w[0]].c})}
function allein(S){einsammeln(S);const pot=topf(S),i=S.P.findIndex(dabei);fertig(S,{art:'fold',pot,g:S.P.map((p,j)=>j===i?pot:0),T:[{x:pot,w:[i]}],n:null,c:null})}
function fertig(S,res){res.g.forEach((x,i)=>S.P[i].stack+=x);for(const p of S.P)p.tot=0;S.res=res;S.turn=-1;S.cur=0;S.deck=[];S.phase=S.P.filter(lebt).length>1?'ende':'aus'}
function sicht(S,i){const x={...S,pot:topf(S),erl:erlaubt(S,i),bl:blind(S),ich:i,btn:S.P.findIndex(p=>p.id===S.btn)};delete x.deck;
 x.P=S.P.map((p,j)=>{const q={...p,hole:j===i||(S.zeig&&!p.fold)?p.hole:p.hole.map(()=>-1)};delete q.id;return q});return x}

/* Bot: kennt nur seine eigenen Karten und den Tisch. Gewinnchance per Zufallssimulation, dann Pot-Odds. */
const STUFE={leicht:{n:60,rausch:.2,mut:.55,bluff:.04,locker:.16,lesen:0},mittel:{n:160,rausch:.08,mut:.75,bluff:.07,locker:.03,lesen:.1},stark:{n:320,rausch:.025,mut:.9,bluff:.1,locker:0,lesen:.2}};
function chance(hole,board,geg,n){const weg=new Set([...hole,...board]),rest=[...Array(52).keys()].filter(k=>!weg.has(k)),br=5-board.length,z=br+2*geg;let s=0;
 for(let r=0;r<n;r++){for(let i=0;i<z;i++){const j=i+Math.floor(Math.random()*(rest.length-i));[rest[i],rest[j]]=[rest[j],rest[i]]}
  const b=[...board,...rest.slice(0,br)],m=beste([...hole,...b]).v;let t=1,ok=true;for(let g=0;g<geg&&ok;g++){const d=vgl(m,beste([rest[br+2*g],rest[br+2*g+1],...b]).v);if(d<0)ok=false;else if(!d)t++}if(ok)s+=1/t}
 return s/n}
function bot(S,i){const e=erlaubt(S,i);if(!e)return null;const p=S.P[i],L=STUFE[p.stufe]||STUFE.mittel,geg=S.P.filter((q,j)=>j!==i&&dabei(q)).length,pot=topf(S),R=Math.random;
 let q=chance(p.hole,S.board,geg,Math.round(L.n/Math.sqrt(geg)));
 const druck=e.call/Math.max(1,pot);q-=L.lesen*Math.min(1,druck)*(1-q)*(S.board.length?1:.6);q+=(R()-.5)*2*L.rausch;
 const fair=1/(geg+1),rel=q/fair,bb=blind(S)*2;
 const auf=f=>{let x=S.cur+Math.max(S.minR,Math.round((pot+e.call)*f/bb*2)*bb/2);x=Math.max(e.min,Math.min(e.max,Math.round(x)));if(x>p.bet+p.stack*.7&&rel>1.45)x=e.max;return{t:'raise',x}};
 if(!e.call){if(e.kann&&((rel>1.35&&R()<L.mut)||R()<L.bluff))return auf(.4+R()*.45);return{t:'call'}}
 const odds=e.call/(pot+e.call);
 if(e.kann&&(rel>1.75||q>.78)&&q>odds+.12&&R()<L.mut*.75)return auf(.55+R()*.5);
 if(q+L.locker>odds+(S.board.length?.03:.01)+(e.call>p.stack*.5?.05:0))return{t:'call'};
 if(e.kann&&druck<.5&&R()<L.bluff*.4)return auf(.6);
 return{t:'fold'}}
root.Holdem={MAX,neu,spieler,geben,zug,schritt,sicht,erlaubt,beste,name,vgl,wert5,blind,bot,lebt,dabei,toepfe,chance};
})(typeof globalThis!=='undefined'?globalThis:window);

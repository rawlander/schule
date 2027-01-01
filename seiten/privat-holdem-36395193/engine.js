// Texas Hold'em für zwei: reine Spielregeln, ohne Oberfläche. Karte = 0..51, Wert = k%13 (0=2 … 12=Ass), Farbe = k/13|0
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
function neu(o){return{v:1,hand:0,btn:1,start:o.start,sb:o.sb,auf:o.auf,stack:[o.start,o.start],bet:[0,0],pot:0,board:[],hole:[[],[]],deck:[],turn:-1,acted:[false,false],minR:o.sb*2,phase:'ende',letzte:['',''],bereit:[false,false],res:null,zeig:false}}
function blind(S){const s=S.auf?Math.floor((S.hand-1)/S.auf):0;return S.sb*2**Math.min(s,8)}
function geben(S){
 S.v++;S.hand++;S.btn=1-S.btn;S.bet=[0,0];S.pot=0;S.board=[];S.acted=[false,false];S.letzte=['',''];S.bereit=[false,false];S.res=null;S.zeig=false;S.phase='preflop';
 S.deck=deck();const nb=1-S.btn;S.hole=[[],[]];for(let i=0;i<2;i++){S.hole[nb].push(S.deck.pop());S.hole[S.btn].push(S.deck.pop())}
 const sb=blind(S),z=(p,x)=>{x=Math.min(x,S.stack[p]);S.stack[p]-=x;S.bet[p]+=x};
 z(S.btn,sb);z(nb,sb*2);S.letzte[S.btn]='Small Blind '+S.bet[S.btn];S.letzte[nb]='Big Blind '+S.bet[nb];S.minR=sb*2;S.turn=S.btn;
 const p=S.btn,o=nb;if(!S.stack[p]||(!S.stack[o]&&S.bet[p]>=S.bet[o]))schluss(S);
 return S}
function erlaubt(S,p){
 if(S.turn!==p)return null;const o=1-p,call=Math.min(Math.max(0,S.bet[o]-S.bet[p]),S.stack[p]);
 const max=Math.min(S.bet[p]+S.stack[p],S.bet[o]+S.stack[o]),kann=S.stack[o]>0&&max>S.bet[o]&&S.stack[p]>call;
 return{call,kann,min:Math.min(S.bet[o]+S.minR,max),max}}
function zug(S,p,a){
 const e=erlaubt(S,p);if(!e||!a)return false;const o=1-p;
 if(a.t==='fold'){if(!e.call)return false;S.letzte[p]='Passt';S.v++;gewinn(S,o,'fold');return true}
 if(a.t==='call'){S.stack[p]-=e.call;S.bet[p]+=e.call;S.letzte[p]=e.call?(S.stack[p]?'Geht mit '+e.call:'All-in '+S.bet[p]):'Schiebt'}
 else if(a.t==='raise'){const x=Math.floor(Number(a.x));if(!e.kann||!(x>=e.min&&x<=e.max))return false;
  const vor=S.bet[o],d=x-S.bet[p];S.stack[p]-=d;S.bet[p]=x;S.minR=Math.max(S.minR,x-vor);S.acted[o]=false;S.letzte[p]=(S.stack[p]?(vor?'Erhöht auf ':'Setzt '):'All-in ')+x}
 else return false;
 S.acted[p]=true;S.v++;
 if(S.bet[0]===S.bet[1]?S.acted[0]&&S.acted[1]:S.bet[p]<S.bet[o])schluss(S);else S.turn=o;
 return true}
function einsammeln(S){const d=S.bet[0]-S.bet[1];if(d){const p=d>0?0:1;S.stack[p]+=Math.abs(d);S.bet[p]-=Math.abs(d)}S.pot+=S.bet[0]+S.bet[1];S.bet=[0,0]}
function schluss(S){einsammeln(S);S.acted=[false,false];
 if(!S.stack[0]||!S.stack[1]){S.turn=-1;S.zeig=true;S.phase='lauf';return}
 if(S.board.length===5)return zeigen(S);strasse(S);S.turn=1-S.btn;S.minR=blind(S)*2;S.letzte=['','']}
function strasse(S){S.deck.pop();const n=S.board.length?1:3;for(let i=0;i<n;i++)S.board.push(S.deck.pop());S.phase=['','','','flop','turn','river'][S.board.length]}
// nächster automatischer Schritt, wenn jemand All-in ist
function schritt(S){if(S.phase!=='lauf')return false;S.v++;if(S.board.length===5)zeigen(S);else{strasse(S);S.phase='lauf'}return true}
function zeigen(S){S.turn=-1;S.zeig=true;const b=[0,1].map(p=>beste([...S.hole[p],...S.board])),d=vgl(b[0].v,b[1].v);
 if(d)gewinn(S,d>0?0:1,'show',b);else{const h=Math.floor(S.pot/2),o=1-S.btn;S.stack[S.btn]+=h;S.stack[o]+=S.pot-h;S.res={w:-1,pot:S.pot,art:'show',n:b.map(x=>name(x.v)),c:b[0].c};fertig(S)}}
function gewinn(S,p,art,b){if(art==='fold')einsammeln(S);S.stack[p]+=S.pot;S.res={w:p,pot:S.pot,art,n:b?b.map(x=>name(x.v)):null,c:b?b[p].c:null};fertig(S)}
function fertig(S){S.turn=-1;S.pot=0;S.deck=[];S.phase=S.stack[0]&&S.stack[1]?'ende':'aus'}
function sicht(S,p){const o=1-p,x={...S,deck:undefined,erl:erlaubt(S,p),bl:blind(S)};x.hole=[0,1].map(i=>i===p||S.zeig?S.hole[i]:S.hole[i].map(()=>-1));return x}
root.Holdem={neu,geben,zug,schritt,sicht,erlaubt,beste,name,vgl,wert5,blind};
})(typeof globalThis!=='undefined'?globalThis:window);

// Poker lernen: geführte Übungshände, Quiz und Tipps. Nutzt die Regeln aus engine.js
(function(root){
'use strict';
const K=s=>s?s.split(' ').map(x=>'23456789TJQKA'.indexOf(x[0])+13*'shdc'.indexOf(x[1])):[];
const bis=(n,t)=>({ok:a=>a.t==='raise'&&a.x<=n,nein:a=>a.t==='raise'?`So viel muss es nicht sein. Bleib bei höchstens ${n}, zum Beispiel mit „Min“ oder „½ Pot“.`:t||'Probier es hier einmal mit „Setzen“ oder „Erhöhen“.'});
const nur=(t,x)=>({ok:a=>a.t===t,nein:()=>x});
const frei=n=>({ok:a=>a.t==='call'||a.t==='raise'&&a.x<=n,nein:a=>a.t==='fold'?'Passen wäre schade, deine Hand ist gut.':`Bleib bei höchstens ${n}.`});
// g: wer gibt (0 = du, 1 = Berta), ich/bot/tisch: feste Karten, s: Schritte (i = Erklärung, d = du handelst, b = Berta handelt, l = Karten laufen durch)
const L=[
{n:'So läuft eine Hand',k:'Blinds, Flop, Turn, River und Aufdecken',g:0,ich:'Ah Qs',bot:'Kc 8h',tisch:'Qd 8s 3c 5h Ac',s:[
 {i:'Das sind deine zwei Karten: Ass und Dame. Nur du siehst sie. Ein guter Start!',z:'#ich .kk'},
 {i:'Vor jeder Hand gibt es Pflichteinsätze, die Blinds. Du hast 10 gezahlt, Berta 20. So liegt immer etwas im Pot.',z:'#topf'},
 {d:'Zum Mitspielen fehlen dir 10 Chips. Tippe auf „Mitgehen 10“.',...nur('call','Tippe diesmal auf „Mitgehen 10“, damit du den ganzen Ablauf siehst.')},
 {b:{t:'call'}},
 {i:'Das ist der Flop: drei Karten, die allen gehören. Mit der Dame auf dem Tisch hast du jetzt ein Paar Damen.',z:'#board'},
 {b:{t:'call'}},
 {d:'Berta hat geschoben, also nichts gesetzt. Du hast das höchste Paar am Tisch. Tippe auf „Setzen“ und wähl einen Betrag.',...bis(200)},
 {b:{t:'call'}},{b:{t:'call'}},
 {d:'Der Turn ist die vierte Karte. Die Fünf hilft dir nicht, schadet aber auch nicht. Schieb oder setz noch einmal.',...frei(250)},
 {b:{t:'call'}},{b:{t:'call'}},
 {d:'Der River, die letzte Karte: ein Ass! Jetzt hast du zwei Paare. Setz ruhig noch etwas.',...frei(400)},
 {b:{t:'call'}},
 {e:'Aufgedeckt! Du hast zwei Paare, Berta nur ein Paar Achten. Es zählen immer die besten fünf Karten aus deinen zwei und den fünf auf dem Tisch.'}]},
{n:'Passen können',k:'Warum schwache Karten weg müssen',g:1,ich:'7c 2h',bot:'Ad Kd',tisch:'Ks Td 4c 8s Jh',s:[
 {i:'Sieben und Zwei in zwei Farben: kein Paar, nichts Hohes, und für eine Straße liegen sie zu weit auseinander. Am vollen Tisch gilt das als schwächste Starthand.',z:'#ich .kk'},
 {b:{t:'raise',x:80}},
 {d:'Berta erhöht auf 80. Du müsstest 60 nachzahlen, mit fast nichts auf der Hand. Tippe auf „Passen“.',...nur('fold','Das wird teuer. Mit Sieben und Zwei ist „Passen“ die bessere Wahl.')},
 {e:'Richtig! Das hat dich nur den Blind von 20 gekostet. Gute Spieler werfen viele Hände weg. Für den Anfang: Spiel mit Paaren, mit zwei hohen Karten und mit Ass plus guter zweiter Karte.'}]},
{n:'Starke Hände ausspielen',k:'Selbst setzen, damit der Pot wächst',g:0,ich:'9s 9h',bot:'Kh Tc',tisch:'9d Kc 4s 2h 7d',s:[
 {d:'Zwei Neunen auf der Hand! Ein fertiges Paar ist vor dem Flop stark. Tippe auf „Erhöhen“.',...bis(100)},
 {b:{t:'call'}},
 {i:'Auf dem Flop liegt noch eine Neun. Du hast einen Drilling, und man sieht ihn dir nicht an.',z:'#board'},
 {b:{t:'call'}},
 {d:'Berta schiebt. Setz jetzt, denn von allein wird der Pot nicht größer.',...bis(150,'Wenn du schiebst, sieht Berta die nächste Karte umsonst. Setz lieber.')},
 {b:{t:'call'}},{b:{t:'call'}},
 {d:'Sie geht mit, hat also vermutlich etwas getroffen. Setz weiter.',...bis(250,'Deine Hand ist sehr stark. Setz weiter!')},
 {b:{t:'call'}},{b:{t:'call'}},
 {d:'Letzte Runde. Auch hier lohnt sich ein Einsatz: Mit einem Paar Könige würde Berta wohl noch bezahlen.',...frei(450)},
 {b:{t:'call'}},
 {e:'Berta hatte ein Paar Könige und hat jedes Mal bezahlt. Mit starken Händen setzt du selbst. Wer nur schiebt, gewinnt kleine Pötte.'}]},
{n:'Rechnen: Lohnt sich das Mitgehen?',k:'Outs zählen und Pot-Odds schätzen',g:1,bs:120,ich:'As 6s',bot:'Kd Qc',tisch:'Ks 9s 2d Tc 3s',s:[
 {b:{t:'raise',x:60}},
 {d:'Ass und Sechs, beide in Pik. Berta erhöht auf 60. Geh diesmal mit.',...nur('call','Geh hier mit, dann kommt gleich die Rechnung.')},
 {i:'Zwei weitere Pik auf dem Tisch. Mit vier Pik fehlt dir nur noch eins zum Flush.',z:'#board'},
 {d:'Du bist zuerst dran. Schieb und schau, was Berta macht.',...nur('call','Tippe auf „Schieben“.')},
 {b:{t:'raise',x:60}},
 {i:'Berta geht mit 60 All-in. Im Pot liegen 180, du müsstest 60 zahlen. 60 von dann 240 sind 25 Prozent. So oft musst du mindestens gewinnen, damit es sich lohnt.',z:'#topf'},
 {i:'Es gibt 13 Pik, vier siehst du schon. Neun helfen dir noch, das sind deine „Outs“. Faustregel: Kommen noch zwei Karten, rechne Outs mal 4. Das sind rund 36 Prozent.',z:'#ich .kk'},
 {d:'36 Prozent Chance, 25 brauchst du. Was machst du?',...nur('call','Rechne noch einmal: Du gewinnst öfter, als es dich kostet. Mitgehen lohnt sich.')},
 {l:1},
 {e:'Flush auf dem River! Mitgehen wäre auch ohne das Pik richtig gewesen, denn auf Dauer zahlt sich die Rechnung aus. Kommt nur noch eine Karte, nimmst du Outs mal 2.'}]},
{n:'Ein kleiner Bluff',k:'Gewinnen ohne gute Karten',g:0,ich:'Js Ts',bot:'Qh 5c',tisch:'Ad 7c 3h 2s 8d',s:[
 {d:'Bube und Zehn in einer Farbe, ganz ordentlich. Du gibst, das ist ein Vorteil: Nach dem Flop bist du immer als Letzter dran. Geh mit.',...nur('call','Geh hier erst einmal nur mit.')},
 {b:{t:'call'}},{b:{t:'call'}},
 {d:'Der Flop hilft dir nicht. Berta schiebt. Schieb auch und beobachte weiter.',...nur('call','Warte noch eine Runde. Tippe auf „Schieben“.')},
 {b:{t:'call'}},
 {d:'Berta schiebt schon wieder. Das sieht schwach aus, und auf dem Tisch liegt ein Ass, das du haben könntest. Setz etwa den halben Pot oder den ganzen.',...bis(100,'Mit Bube hoch gewinnst du beim Aufdecken kaum. Setz etwas, dann kann Berta passen.')},
 {b:{t:'fold'}},
 {e:'Berta passt, und du gewinnst ohne ein einziges Paar. Bluffe selten und am besten gegen wenige Gegner, die Schwäche zeigen. Gegen jemanden, der immer mitgeht, lass es.'}]}
];
function baue(i){
 const l=L[i],H=root.Holdem,S=H.neu({start:1000,sb:10,auf:0});S.P.push(H.spieler('ich','Du','h',1000),H.spieler('berta','Berta','b',l.bs||1000,'leicht'));
 S.btn=l.g?'ich':'berta';H.geben(S);S.P[0].hole=K(l.ich);S.P[1].hole=K(l.bot);
 const t=K(l.tisch),weg=new Set([...K(l.ich),...K(l.bot),...t]),r=[...Array(52).keys()].filter(k=>!weg.has(k));
 S.deck=[r[0],r[1],t[4],r[2],t[3],r[3],t[2],t[1],t[0],r[4]];return S}
function frage(){const H=root.Holdem;for(;;){const d=[...Array(52).keys()];for(let i=0;i<9;i++){const j=i+Math.floor(Math.random()*(52-i));[d[i],d[j]]=[d[j],d[i]]}
 const a=d.slice(0,2),b=d.slice(2,4),t=d.slice(4,9),x=H.beste([...a,...t]),y=H.beste([...b,...t]),v=H.vgl(x.v,y.v);
 if(Math.max(x.v[0],y.v[0])<2&&Math.random()<.75)continue;if(!v&&Math.random()<.5)continue;
 return{a,b,t,w:v>0?0:v<0?1:2,n:[H.name(x.v),H.name(y.v)],c:v<0?y.c:x.c,gleich:x.v[0]===y.v[0]}}}
function tipp(S,i){const H=root.Holdem,e=H.erlaubt(S,i);if(!e)return'';const p=S.P[i],g=S.P.filter((q,j)=>j!==i&&H.dabei(q)).length,c=H.chance(p.hole,S.board,g,500),pot=S.P.reduce((a,q)=>a+q.tot,0),fair=1/(g+1),pr=x=>Math.round(x*100);
 const hand=S.board.length?H.name(H.beste([...p.hole,...S.board]).v):null;let t=`Chance etwa <b>${pr(c)} %</b> gegen ${g===1?'eine zufällige Hand':g+' zufällige Hände'}${hand?` (${hand})`:''}. `;
 if(!e.call){t+=c>fair*1.35&&e.kann?'Das ist überdurchschnittlich: <b>Setzen</b> lohnt sich, etwa der halbe Pot.':'Keine starke Hand: <b>Schieben</b> kostet nichts.';return t}
 const br=e.call/(pot+e.call),gross=e.call>pot*.45&&S.board.length,ab=gross?.08:.02;t+=`Mitgehen kostet ${e.call} von dann ${pot+e.call}, du brauchst also <b>${pr(br)} %</b>. `;
 if(c>fair*1.75&&c>br+.15&&e.kann)t+='Stark: <b>Erhöhen</b> ist gut.';else if(c>br+ab)t+='<b>Mitgehen</b> lohnt sich.';else t+=c>br?'Knapp. Wer so viel setzt, hat oft mehr als eine zufällige Hand: eher <b>passen</b>.':'Zu teuer: <b>passen</b>.';
 return t}
root.Lernen={L,baue,frage,tipp,K};
})(typeof globalThis!=='undefined'?globalThis:window);

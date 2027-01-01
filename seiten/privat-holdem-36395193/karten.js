// Kartenbilder im Tropical-Offset-Stil. Jedes Motiv: viewBox 0 0 100 88, f = versetzte Farbflächen, i = Tinte, d = feine Striche
(function(root){
'use strict';
const stern=(x,y,r,c='')=>`<path class="${c}" d="M${x} ${y-r}L${x+r*.28} ${y-r*.28} ${x+r} ${y} ${x+r*.28} ${y+r*.28} ${x} ${y+r} ${x-r*.28} ${y+r*.28} ${x-r} ${y} ${x-r*.28} ${y-r*.28}Z"/>`;
const funkel=(...p)=>p.map(([x,y,r],i)=>`<g class="tw" style="--t:${-i*.9}s">${stern(x,y,r,'voll')}</g>`).join('');
const M=[
// 2 Sonnenbrille (zwei Gläser)
{f:`<path class="c-vio" d="M8 34Q28 27 46 35Q47 62 27 64Q9 62 8 34Z"/><path class="c-mag" d="M54 35Q72 27 92 34Q91 62 73 64Q53 62 54 35Z"/>`,
 i:`<path d="M8 34Q28 27 46 35Q47 62 27 64Q9 62 8 34Z"/><path d="M54 35Q72 27 92 34Q91 62 73 64Q53 62 54 35Z"/><path d="M46 39Q50 34 54 39M8 35Q3 28 7 20M92 35Q97 28 93 20"/>`,
 d:`<path class="hell" d="M16 52L29 36M23 56L37 39M62 52L75 36M69 56L83 39"/>${funkel([50,16,7],[84,76,5])}`},
// 3 Cocktail
{f:`<path class="c-cor" d="M19 30L77 30 48 60Z"/><circle class="c-cya" cx="76" cy="24" r="14"/><path class="c-mag" d="M20 14Q32 0 46 10L33 22Z"/>`,
 i:`<path d="M12 24L84 24 48 60ZM48 60L48 80M31 82Q48 77 66 82"/><circle cx="76" cy="21" r="14"/><path d="M33 24L31 15M17 16Q30 -1 47 11Q32 11 17 16Z"/>`,
 d:`<path d="M76 21L76 9M76 21L87 16M76 21L87 28M76 21L76 34M76 21L65 27M76 21L66 14M20 31L75 31M30 12L31 4"/>${funkel([12,52,6],[86,60,7])}<circle cx="42" cy="40" r="2.5"/><circle cx="53" cy="44" r="2"/>`},
// 4 Rollschuh (vier Rollen)
{f:`<path class="c-cya" d="M26 9L54 7 57 34Q82 38 86 53L86 60 22 60Z"/><path class="c-mag" d="M25 18L55 16 56 24 25 26Z"/><g class="c-gol"><circle cx="29" cy="75" r="8"/><circle cx="46" cy="75" r="8"/><circle cx="65" cy="75" r="8"/><circle cx="82" cy="75" r="8"/></g>`,
 i:`<path d="M26 7Q40 9 54 6L57 33Q83 37 87 52L87 59 22 59Q28 33 26 7ZM22 59L20 65 90 65 87 59M25 17Q40 19 55 15M25 25Q40 27 56 23"/><circle cx="28" cy="74" r="8"/><circle cx="45" cy="74" r="8"/><circle cx="64" cy="74" r="8"/><circle cx="81" cy="74" r="8"/>`,
 d:`<path d="M49 32L60 41M45 38L56 46M58 32L50 43M4 50L15 50M2 60L14 60M6 70L14 70"/><circle cx="28" cy="74" r="2"/><circle cx="45" cy="74" r="2"/><circle cx="64" cy="74" r="2"/><circle cx="81" cy="74" r="2"/>${funkel([78,20,8])}`},
// 5 Seestern (fünf Arme)
{f:`<path class="c-cor" d="M50 5Q57 8 60 29Q82 27 92 34Q90 42 69 51Q78 72 74 81Q66 82 50 65Q34 82 26 81Q22 72 31 51Q10 42 8 34Q18 27 40 29Q43 8 50 5Z"/>`,
 i:`<path d="M50 5Q57 8 60 29Q82 27 92 34Q90 42 69 51Q78 72 74 81Q66 82 50 65Q34 82 26 81Q22 72 31 51Q10 42 8 34Q18 27 40 29Q43 8 50 5Z"/><path d="M41 42Q43 38 45 42M55 42Q57 38 59 42M43 50Q50 57 57 50"/>`,
 d:`<circle cx="50" cy="15" r="1.6"/><circle cx="50" cy="23" r="1.6"/><circle cx="81" cy="35" r="1.6"/><circle cx="72" cy="38" r="1.6"/><circle cx="69" cy="73" r="1.6"/><circle cx="64" cy="64" r="1.6"/><circle cx="31" cy="73" r="1.6"/><circle cx="36" cy="64" r="1.6"/><circle cx="19" cy="35" r="1.6"/><circle cx="28" cy="38" r="1.6"/>${funkel([14,64,6],[87,66,7],[78,12,5])}`},
// 6 Kassette
{f:`<path class="c-vio" d="M8 15L92 13 93 75 7 76Z"/><path class="c-gol" d="M17 22L83 21 83 52 17 53Z"/><path class="c-mag" d="M17 43L83 42 83 52 17 53Z"/>`,
 i:`<path d="M8 15Q50 12 92 14Q94 45 92 75Q50 78 8 75Q6 45 8 15ZM17 22L83 21 83 52 17 53ZM27 75L32 62 68 62 73 75"/><circle cx="35" cy="40" r="8"/><circle cx="65" cy="40" r="8"/><path d="M43 33L57 33M43 47L57 47"/>`,
 d:`<path d="M24 28L58 27"/><g class="dreh"><path d="M35 34L35 46M29 40L41 40"/></g><g class="dreh"><path d="M65 34L65 46M59 40L71 40"/></g><circle cx="13" cy="20" r="1.5"/><circle cx="87" cy="19" r="1.5"/><circle cx="13" cy="70" r="1.5"/><circle cx="87" cy="70" r="1.5"/>`},
// 7 Boombox
{f:`<path class="c-mag" d="M6 27L94 26 94 79 6 80Z"/><circle class="c-cya" cx="25" cy="56" r="16"/><circle class="c-cya" cx="76" cy="56" r="16"/><path class="c-gol" d="M41 46L60 46 60 64 41 64Z"/>`,
 i:`<path d="M6 27Q50 24 94 26Q96 54 94 79Q50 82 6 79Q4 52 6 27ZM20 26Q20 8 30 8L70 8Q80 8 80 26"/><circle cx="24" cy="55" r="16"/><circle cx="76" cy="55" r="16"/><path d="M41 45L60 45 60 63 41 63Z"/>`,
 d:`<g class="box"><circle cx="24" cy="55" r="8"/></g><g class="box"><circle cx="76" cy="55" r="8"/></g><path d="M42 36L42 32M46 36L46 29M50 36L50 31M54 36L54 28M58 36L58 33M45 72L48 72M53 72L56 72"/><circle cx="46" cy="54" r="2.5"/><circle cx="55" cy="54" r="2.5"/>`},
// 8 Palmeninsel-Welle mit Surfbrett
{f:`<path class="c-gol" d="M58 3Q74 22 66 66L48 66Q42 24 58 3Z"/><path class="c-mag" d="M50 30L68 29 69 40 49 41Z"/><path class="c-cya" d="M2 62Q14 48 28 60Q42 72 54 60Q68 48 80 60Q90 68 98 60L98 86 2 86Z"/>`,
 i:`<path d="M58 3Q75 24 66 58M50 62Q41 24 58 3M58 5L58 60M49 30L70 29M48 40L70 39"/><path d="M2 62Q14 48 28 60Q42 72 54 60Q68 48 80 60Q90 68 98 60"/>`,
 d:`<g class="welle"><path d="M6 73Q16 66 26 73Q36 80 46 73Q56 66 66 73Q76 80 86 73M16 83Q26 77 36 83Q46 88 56 83Q66 77 76 83"/></g>${funkel([22,24,8],[86,26,6],[30,44,4])}`},
// 9 Flamingo
{f:`<path class="c-mag" d="M36 46Q52 32 74 42Q88 46 92 40Q88 58 70 61Q46 64 36 46Z"/><path class="c-mag" d="M36 50Q16 40 28 25Q38 15 29 9Q20 6 17 14L24 18Q30 17 24 23Q9 40 34 56Z"/><path class="c-gol" d="M17 12L8 21 18 20Z"/>`,
 i:`<path d="M36 46Q52 30 74 41Q87 45 92 38Q89 57 70 60Q46 63 34 52Q12 38 25 23Q31 15 24 15Q20 15 17 18Q7 25 7 20Q9 12 17 10Q25 3 32 11Q37 18 28 28Q22 37 36 46"/><path d="M58 61L58 84 66 84M64 60L78 68 62 73"/>`,
 d:`<path d="M52 46Q62 54 76 50M50 52Q60 58 70 55M60 42Q68 47 80 45M44 84L52 84M70 84L84 84"/><circle class="voll" cx="22" cy="11" r="1.8"/><path class="voll" d="M7 20L12 21 8 24Z"/>${funkel([50,16,8],[74,20,5])}`},
// 10 Keilsportwagen
{f:`<path class="c-cya" d="M3 58Q14 48 34 46L50 31 72 31 84 46 97 48 96 66 4 67Z"/><path class="c-vio" d="M40 45L52 34 62 34 62 45ZM66 34L71 34 79 45 66 45Z"/><path class="c-gol" d="M17 42L27 39 28 47 17 49Z"/><path class="strahl" d="M15 40L-2 32 -2 52 15 48Z"/>`,
 i:`<path d="M3 58Q14 48 34 46L50 30 72 30 84 45 97 47 96 65 88 66M70 67L34 67M14 67L4 66Q2 62 3 58M40 45L52 34 62 34 62 45ZM66 34L71 34 79 45 66 45Z"/><path d="M17 49L17 41 27 38 28 47M84 45L86 35 99 34"/><circle cx="24" cy="67" r="10"/><circle cx="79" cy="67" r="10"/>`,
 d:`<circle cx="24" cy="67" r="4"/><circle cx="79" cy="67" r="4"/><path d="M36 55L66 53M62 45L61 64M4 82L40 82M50 82L92 82M60 20L82 20M70 13L94 13"/>${funkel([22,18,7])}`},
// Bube: Kopfhörer, Stirnband
{f:`<path class="c-cya" d="M10 88Q12 68 36 66L64 66Q88 68 90 88Z"/><path class="haut" d="M33 26Q34 60 50 62Q66 60 67 26Z"/><path class="c-gol" d="M28 30Q26 4 52 5Q76 5 72 30L66 22 34 22Z"/><path class="c-mag" d="M32 22L68 21 68 29 32 30Z"/><path class="c-vio" d="M22 34L33 32 33 48 23 48ZM67 32L78 34 77 48 67 48Z"/>`,
 i:`<path d="M33 30Q33 59 50 62Q67 59 67 30M28 31Q23 5 50 5Q77 5 72 31M32 22Q50 18 68 21L68 29Q50 26 32 30Z"/><path d="M22 34L33 32 33 48 23 48ZM67 32L78 34 77 48 67 48ZM24 33Q18 1 50 0Q82 1 76 33"/><path d="M43 61L42 67 50 76 58 67 57 61M42 67Q12 68 10 88M58 67Q88 68 90 88"/><path d="M42 51Q50 57 59 49"/>`,
 d:`<path d="M39 37Q42 34 45 37M55 37Q58 34 61 37M50 38L48 46 52 46"/><path d="M40 12L44 19M50 9L51 17M60 11L57 18M24 76L26 88M76 76L74 88"/>${stern(33,79,5,'voll')}`},
// Dame: Sonnenhut, Ohrringe, Cat-Eye
{f:`<path class="c-vio" d="M29 28Q18 62 28 76L72 76Q83 60 71 28Z"/><path class="haut" d="M34 28Q34 58 50 62Q66 58 66 28Z"/><path class="c-mag" d="M14 88Q18 74 40 70L60 70Q82 74 86 88Z"/><path class="c-gol" d="M4 29Q28 20 32 19Q34 3 51 3Q67 3 69 18Q84 21 97 30Q52 20 4 29Z"/><path class="c-mag" d="M32 14L68 13 69 20 31 21Z"/>`,
 i:`<path d="M3 29Q26 20 32 19Q34 3 50 3Q67 3 69 18Q84 21 97 30Q50 18 3 29ZM32 20Q50 15 69 19"/><path d="M34 26Q34 56 50 62Q66 56 66 26M29 27Q17 62 30 76M71 27Q84 62 70 76"/><path d="M44 61L43 69Q17 73 14 88M56 61L57 69Q83 73 86 88M43 69Q50 78 57 69"/><path class="glas" d="M33 32L48 35Q47 44 41 43Q35 42 33 32ZM67 32L52 35Q53 44 59 43Q65 42 67 32Z"/>`,
 d:`<path d="M48 36Q50 34 52 36"/><path class="mund" d="M43 52Q47 49 50 51Q53 49 57 52Q50 58 43 52Z"/><circle class="voll" cx="31" cy="53" r="3"/><circle class="voll" cx="69" cy="53" r="3"/><path d="M25 42Q23 55 27 66M75 42Q77 55 73 66"/>${stern(76,12,6,'voll')}`},
// König: Krone, Bart, Pilotenbrille, Hawaiihemd
{f:`<path class="c-vio" d="M7 88Q9 69 35 66L65 66Q91 69 93 88Z"/><path class="haut" d="M31 24Q31 58 50 60Q69 58 69 24Z"/><path class="c-cor" d="M31 38Q38 48 50 45Q62 48 69 38Q70 68 50 71Q30 68 31 38Z"/><path class="c-gol" d="M29 24L25 3 39 13 50 0 61 13 75 3 71 24Z"/>`,
 i:`<path d="M29 24L25 3 39 13 50 0 61 13 75 3 71 24Q50 19 29 24Z"/><path d="M31 24L31 40Q29 67 50 71Q71 67 69 40L69 24M31 42Q38 49 43 46Q50 42 57 46Q62 49 69 42"/><path d="M40 69L34 66Q9 69 7 88M60 69L66 66Q91 69 93 88M36 66L50 84 64 66"/><path class="glas" d="M34 30L48 30Q48 41 41 41Q34 40 34 30ZM52 30L66 30Q66 40 59 41Q52 41 52 30Z"/><path d="M48 32Q50 30 52 32"/>`,
 d:`<path class="mund" d="M44 52Q50 50 56 52Q50 57 44 52Z"/><path d="M39 60L41 65M47 62L48 67M54 62L53 67M61 59L59 64"/><circle class="voll" cx="50" cy="13" r="2.5"/><circle class="voll" cx="37" cy="17" r="2"/><circle class="voll" cx="63" cy="17" r="2"/>${stern(22,80,5,'voll')}${stern(78,80,5,'voll')}`},
// Ass: Palme vor Sonne
{f:`<circle class="c-cor" cx="54" cy="42" r="33"/><path class="c-gol" d="M22 38Q24 9 54 9Q84 9 86 38Z"/><path class="c-cya" d="M2 76Q26 66 50 74Q76 82 98 72L98 88 2 88Z"/><path class="c-vio" d="M46 78Q56 52 46 30L52 28Q64 52 55 78Z"/>`,
 i:`<path d="M45 78Q55 52 46 31M55 78Q64 52 52 29"/><g class="wedel"><path d="M49 30Q32 12 12 26Q30 22 36 29Q42 25 49 30ZM49 30Q34 28 22 50Q34 38 41 41Q42 34 49 30ZM49 30Q50 8 32 4Q40 12 40 20M49 30Q58 6 78 8Q66 14 64 21Q56 22 49 30ZM49 30Q72 18 88 36Q72 30 66 36Q58 30 49 30ZM49 30Q66 34 70 54Q62 42 56 43Q54 34 49 30Z"/></g><path d="M2 76Q26 66 50 74Q76 82 98 72"/>`,
 d:`<path d="M51 42L58 40M53 50L60 49M53 58L60 58M51 66L59 67M10 83Q20 79 30 83M62 85Q72 82 82 85"/><circle class="voll" cx="47" cy="34" r="3"/><circle class="voll" cx="54" cy="34" r="3"/>${funkel([10,10,6],[92,14,5])}`}
];
const RUECK=`<svg class="rs" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7B2CBF"/><stop offset=".45" stop-color="#FF2A85"/><stop offset=".72" stop-color="#FF6B35"/><stop offset="1" stop-color="#FFD166"/></linearGradient></defs><path d="M0 0H100V140H0Z" fill="url(#hg)"/><circle cx="50" cy="66" r="31" fill="#FFD166"/><path d="M15 70H85M15 79H85M15 87.500H85M15 95H85" stroke="#FF4F63" stroke-width="3.500"/><path d="M0 98Q25 91 50 98T100 98V140H0Z" fill="#0D0924"/><path d="M12 108H46M58 108H88M26 117H74M10 126H38M54 126H92" stroke="#00F5D4" stroke-width="2.500" stroke-linecap="round"/><path d="M76 100Q84 66 72 38M72 38Q56 24 42 40M72 38Q58 38 54 56M72 38Q70 18 54 16M72 38Q84 18 98 26M72 38Q90 38 94 56" fill="none" stroke="#0D0924" stroke-width="6" stroke-linecap="round"/></svg>`;
root.Kartenbild={motiv:r=>{const m=M[r];return`<svg class="art" viewBox="-3 -2 106 92" aria-hidden="true"><g class="tf"><g transform="translate(3.5 2.5)">${m.f}</g></g><g class="ti">${m.i}</g><g class="td">${m.d}</g></svg>`},RUECK};
})(typeof globalThis!=='undefined'?globalThis:window);

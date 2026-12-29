// Each piece has a fixed hit area and a movable cutout. Both share the
// same silhouette so that lifting an object never cancels the hover.
const pieces = {
 folder: {
  box: '24 101 405 383',
  images: ['deskportrait.webp','deskportraitnight.webp',941,1672],
  outline: 'M24 247L49 241L43 218L62 214L57 194L210 158L207 138C205 133 190 131 190 121C190 104 222 96 233 108C242 118 228 125 231 137L235 153L351 126L358 152L367 150L377 186L382 185L429 389L420 392L422 405L96 483Q90 484 84 477Z M216 157L229 154L225 136C223 127 236 117 228 111C222 105 197 111 196 120C195 126 210 128 212 136Z'
 },
 cards: {
  box:'642 23 452 234',
  outline:'M642 74L700 62L696 48L789 26L794 43L889 24L899 65L946 73L950 55L1028 69L1025 85L1093 98L1063 257L879 225L880 216L683 254Z'
 },
 book: {
  box:'185 131 546 745',
  outline:'M199 204L606 132Q623 129 626 146L730 670Q732 681 722 685Q725 702 714 705L361 774L379 869L360 856L345 875L329 780L304 785Q290 787 288 775L186 224Q183 208 199 204Z'
 },
 tape: {
  box:'883 298 375 332',
  outline:'M884 410Q884 391 901 390L902 387L911 385L913 380L944 375L943 363Q943 360 948 359L977 354Q982 353 983 358L985 369L993 367L991 356Q990 352 994 351L1025 345Q1029 344 1030 349L1033 361L1040 360L1038 347Q1037 344 1041 343L1071 338Q1075 337 1076 342L1078 353L1088 352L1091 355L1106 352L1106 346L1110 344L1137 339L1139 342L1158 338L1161 342L1179 339L1176 321L1180 317L1177 301L1187 299L1190 315L1195 317L1198 335L1207 334Q1216 333 1218 344L1257 554Q1258 570 1243 575L935 629Q925 632 922 620L914 576L909 576L905 551L910 550L906 526L901 526L897 503L902 501L897 473L891 473L887 447L891 445Z'
 },
 phones: {
  box:'1322 45 282 303',
  outline:'M1329 191L1326 190L1332 159L1334 158Q1340 129 1352 112L1358 113L1369 96L1372 96C1453 -10 1629 67 1600 194L1602 197L1595 218L1592 218L1577 250L1578 251L1559 281L1555 281Q1543 300 1528 311C1527 323 1487 357 1466 345C1402 344 1449 261 1499 249C1521 242 1539 264 1533 296L1547 278L1546 275L1566 243L1570 244L1583 217L1582 214L1588 193L1591 192C1615 74 1452 3 1379 101L1378 105L1364 131L1360 131L1346 161L1348 164L1341 191L1337 191L1334 218Q1337 186 1349 189C1357 166 1399 168 1396 215C1396 247 1392 314 1344 277Q1332 277 1329 259C1317 255 1324 215 1329 191Z'
 },
 tin: {
  box:'681 680 493 224',
  outline:'M697 811C666 787 681 736 735 729L1118 681C1160 677 1178 731 1150 754Q1166 761 1168 784L1173 824Q1175 857 1146 861L735 903Q700 906 698 875L694 837Q692 821 697 811Z'
 },
 game: {
  box:'1306 556 253 307',
  outline:'M1392 568Q1399 552 1416 558L1546 602Q1562 607 1556 625L1479 845Q1472 866 1451 861L1319 814Q1301 809 1309 789Z'
 }
};

const table = document.querySelector('.table');
const base = table.dataset.images;
for (const [id,{box,outline,images}] of Object.entries(pieces)){
 const item = table.querySelector('.'+id);
 item.querySelector('span').append(document.createElement('i'));
 const [day,night,w,h] = images || ['deskday.webp','desknight.webp',1672,941];
 const [,,width,height] = box.split(' ');
 item.style.aspectRatio = width+' / '+height;
 item.insertAdjacentHTML('afterbegin',`
   <svg class="zone" aria-hidden="true" viewBox="${box}">
     <path id="shape-${id}" fill-rule="evenodd" clip-rule="evenodd" d="${outline}"/>
   </svg>
   <i class="lift">
     <svg class="object" viewBox="${box}" aria-hidden="true">
       <clipPath id="clip-${id}"><use href="#shape-${id}"/></clipPath>
       <g clip-path="url(#clip-${id})">
         <image href="${base}${day}" width="${w}" height="${h}"/>
         <image class="after-dark" href="${base}${night}" width="${w}" height="${h}"/>
       </g>
       <use class="surface" href="#shape-${id}"/>
     </svg>
   </i>`);
}

// Pointer events distinguish an actual hover from a tap on a hybrid device.
for (const target of table.querySelectorAll('a,button')) {
 target.addEventListener('pointerenter', e => {
  if(e.pointerType==='mouse'||e.pointerType==='pen') target.classList.add('under-pointer');
 });
 target.addEventListener('pointerleave', () => target.classList.remove('under-pointer'));
}

// Keep the three plugs connected when either end lifts or the layout changes.
const cord = document.querySelector('#cord');
const deck = table.querySelector('.tape .object');
const headset = table.querySelector('.phones .object');
function drawCord() {
 if (table.hidden) return;
 const origin = table.getBoundingClientRect();
 const player = deck.getScreenCTM(), band = headset.getScreenCTM();
 if (!player || !band) return;
 const point = (matrix,x,y) => {
  const p = new DOMPoint(x,y).matrixTransform(matrix);
  return [p.x-origin.left,p.y-origin.top];
 };
 const [x,y] = point(player,1183,305);
 const [l,v] = point(band,1348,272);
 const [r,b] = point(band,1465,340);
 const u = deck.clientWidth / 375;
 const mobile = matchMedia('(max-aspect-ratio: 11/10)').matches;
 const j = l+37*u;
 const k = mobile ? Math.max(b+54*u,y-78*u) : Math.max(b+98*u,y+128*u);
 const loop = mobile
  ? `C${x-12*u} ${y-107*u} ${x-151*u} ${y+12*u} ${x-243*u} ${y-22*u}
     C${l-146*u} ${y-64*u} ${l-65*u} ${k-144*u} ${l-40*u} ${k-39*u}
     Q${l-33*u} ${k+7*u} ${j} ${k}`
  : `C${x-25*u} ${y-142*u} ${x+123*u} ${y-164*u} ${x+100*u} ${y-34*u}
     S${j-139*u} ${k+29*u} ${j} ${k}`;
 const fork = mobile
  ? `M${l} ${v} C${l} ${v+48*u} ${l-78*u} ${k} ${j} ${k}`
  : `M${l} ${v} C${l+8*u} ${v+65*u} ${l-73*u} ${k-50*u} ${l-6*u} ${k-43*u}
     S${j+49*u} ${k-8*u} ${j} ${k}`;
 cord.setAttribute('d', `M${x} ${y} ${loop}
  C${j+66*u} ${k-7*u} ${r-54*u} ${b+45*u} ${r} ${b} ${fork}`);
}
new ResizeObserver(drawCord).observe(table);
let movingEnds=0;
function followCord(){
 drawCord();
 if(movingEnds) requestAnimationFrame(followCord);
}
for(const end of [deck,headset]){
 const holder=end.parentNode;
 holder.addEventListener('transitionrun',e=>{
  if(e.target===holder&&e.propertyName==='transform'&&++movingEnds===1)followCord();
 });
 for(const type of ['transitionend','transitioncancel'])holder.addEventListener(type,e=>{
  if(e.target===holder&&e.propertyName==='transform')movingEnds--;
 });
}
drawCord();

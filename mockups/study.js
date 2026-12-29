const $=s=>document.querySelector(s);
const variants=['Fraunces + DM Sans','Manrope + DM Sans','Plus Jakarta Sans + DM Sans','Manrope + DM Sans'];
const controls=[...document.querySelectorAll('.switch button')];
controls.forEach((b,n)=>b.onclick=()=>location.hash=['fern','fjord','clay','sage'][n]);
const mast=$('.mast'), drawer=$('#drawer'), narrow=matchMedia('(max-width: 960px)');
function moveNav(){
 drawer.close();
 if(narrow.matches && document.body.dataset.look==='3')drawer.append(mast);
 else $('.workspace').prepend(mast);
}
narrow.onchange=moveNav;
$('#menu').onclick=()=>drawer.showModal();
$('#dismiss').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
mast.addEventListener('click',e=>{if(e.target.closest('button'))drawer.close()},true);
function apply(){
 const n=Math.max(0,['#fern','#fjord','#clay','#sage'].indexOf(location.hash));
 controls.forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
 document.body.dataset.look=n;
 moveNav();
 $('.switch small').textContent=variants[n];
}
onhashchange=apply;apply();
const posts=[
 ['04','Mon','Monday coffee duo','Instagram','9:00 am','Draft','Two flat whites for ₹240. Bring a friend to June Café before noon today.','coffee'],
 ['06','Wed','Midweek special','WhatsApp','11:30 am','Scheduled','Enjoy a complimentary slice of orange cake with your lunch this Wednesday. Reply STOP to opt out.','orange'],
 ['08','Fri','Live music night','Google Business','4:00 pm','Scheduled','Friday jazz at June Café. Join us at 7 pm for a live acoustic set. Walk-ins welcome.','jazz']
];
const designs=[
 ['#c4d6af','#163f31','Coffee for two','<g transform="rotate(-10 160 156)"><path d="M53 131Q72 248 171 241Q251 244 265 131Z"/><path d="M245 151C325 100 311 204 233 206" stroke="currentColor" stroke-width="17" fill="none"/><ellipse cx="159" cy="131" rx="106" ry="27"/><ellipse cx="159" cy="132" rx="97" ry="21" fill="#f9efcd"/><ellipse cx="159" cy="138" rx="82" ry="14"/><path d="M76 160Q85 198 116 215" stroke="#c4d6af" stroke-width="7" fill="none"/></g><path d="M108 107Q56 62 124 34Q94 69 108 107M152 104C97 64 200 49 159 8C235 43 136 73 152 104M191 99Q177 69 227 47Q206 71 191 99"/><path d="M40 245Q141 223 289 234Q254 275 40 245"/>'],
 ['#ffda9e','#803b24','Citrus season','<circle cx="155" cy="151" r="115"/><circle cx="155" cy="151" r="105" fill="#fff3ce"/><g fill="#ed8337">'+Array.from({length:10},(_,j)=>'<path transform="rotate('+36*j+' 155 151)" d="M150 139L128 62Q153 51 182 62L160 139Z"/>').join('')+'</g><path d="M153 42Q200-12 281 25Q225 83 153 42" fill="#366144"/>'],
 ['#bcc6e7','#27365f','Friday jazz','<path d="M85 104L250 25V190C250 231 154 250 168 203Q177 177 230 174V80L104 141V230C96 277 8 270 22 232Q38 204 85 211Z"/><path d="M55 26Q56 63 90 64Q56 66 55 103Q53 65 18 64Q54 62 55 26M280 106L288 132L310 140L288 146L280 170L271 146L248 140L271 132Z" fill="#fff9ee"/>']
];
function poster(n){
 const [paper,ink,name,drawing]=designs[n];
 return '<svg role="img" aria-label="'+name+' poster" viewBox="0 0 360 382" style="background:'+paper+';color:'+ink+'"><g fill="currentColor"><text x="180" y="33" font-size="12" letter-spacing="4">JUNE CAFÉ</text><g transform="translate(20 41)">'+drawing+'</g><text x="180" y="351" font-family="fraunces" font-weight="600" font-size="39" letter-spacing="-2">'+name+'</text></g></svg>';
}
let selected=0;
function show(n){
 selected=n;
 $('#list').innerHTML=posts.map(([date,day,title,channel,time],j)=>'<button class="entry" aria-pressed="'+(j===n)+'" data-index="'+j+'"><time>'+day+'<strong>'+date+'</strong></time><span class="thumb">'+poster(j)+'</span><span>'+title+'<small>'+channel+' · '+time+'</small></span>'+icons.ArrowUpRight+'</button>').join('');
 const p=posts[n];
 $('#status').textContent=p[5];
 $('#art').innerHTML=poster(n);
 $('#channel').textContent=p[3]+' · '+p[1]+' '+p[0]+' Jan';
 $('#copy').textContent=p[6];
 $('#proofTitle').textContent=n===1?'Message preview':'Post preview';
 $('#review').innerHTML=(n===1?'Review message':'Review post')+icons.ArrowRight;
}
show(0);
document.querySelectorAll('i').forEach(i=>i.innerHTML=icons[i.textContent]);
$('#list').onclick=e=>{
 const b=e.target.closest('.entry');if(!b)return;
 show(+b.dataset.index);
 if(innerWidth<761) $('.proof').scrollIntoView();
 else document.querySelectorAll('.entry')[selected].focus({preventScroll:true});
};
const info={Customers:'1,248 customers, including 462 repeat buyers. Only customers who opted in to offers are eligible for marketing messages.',Regulars:'462 customers have visited at least twice. Of these, 84 have opted in to offers and have not returned in 30 days.',Reports:'3,086 WhatsApp messages sent in the last seven days. This counts messages, including multiple messages to one customer.',Campaigns:'One draft and two scheduled campaigns. Choose an item in This week to preview it.',Calendar:'4 Jan · Coffee duo at 9 am. 6 Jan · Midweek special at 11:30 am. 8 Jan · Live music night at 4 pm.',Account:'Anaya Mehta · Owner of June Café, Indiranagar. This workspace contains fictional data.', 'Review audience':'84 customers with five or more visits have not visited in 30 days. All have opted in. Check permission again before sending.', 'New campaign':'Choose a sample to preview. This demo never publishes or sends anything.'};
const dialog=$('#preview');
function openInfo(name,text){
 $('#title').textContent=name;$('#description').textContent=text;
 $('#options').innerHTML=name==='New campaign'?posts.map((p,i)=>'<button data-preview="'+i+'">'+p[3]+icons.ArrowRight+'</button>').join(''):'';
 dialog.showModal();
}
document.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>openInfo(b.dataset.info,info[b.dataset.info]));
$('#options').onclick=e=>{const b=e.target.closest('button');if(b){dialog.close();show(+b.dataset.preview);$('.proof').scrollIntoView()}};
$('#close').onclick=()=>dialog.close();
$('#review').onclick=()=>{const p=posts[selected];openInfo(p[2],p[3]+' · '+p[1]+' '+p[0]+' January at '+p[4]+' IST. '+(selected===1?'Private · opted-in recipients only. ':'Public · June Café. ')+p[6])};
$('nav button').onclick=()=>{show(0);scrollTo(0,0)};

const symbols=['LayoutDashboard','Users','Megaphone','CalendarDays','ChartNoAxesCombined'];
document.querySelectorAll('nav button').forEach((btn,i)=>btn.insertAdjacentHTML('afterbegin',icons[symbols[i]]));
$('.avatar').insertAdjacentHTML('beforeend','<span>Anaya Mehta<small>Owner</small></span>');
mast.insertAdjacentHTML('beforeend','<a class="backStudy" href="#fern">Compare designs</a>');

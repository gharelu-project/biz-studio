const $=s=>document.querySelector(s);
const themes=['Iris','Olive','Midnight','Ember'],fonts=['Manrope + DM Sans','Fraunces + DM Sans','Space Grotesk + Inter','Plus Jakarta Sans + Inter'];
function select(n){
 document.body.dataset.theme=n;
 document.body.classList.toggle('iris-preview',location.hash==='#iris');
 $('#picker').innerHTML=themes.map((name,i)=>'<button aria-pressed="'+(i===n)+'" onclick="location.hash='+i+'"><b style="background:'+['#7966fb','#479075','#39bfba','#ec6949'][i]+'"></b>'+name+'</button>').join('')+'<span>'+fonts[n]+'</span>';
}
onhashchange=()=>select([1,2,3].includes(+location.hash.slice(1))?+location.hash.slice(1):0);onhashchange();
function nav(id,items){
 $(id).innerHTML=items.map(([icon,text])=>'<button class="'+(text==='Overview'?'active':'')+'" data-detail="'+text+'"><i>'+icon+'</i>'+text+'</button>').join('');
}
nav('#nav',[['LayoutDashboard','Overview'],['Users','Customers'],['Megaphone','Campaigns'],['CalendarDays','Calendar'],['ChartNoAxesCombined','Reports']]);
nav('#channels',[['MessageCircle','WhatsApp'],['MapPin','Google Business'],['Instagram','Instagram']]);
for(let j=0;j<11;j++){
 const a=137+j*16,b=115+j*20;
 $('#awning').innerHTML+='<path fill="'+(j%2?'#fff7e6':'var(--leaf)')+'" d="M'+a+' 87h16L'+(b+20)+' 115v4a10 9 0 0 1-20 0v-4Z"/>';
}
$('#metrics').innerHTML=[['Customers','1,248','8.2','42 34 36 20 24 16 18 7'],['Repeat buyers','462','12.4','43 37 23 29 27 10 16 5'],['Messages sent','3,086','6.5','39 28 31 13 24 20 8 4']].map(([title,value,delta,series],i)=>{
 const y=series.split(' ');let d='M0 '+y[0];
 for(let j=1;j<y.length;j++)d+=' C'+(j*16-8)+' '+y[j-1]+' '+(j*16-8)+' '+y[j]+' '+j*16+' '+y[j];
 return '<button class="metric" data-detail="Reports">'+title+'<strong>'+value+'</strong><span>↗ '+delta+'%</span><svg aria-hidden="true" viewBox="0 0 112 54"><defs><linearGradient id="g'+i+'" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".23"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="'+d+'V54H0Z" fill="url(#g'+i+')"/><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.3"/></svg></button>';
}).join('');
const details={'Settings':'June Café · Indiranagar, Bengaluru. Anaya Mehta has owner access. All connections and customer counts are fictional.',Notifications:'Your weekend offer is ready to review. Two posts are scheduled this week.',Customers:'1,248 customers · 462 repeat buyers. Look up customers using a phone number or email in the full product.',Reports:'The trend lines compare this week with the previous seven days. Customer totals are snapshots. Messages sent count outbound activity.', 'Reporting period':'This demo shows the last seven days compared with the previous seven days.', 'Review audience':'84 regulars have opted in to offers and last visited at least 30 days ago. Check their permissions again before sending.', 'New campaign':'Choose a destination to preview the next step. No messages or posts will be sent.',WhatsApp:'Review your approved template, eligible audience and sender before scheduling a message.',Instagram:'Review the photo crop, caption and public account before publishing.', 'Google Business':'Check the location and offer terms before posting publicly on Google Search and Maps.',Campaigns:'Two WhatsApp campaigns sent and one public Google update published.',Calendar:'Two posts and one WhatsApp campaign are scheduled. Times are shown in IST.'};
function rows(id,list){
 $(id).innerHTML=list.map(([icon,title,sub,status])=>{
 details[title]=sub+' · '+(status||'Scheduled for '+icon+' Jan, IST');
 return '<button class="item" data-detail="'+title+'">'+(status?'<i>'+icon+'</i>':'<time><small>JAN</small>'+icon+'</time>')+'<div>'+title+'<small>'+sub+'</small></div>'+(status?'<span>'+status+'</span>':'')+'</button>';
 }).join('');
}
rows('#campaigns',[['MessageCircle','Weekend brunch','WhatsApp · 416 recipients','Sent'],['MapPin','New winter menu','Google Business · Yesterday','Live'],['MessageCircle','Coffee club rewards','WhatsApp · 182 recipients','Sent']]);
rows('#schedule',[['04','Monday coffee duo','Instagram · 9:00 am'],['06','Midweek special','WhatsApp · 11:30 am'],['08','Live music night','Google Business · 4:00 pm']]);
document.querySelectorAll('i').forEach(i=>i.innerHTML=icons[i.textContent.trim()]);
const drawer=$('#sidebar'),side=$('aside'),narrow=matchMedia('(max-width:940px)');
function positionSidebar(){
 drawer.close();
 if(narrow.matches)drawer.append(side);
 else $('.shell').prepend(side);
}
narrow.onchange=positionSidebar;
positionSidebar();
$('.mobile').onclick=()=>drawer.showModal();
$('#dismissNav').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
const dialog=$('dialog:not(#sidebar)');
details.Settings='June Café · Workspace settings. Manage team access, connected channels and business preferences here.';
details.Profile='Anaya Mehta · Workspace owner at June Café. Personal details, sign-in and account preferences belong here.';
$('#close').onclick=()=>dialog.close();
document.onclick=e=>{
 const name=e.target.closest('[data-detail]')?.dataset.detail;
 if(!name)return;
 if(drawer.open)drawer.close();
 if(name==='Overview'){window.scrollTo(0,0);return}
 $('#title').textContent=name;$('#detail').textContent=details[name];
 $('#options').innerHTML=(name==='New campaign'?['WhatsApp','Google Business','Instagram']:name==='Review audience'?['WhatsApp']:[]).map(s=>'<button class="primary" data-detail="'+s+'">'+s+'</button>').join('');
 if(!dialog.open)dialog.showModal();
}

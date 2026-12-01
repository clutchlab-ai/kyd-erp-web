/* KYD formal workspace chrome. Reads the authenticated UI; never grants access or creates data. */
(()=>{
 'use strict';
 const groups=kydNavigation;
 let scope='',trail=[],groupState=new Map(),scheduled=false,focusedRoute='',routeTarget=null;
 const returnLinks=new Map();
 let lastMenuView='',menuTop=0;
 const translate=(zh,en,km)=>document.documentElement.lang.startsWith('en')?en:document.documentElement.lang.startsWith('km')?km:zh;
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 const node=(tag,className,label)=>{const el=document.createElement(tag);if(className)el.className=className;if(label!==undefined)el.textContent=label;return el;};
 const routeOf=hash=>Object.fromEntries(new URLSearchParams(hash.replace(/^#/,'')));
 const canonicalView=view=>({approval:'approvals',project:'engineering',suppliers:'procurement'})[view]||view||'home';
 function context(){
  if(typeof state==='undefined'||!state.session)return null;
  const session=state.session,user=session.user;
  // Scope history to both authenticated identity and the currently authorized company context.
  const companies=session.companies||[];
  const company=companies.some(c=>c.code===state.company)?state.company:companies.length===1?companies[0].code:'';
  return {company,key:JSON.stringify([typeof workspaceAuthEpoch==='undefined'?0:workspaceAuthEpoch,user.id,user.employee_id,user.role,session.companies,session.access,company])};
 }
 function withCompany(hash,company){
  const r=routeOf(hash);if(company)r.company=company;else delete r.company;
  return '#'+new URLSearchParams(r);
 }
 function routeKey(hash,company){
  const params=new URLSearchParams(withCompany(hash,company).slice(1));params.sort();return params.toString();
 }
 function focusNavigation(layout,main,hash,company,back){
  const content=main.querySelector('.content'),heading=content?.querySelector('h1');
  if(!heading)return;
  content.id='formal-main-content';heading.tabIndex=-1;
  let skip=layout.querySelector('.formal-skip');
  if(!skip){skip=node('a','formal-skip');skip.href='#formal-main-content';layout.prepend(skip);}
  text(skip,translate('跳到主要內容','Skip to main content','រំលងទៅមាតិកាចម្បង'));
  const key=routeKey(hash,company),changed=focusedRoute&&focusedRoute!==key;
  // The application re-renders once on navigation and again when the request completes.
  const lostFocus=routeTarget&&!routeTarget.element.isConnected&&document.activeElement===document.body;
  if(changed||lostFocus){
   const href=changed?(back?returnLinks.get(key):null):routeTarget.href;
   const target=href?[...content.querySelectorAll('a[href^="#"]')].find(a=>a.hash===href):null;
   const element=target||heading;
   if(!document.querySelector('dialog[open]')&&(changed||document.activeElement===document.body)){
    routeTarget={element,href};element.focus();
   }
  }
  focusedRoute=key;
 }
 function groupFor(view){return groups.find(g=>g.views.includes(kydMenuParent(view)));}
 function reorganizeNavigation(nav,mobile,current,company){
  if(nav.dataset.kydMenu){
   if(!nav.dataset.formalGrouped){for(const section of nav.querySelectorAll('[data-formal-group]')){const id=section.dataset.formalGroup;if(groupState.has(id)&&!section.querySelector('[aria-current=page]'))section.open=groupState.get(id);}nav.dataset.formalGrouped='true';}return;
  }
  if(!nav.dataset.formalGrouped){
   const anchors=[...nav.querySelectorAll('a[href^="#"]')],used=new Set();
   const appendGroup=(group,links)=>{
    if(!links.length)return;
    const details=node('details','nav-group'),summary=node('summary','nav-label',translate(...group.names));
    details.dataset.formalGroup=group.id;
    details.open=links.some(a=>canonicalView(routeOf(a.hash).view)===current)||groupState.get(group.id)===true;
    details.append(summary,...links);nav.append(details);
    links.forEach(a=>used.add(a));
   };
   nav.replaceChildren();
   for(const group of groups)appendGroup(group,group.views.flatMap(key=>anchors.filter(a=>kydMenuParent(canonicalView(routeOf(a.hash).view))===key)));
   appendGroup({id:'other',names:['其他功能','Other functions','មុខងារផ្សេងៗ']},anchors.filter(a=>!used.has(a)));
   nav.dataset.formalGrouped='true';
  }
  for(const details of nav.querySelectorAll('[data-formal-group]')){
   const group=groups.find(g=>g.id===details.dataset.formalGroup);
   if(group)text(details.querySelector('summary'),translate(...group.names));
   for(const anchor of details.querySelectorAll('a[href^="#"]'))anchor.setAttribute('href',withCompany(anchor.getAttribute('href'),company));
  }
  // Keep the existing mobile select and its native change handler, including its authorized options.
  if(mobile&&!mobile.dataset.formalGrouped){
   const options=[...mobile.querySelectorAll('option')],selected=mobile.value,used=new Set();
   mobile.replaceChildren();
   for(const group of groups){
    const entries=options.filter(o=>group.views.includes(o.value));if(!entries.length)continue;
    const optgroup=node('optgroup');optgroup.label=translate(...group.names);optgroup.append(...entries);mobile.append(optgroup);entries.forEach(o=>used.add(o));
   }
   mobile.append(...options.filter(o=>!used.has(o)));mobile.value=selected;mobile.dataset.formalGrouped='true';
  }
 }
 let observedBar=null;
 const barSize=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
  const entry=entries.find(item=>item.target===observedBar);
  if(!entry)return;
  const height=entry.borderBoxSize?.[0]?.blockSize??entry.target.offsetHeight;
  document.documentElement.style.setProperty('--kyd-header-height',Math.ceil(height)+'px');
 }):null;
 function observeBar(bar){
  if(bar===observedBar)return;
  barSize?.disconnect();observedBar=bar;
  if(bar)barSize?.observe(bar);else document.documentElement.style.removeProperty('--kyd-header-height');
 }
 function showCurrentModule(nav,current){
  if(!nav.clientHeight)return;
  const view=[kydMenuParent(current),document.documentElement.lang,nav.clientHeight,nav.clientWidth].join(':');
  if(nav.dataset.currentModule===view)return;
  nav.dataset.currentModule=view;
  if(view===lastMenuView){nav.scrollTop=menuTop;return;}
  lastMenuView=view;
  const link=nav.querySelector('a[aria-current="page"]');
  if(!link)return;
  const item=link.getBoundingClientRect(),area=nav.getBoundingClientRect();
  if(item.bottom>area.bottom)nav.scrollTop+=item.bottom-area.bottom+4;
  else if(item.top<area.top)nav.scrollTop-=area.top-item.top+4;
  menuTop=nav.scrollTop;
 }
 function identity(main){
  const bar=main.querySelector('.topbar'),original=bar?.querySelector('.account-chip');
  if(!original)return;
  observeBar(bar);
  let copy=bar.querySelector('.formal-mobile-identity');
  if(!copy){copy=node('div','formal-mobile-identity');bar.append(copy);}
  // Clone only the already rendered user's identity, never employee or payroll data.
  const signature=original.textContent;
  if(copy.dataset.identity!==signature){
   copy.replaceChildren(...[...original.children].map(el=>el.cloneNode(true)));
   copy.dataset.identity=signature;
  }
 }
 function mobilePeopleTable(main,current){
  if(current!=='people')return;
  const table=main.querySelector('.content table');if(!table)return;
  table.classList.add('formal-people-table');
  const labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());
  for(const row of table.querySelectorAll('tbody tr'))for(const [index,cell] of [...row.cells].entries()){
   if(cell.colSpan===1)cell.dataset.formalLabel=labels[index]||'';
  }
 }
 function routeBar(main,nav,current,company){
  const content=main.querySelector('.content');if(!content)return;
  const hash=withCompany(location.hash||'#view=home',company),r=routeOf(hash);
  const active=[...nav.querySelectorAll('a[href^="#"]')].find(a=>kydMenuParent(canonicalView(routeOf(a.hash).view))===kydMenuParent(current));
  if(!trail.length||trail.at(-1)!==hash){
   if(trail.length>1&&trail.at(-2)===hash)trail.pop();else trail.push(hash);
   if(trail.length>50)trail.shift();
  }
  const rootHash=active?withCompany(active.hash,company):withCompany('#view='+encodeURIComponent(current),company);
  const canReturnToList=Boolean(active)&&routeKey(rootHash,company)!==routeKey(hash,company)&&(r.detail||r.id||r.tab||r.department||r.filter||r.status);
  const previous=trail.slice(0,-1).reverse().find(h=>{
   const v=canonicalView(routeOf(h).view);
   if(routeKey(h,company)===routeKey(hash,company))return false;
   return [...nav.querySelectorAll('a[href^="#"]')].some(a=>canonicalView(routeOf(a.hash).view)===v);
  });
  let bar=content.querySelector('.formal-routebar');
  if(!bar){bar=node('div','formal-routebar');const crumb=content.querySelector(':scope > .crumb');if(crumb)crumb.replaceWith(bar);else content.prepend(bar);}
  const signature=JSON.stringify([hash,previous,document.documentElement.lang,active?.textContent,content.querySelector('h1')?.textContent]);
  if(bar.dataset.signature===signature)return;
  bar.dataset.signature=signature;bar.replaceChildren();
  const breadcrumb=node('nav','formal-breadcrumb');breadcrumb.setAttribute('aria-label',translate('目前位置','Breadcrumb','ទីតាំងបច្ចុប្បន្ន'));
  const list=node('ol');breadcrumb.append(list);
  const home=[...nav.querySelectorAll('a[href^="#"]')].find(a=>routeOf(a.hash).view==='home');
  if(home){const item=node('li'),link=node('a','',translate('首頁','Home','ទំព័រដើម'));link.href=withCompany('#view=home',company);item.append(link);list.append(item);}
  const group=groupFor(current);if(group){const item=node('li','formal-breadcrumb-group',translate(...group.names));list.append(item);}
  const label=active?.querySelector('span:nth-child(2)')?.textContent||active?.textContent.trim()||content.querySelector('h1')?.textContent||translate('工作頁面','Workspace','ទំព័រការងារ');
  const item=node('li');
  if(canReturnToList){const link=node('a','',label);link.href=rootHash;item.append(link);}else{const value=node('span','',label);value.setAttribute('aria-current','page');item.append(value);}
  list.append(item);
  if(canReturnToList){const detail=node('li','formal-breadcrumb-detail',content.querySelector('h1')?.textContent||translate('明細','Details','ព័ត៌មានលម្អិត'));detail.setAttribute('aria-current','page');list.append(detail);}
  bar.append(breadcrumb);
  if(previous||canReturnToList){
   const back=node('a','formal-back',previous?translate('返回上一頁','Go back','ត្រឡប់ទៅទំព័រមុន'):translate('返回清單','Back to list','ត្រឡប់ទៅបញ្ជី'));
   back.href=previous||rootHash;const icon=node('span','','←');icon.setAttribute('aria-hidden','true');back.prepend(icon);bar.append(back);
  }
 }
 function enhance(){
  scheduled=false;observer.disconnect();
  try{
   document.body.classList.add('kyd-formal');
   const ctx=context(),layout=document.querySelector('#app > .layout');
   if(!ctx){observeBar(null);scope='';trail=[];groupState.clear();returnLinks.clear();focusedRoute='';routeTarget=null;document.title='KYD ERP｜'+translate('工作平台','Workspace','ប្រព័ន្ធការងារ');return;}
   if(ctx.key!==scope){lastMenuView='';menuTop=0;focusedRoute=scope?'context-switch':'';scope=ctx.key;trail=[];groupState.clear();returnLinks.clear();routeTarget=null;}
   if(!layout)return;
   const nav=layout.querySelector('.sidebar .nav'),main=layout.querySelector('.main');if(!nav||!main)return;
   const current=canonicalView(routeOf(location.hash).view);
   reorganizeNavigation(nav,main.querySelector('#module'),current,ctx.company);showCurrentModule(nav,current);
   const hash=withCompany(location.hash||'#view=home',ctx.company),previous=trail.at(-2);
   const back=Boolean(previous)&&routeKey(previous,ctx.company)===routeKey(hash,ctx.company);
   identity(main);mobilePeopleTable(main,current);focusNavigation(layout,main,hash,ctx.company,back);routeBar(main,nav,current,ctx.company);
   const heading=main.querySelector('h1');if(heading)document.title=heading.textContent+'｜KYD ERP';
  }finally{observer.observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});}
 }
 function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(enhance);}
 const observer=new MutationObserver(schedule);
 document.addEventListener('focusin',event=>{if(routeTarget&&routeTarget.element!==event.target)routeTarget=null;});
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href^="#"]');
  if(!link||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(link.classList.contains('formal-skip')){
   event.preventDefault();document.querySelector('#formal-main-content h1')?.focus();return;
  }
  const ctx=context();
  if(!ctx||!focusedRoute||!link.closest('.content')||link.closest('.formal-routebar'))return;
  if(routeKey(link.hash,ctx.company)!==focusedRoute){
   returnLinks.set(focusedRoute,link.hash);
   if(returnLinks.size>50)returnLinks.delete(returnLinks.keys().next().value);
  }
 });
 document.addEventListener('toggle',event=>{const details=event.target;if(details.matches?.('details[data-formal-group]')&&details.isConnected)groupState.set(details.dataset.formalGroup,details.open);},true);
 document.addEventListener('scroll',event=>{if(event.target.matches?.('.sidebar .nav'))menuTop=event.target.scrollTop;},true);
 window.addEventListener('resize',schedule);
 window.addEventListener('hashchange',schedule);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
})();

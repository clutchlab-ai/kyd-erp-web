// The meeting demo's module order, mapped to authenticated production views.
const kydNavigation = [
  {id:'overview',names:['總覽','Overview','ទិដ្ឋភាពទូទៅ'],views:['home','approvals']},
  {id:'hr',names:['行政人事','People & administration','បុគ្គលិក និងរដ្ឋបាល'],views:[
    'applications','people','attendance','personal','performance','payroll','documents','changes','training','projects','settings'
  ]},
  {id:'operations',names:['採購與工程','Purchasing & engineering','ការទិញ និងវិស្វកម្ម'],views:['procurement','engineering']},
  {id:'finance',names:['財務會計','Finance & accounting','ហិរញ្ញវត្ថុ និងគណនេយ្យ'],views:['finance']},
  {id:'external',names:['外部系統','External systems','ប្រព័ន្ធខាងក្រៅ'],views:['pms']}
];
const kydMenuLabels = {
  attendance:['排班與考勤','Shifts & attendance','វេន និងវត្តមាន'],
  training:['培訓紀錄','Training records','កំណត់ត្រាបណ្តុះបណ្តាល'],
  procurement:['採購作業','Purchasing','ការទិញ'],
  finance:['財務會計','Finance & accounting','ហិរញ្ញវត្ថុ និងគណនេយ្យ'],
  pms:['前往 PMS ↗','Go to PMS ↗','ទៅកាន់ PMS ↗'],
  payroll:['薪酬與社保','Payroll & benefits','ប្រាក់ខែ និងសន្តិសុខសង្គម']
};
// Session modules are the union of all grants. The active company further narrows
// both navigation and direct view URLs. Self-service access remains independent.
function kydCompanyView(view){
  if(!state.company||!state.session.access?.capabilities)return true;
  const byView={people:['personnel'],changes:['personnel','payroll'],payroll:['payroll'],
    engineering:['engineering'],vendors:['suppliers'],customers:['customers'],finance:['accounting','finance'],
    pms:['pms'],files:['engineering','customers','suppliers','finance']};
  if(view==='procurement')return uiCan('procurement')||uiCan('procurement','create')||uiCan('suppliers');
  if(view==='approvals')return uiCan('applications')||Object.values(state.session.access.capabilities[state.company]||{}).some(actions=>actions.includes('review')||actions.includes('approve'));
  return !byView[view]||byView[view].some(m=>uiCan(m));
}
function kydOwnPurchases(){
  if(state.company&&state.session.access?.capabilities)return !uiCan('procurement');
  return state.session.access?.purchaseScope==='self';
}
function kydSelfTarget(target){
  const employee=state.people.find(p=>p.id===state.session.user.employee_id);
  return state.company&&employee&&state.session.companies.some(c=>c.code===employee.companyCode)?{...target,company:employee.companyCode}:target;
}
function kydMenuTarget(key) {
  const employeeId=state.session.user.employee_id;
  if(key==='changes'&&!canViewModule('changes')&&employeeId) return {view:'changes',tab:'mine'};
  if(key==='people'&&!canViewModule('people')&&employeeId) return kydSelfTarget({view:'people',detail:employeeId});
  if(key==='payroll'&&!canViewModule('payroll')&&canViewModule('my-payroll')) return kydSelfTarget({view:'my-payroll'});
  if(key==='approvals'&&!canViewModule(key)&&employeeId) return {view:'approvals',tab:'mine'};
  if(key==='procurement'&&kydOwnPurchases()&&!canViewModule('vendors'))return null;
  if(key==='pms')return {view:'pms'}; // boundary page itself contains no protected data
  return canViewModule(key)?{view:key}:null;
}
function kydMenuParent(view) {
  return ({vendors:'procurement',suppliers:'procurement',customers:'pms','my-payroll':'payroll',overview:'home'})[view]||view;
}
function kydMenuEntries() {
  return kydNavigation.map(group=>({
    ...group,label:L(...group.names),
    items:group.views.flatMap(key=>{
      const target=kydMenuTarget(key);if(!target)return [];
      const module=modules.find(m=>m[0]===key);
      const label=kydMenuLabels[key]?L(...kydMenuLabels[key]):moduleName(key,module[2]);
      return [{key,target,icon:module[1],label,url:href(target.view,{...(state.company?{company:state.company}:{}),...target})}];
    })
  })).filter(group=>group.items.length);
}
function kydDesktopMenu(groups,view) {
  const active=kydMenuParent(view);
  return groups.map(g=>`<details class="nav-group" data-formal-group="${g.id}" open><summary class="nav-label">${esc(g.label)}</summary>${g.items.map(i=>`<a class="${i.key===active?'active':''}" ${i.key===active?'aria-current="page"':''} href="${esc(i.url)}"><span class="ico" aria-hidden="true">${i.icon}</span><span>${esc(i.label)}</span></a>`).join('')}</details>`).join('');
}
function kydMobileMenu(groups,view){
  return groups.map(g=>`<optgroup label="${esc(g.label)}">${g.items.map(i=>`<option value="${esc(i.target.view)}" data-target="${esc(i.url)}" ${i.key===kydMenuParent(view)?'selected':''}>${esc(i.label)}</option>`).join('')}</optgroup>`).join('');
}
function kydProcurement(view) {
  const tab=view==='vendors'?'vendors':route().tab;
  const url=(tab)=>href('procurement',{...(tab?{tab}:{}),...(state.company?{company:state.company}:{})});
  const tabs=canViewModule('vendors')?`<nav class="tabs"><a class="${tab==='vendors'?'':'active'}" href="${url('')}">${t('採購申請')}</a><a class="${tab==='vendors'?'active':''}" href="${url('vendors')}">${t('供應商資料')}</a></nav>`:'';
  if(tab==='vendors')return canViewModule('vendors')?tabs+businessParty('supplier'):empty(L('沒有供應商資料權限','No access to supplier records','គ្មានសិទ្ធិមើលអ្នកផ្គត់ផ្គង់'));
  if(canViewModule('vendors')&&kydOwnPurchases()&&!canCreate('purchase'))return tabs+businessParty('supplier');
  return tabs+records('purchase');
}
function kydPmsBoundary(){
  if(canViewModule('pms'))return pms();
  return title('PMS',L('物業、租約、維修及客訴由物業管理系統處理。','Property, leases and service requests are handled in the property management system.','អចលនទ្រព្យ កិច្ចសន្យាជួល និងសំណើសេវាស្ថិតក្នុងប្រព័ន្ធគ្រប់គ្រងអចលនទ្រព្យ។'))+
    empty(L('PMS 連結尚未設定','PMS link has not been configured','មិនទាន់បានកំណត់តំណ PMS'));
}

function kydHrHomeLink(){
  const companies=state.session.access?.hrWorkbench?.companies||[];
  const company=state.company||companies[0]?.code;
  if(!company||!companies.some(c=>c.code===company)||!canViewModule('people'))return '';
  const url=href('people',{tab:'hr-month',company});
  return `<p class="hr-home-entry"><a class="button" href="${esc(url)}">${L('人事管理總覽','HR overview','ទិដ្ឋភាពទូទៅធនធានមនុស្ស')} →</a></p>`;
}
function kydOwnChanges(){
  const rows=scoped(state.personnelops?.ownHistory||[]).filter(r=>!route().detail||r.id===route().detail).sort((a,b)=>b.effectiveOn.localeCompare(a.effectiveOn));
  return title('人事異動',L('我的已生效異動','My effective employment changes','ការផ្លាស់ប្តូរការងាររបស់ខ្ញុំដែលមានប្រសិទ្ធភាព'))+
    table([t('公司'),L('異動種類','Change type','ប្រភេទការផ្លាស់ប្តូរ'),L('生效日期','Effective date','កាលបរិច្ឆេទមានប្រសិទ្ធភាព')],rows.map(row=>
      `<tr><td>${esc(companyName(row.company))}</td><td>${esc(poLabel(poKinds,row.kind))}</td><td>${esc(row.effectiveOn)}</td></tr>`));
}

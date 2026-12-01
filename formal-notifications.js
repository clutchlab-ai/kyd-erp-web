// Only use the current session's scoped API responses. Each link is resolved again on click.
function formalNotices() {
  if (!state.session) return [];
  const user = state.session.user;
  const notices = [];
  const add = (record, source, stage, label, subject, destination, actionable = true) => {
    const company = record.company;
    if ((state.company && state.company !== company) ||
        !state.session.companies.some(c => c.code === company)) return;
    const key = [source, record.id, stage, record.revision || 0].join(':');
    notices.push({company, key, label, subject, destination, actionable,
      read: (state.session.notificationReads?.[company] || []).includes(key)});
  };
  for (const doc of state.attachments?.documents || []) {
    if (doc.employeeId !== user.employee_id && !doc.canEdit) continue;
    const status = documentState(doc);
    if (!['soon','expired','awaiting','renewing'].includes(status.key)) continue;
    const employee = state.attachments.people?.find(p => p.id === doc.employeeId)?.name;
    add(doc, 'document', status.key, status.label, [employee, documentTypeLabel(doc.type), doc.expiresOn].filter(Boolean).join(' · '),
      {view:'documents', detail:doc.id});
  }
  for (const row of state.records || []) {
    const workflow=wfInfo(row.id);
    if (!workflow) continue;
    const actions = workflow.actions || [];
    if (actions.some(a => a === 'review' || a === 'approve')) {
      add(row, 'request', row.status, wfStatus(row), row.data.title, {record:row.id});
    } else if (row.owner === user.id && ['approved','returned','rejected'].includes(row.status)) {
      add(row, 'request', row.status, wfStatus(row), row.data.title, {record:row.id}, row.status === 'returned');
    }
  }
  for (const row of state.tasks?.items || []) {
    const action = taskNextAction(row);
    if (action) add(row, 'task', action, taskFlowActionLabel(row, action), row.title, {view:'projects', detail:row.id});
    else if (row.status === 'accepted' && (row.assigneeId === user.employee_id || row.createdBy === user.id))
      add(row, 'task', row.status, L('已驗收','Accepted','បានទទួលយក'), row.title, {view:'projects', detail:row.id},false);
  }
  for (const plan of state.performance?.plans || []) {
    const action = performanceNextAction(plan);
    if (action || (plan.status === 'completed' && plan.employeeId === user.employee_id))
      add(plan,'performance',plan.status,t('考核管理'),plan.employeeName || plan.id,{view:'performance',detail:plan.id},!!action);
  }
  for (const row of state.personnelops?.rows || []) {
    const action = poFlowAction(row);
    if (['review','approve','apply'].includes(action) || (row.status === 'applied' &&
        (row.employeeId === user.employee_id || row.owner === user.id)))
      add(row,'personnel',row.status,t('人事異動'),poSubject(row)+' · '+poLabel(poStatuses,row.status),
        {view:'changes', detail:row.id},!!action);
  }
  const represented=new Set(notices.filter(n=>n.key.startsWith('personnel:')).map(n=>n.destination.detail));
  for (const row of state.personnelops?.ownHistory || []) {
    if (represented.has(row.id)) continue;
    add(row,'personnel','applied',t('人事異動'),poLabel(poKinds,row.kind)+' · '+row.effectiveOn,
      {view:'changes',tab:'mine',detail:row.id},false);
  }
  for (const row of state.accounting?.entries || []) {
    const next = (row.actions || []).find(a=>['review','approve','post'].includes(a));
    if (next) add(row,'voucher',next,accText(accActionLabels[next]),row.description || row.id,
      {view:'finance',tab:'journals',detail:row.id});
  }
  for (const row of state.training?.notifications || []) {
    add(row,'course','rsvp',L('培訓邀請','Training invitation','ការអញ្ជើញបណ្តុះបណ្តាល'),row.title,
      {view:'training',tab:'courses',detail:row.courseId});
  }
  for (const row of state.training?.conduct || []) {
    const action=row.actions.find(a=>['conduct-approve','conduct-reply'].includes(a) || (a==='conduct-edit' && row.status==='returned'));
    const own=row.employeeId===user.employee_id && row.status==='published';
    if (action || own) add(row,'conduct',action || row.status,action?conductLabel(action):conductLabel(row.kind),row.title,
      {view:'training',tab:action==='conduct-reply'||row.appeals?.length?'appeals':row.kind,detail:row.id},!!action);
  }
  for (const batch of state.payrollOps?.batches || []) {
    const action=batch.actions.find(a=>['review','approve','finalize'].includes(a));
    if(action) add(batch,'payroll',action,payOpsLabel(action),batch.month,{view:'payroll',detail:batch.id});
  }
  for (const slip of state.payrollOps?.slips || []) {
    add(slip,'payslip','published',payOpsLabel('slips'),slip.month,{view:'my-payroll',detail:slip.id},false);
  }
  for (const row of state.attendance?.exchanges || []) {
    if(row.effectiveStatus===row.status && exchangeNeedsMe(row)){
      flowReady();
      add(row,'exchange',row.status,exchangeLabel(row.status),[row.employeeName,row.recipientName,row.source?.date].filter(Boolean).join(' · '),
        {view:'attendance',tab:'exchanges',filter:'mine',detail:row.id});
    }
  }
  for (const period of state.attendance?.periods || []) {
    if(period.status==='pending' && attCan(period.company,'approve') && period.submittedBy!==user.id) {
      flowReady();
      add(period,'month',period.status,t('考勤月結'),period.month,{view:'attendance',tab:'months',month:period.month});
    }
  }
  return notices.sort((a,b)=>Number(b.actionable)-Number(a.actionable) || Number(a.read)-Number(b.read));
}

function noticeBell() {
  const count=formalNotices().filter(n=>!n.read).length;
  const label=L('我的通知','My notifications','ការជូនដំណឹងរបស់ខ្ញុំ');
  return `<button type="button" class="notice-bell" data-notice-action="open" aria-label="${esc(label)} (${count})" title="${esc(label)}"><svg aria-hidden="true" width="19" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 16c2-2 2-5 2-7a5 5 0 0 1 10 0c0 2 0 5 2 7l1 2H4zM10 21h4"/></svg>${count?`<b>${count>99?'99+':count}</b>`:''}</button>`;
}

function openFormalNotices(filter='all') {
  const list=formalNotices(), displayed=list.filter(n=>filter==='unread'?!n.read:filter==='action'?n.actionable:true);
  const filterButtons=[['all',L('全部','All','ទាំងអស់')],['unread',L('未讀','Unread','មិនទាន់បានអាន')],['action',L('待處理','To do','ត្រូវដោះស្រាយ')]];
  const inner=`<div data-notice-panel class="notice-panel"><div class="button-row">${filterButtons.map(([k,label])=>`<button type="button" data-notice-action="filter" data-filter="${k}" aria-pressed="${k===filter}">${label}</button>`).join('')}</div>
  ${list.some(n=>!n.read)?`<button class="quiet" data-notice-action="read-all" data-filter="${filter}">${L('全部標為已讀','Mark all as read','សម្គាល់ទាំងអស់ថាបានអាន')}</button>`:''}
  ${displayed.map(n=>`<button class="notice-item" type="button" data-notice-action="item" data-key="${esc(n.key)}" data-company="${esc(n.company)}"><small>${!n.read?'● ':''}${esc(n.label)} · ${esc(companyName(n.company))}</small><strong>${esc(n.subject)}</strong></button>`).join('') || `<p>${L('目前沒有這類通知。','No notifications in this view.','មិនមានការជូនដំណឹងប្រភេទនេះទេ។')}</p>`}<p class="error" role="alert"></p></div>`;
  if ($('#dialog').open) $('#dialog').close();
  modal(L('我的通知','My notifications','ការជូនដំណឹងរបស់ខ្ញុំ'),inner);
}

async function saveNoticeReads(notices, epoch) {
  const session=state.session;
  for(const company of new Set(notices.filter(n=>!n.read).map(n=>n.company))) {
    const keys=notices.filter(n=>n.company===company&&!n.read).map(n=>n.key);
    for(let i=0;i<keys.length;i+=200){
      assertWorkspaceEpoch(epoch);
      const result=await api('notifications/read',{company,keys:keys.slice(i,i+200)});
      assertWorkspaceEpoch(epoch);
      session.notificationReads={...session.notificationReads,[company]:result.read};
    }
  }
}

document.addEventListener('click',async event=>{
  const control=event.target.closest?.('[data-notice-action]');
  if(!control || !state.session || control.disabled)return;
  const action=control.dataset.noticeAction;
  if(action==='open'||action==='filter'){openFormalNotices(control.dataset.filter);return;}
  const epoch=workspaceAuthEpoch, list=formalNotices();
  const item=list.find(n=>n.key===control.dataset.key&&n.company===control.dataset.company);
  if(action==='item'&&!item)return;
  const panel=control.closest('[data-notice-panel]');
  if(!panel||panel.dataset.saving)return;
  panel.dataset.saving='true';control.disabled=true;
  try{
    await saveNoticeReads(item?[item]:list,epoch);assertWorkspaceEpoch(epoch);
    const bell=document.querySelector('.notice-bell');if(bell)bell.outerHTML=noticeBell();
    if(!panel.isConnected||!$('#dialog').open)return;
    if(action==='read-all'){openFormalNotices(control.dataset.filter);return;}
    const current=formalNotices().find(n=>n.key===item.key&&n.company===item.company);
    if(!current){openFormalNotices();return;}
    if(current.destination.view==='attendance'&&current.destination.tab==='months'){
      const loaded=await loadAttendanceMonth(current.company,current.destination.month);
      if(loaded&&epoch===workspaceAuthEpoch&&$('#dialog').open)$('#dialog').close();
      return;
    }
    $('#dialog').close();
    if(current.destination.record){recordView(current.destination.record);return;}
    const {view,...params}=current.destination;
    location.hash=href(view,{...params,company:current.company});
  } catch(error){
    if(epoch===workspaceAuthEpoch&&panel.isConnected)panel.querySelector('.error').textContent=error.message;
  } finally{delete panel.dataset.saving;control.disabled=false;}
});

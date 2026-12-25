import {day,empty,validate,sample,remove,visible,colors} from './model.mjs'
const $ = selector=>document.querySelector(selector)
const icons={
  Dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  Assignments:'M20 11v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10 M8 11l4 4 9-11',
  Calendar:'M3 5h18v16H3z M3 10h18 M7 3v4 M17 3v4',
  book:'M5 18V5q0-2 2-2h12v14H7a2 2 0 0 0 0 4h12 M17 17v4 M9 3v6l2-1 2 1V3',
  plus:'M5 12h14 M12 5v14',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M6 18 18 6',
  data:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6 M4 12a8 3 0 0 0 16 0',
  edit:'M4 20l1-5L17 3l4 4L9 19z M14 6l4 4',check:'M4 12l5 5L20 6'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(action,label,symbol='',cls='',id='')=>`<button type="button" data-action="${action}" data-id="${id}" class="${cls}">${symbol?icon(symbol):''}${label}</button>`
const small=(action,label,symbol,id='')=>btn(action,`<span class="sr">${label}</span>`,symbol,'square',id)
const key='studyflow.v1'
let data=sample(), demo=true, blocked=false
try {
  const raw=localStorage.getItem(key)
  if(raw!==null){
    const saved=JSON.parse(raw)
    data=validate(saved)
    demo=saved.sample===true
  }
} catch {data=empty(); demo=false; blocked=true}
let page='Dashboard', course='', filter='open', selected=day(), month=selected.slice(0,7), timer
const dateOf=s=>new Date(s+'T12:00:00')
const format=(s,opts={month:'short',day:'numeric'})=>dateOf(s).toLocaleDateString('en-US',opts)
const get=(list,id)=>data[list].find(item=>item.id===id)
const brand=`<div class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M1 10L16 2l15 8-15 8zM1 16l4-2 11 6 11-6 4 2-15 8zM1 22l4-2 11 6 11-6 4 2-15 8z"/></svg>StudyFlow</div>`
$('#mobile').innerHTML=brand+small('menu','Toggle navigation','menu')
$('#mobile button').setAttribute('aria-expanded','false')
$('#mobile button').setAttribute('aria-controls','sidebar')
function navigation(){
  $('#sidebar').innerHTML=brand+`<nav aria-label="Planner">${['Dashboard','Assignments','Calendar'].map(p=>btn('page',p,p,page===p?'active':'',p)).join('')}</nav>
  <div class="line label">Courses ${small('courses','Add course','plus')}</div>
  <nav aria-label="Courses">${data.courses.map(c=>btn('view',`<i class="${c.color}"></i>${esc(c.name)}`,'',course===c.id?'active':'',c.id)).join('')||btn('courses','Add course','plus')}</nav>
  <footer>${demo?btn('clear','Clear sample data') :''}${btn('data','Manage data','data')}</footer>`
  $('#sidebar').querySelector('.active')?.setAttribute('aria-current','page')
}
function rows(tasks){
  return tasks.map(t=>{
    const c=get('courses',t.course), m=get('modules',t.module)
    const today=day(), late=!t.done&&t.due<today
    const due=t.due===today?'Today':t.due===day(new Date(),1)?'Tomorrow':format(t.due,t.due.slice(0,4)===today.slice(0,4)?undefined:{dateStyle:'medium'})
    return `<div class="row ${t.done?'done':''}">
    <input type="checkbox" aria-label="Complete ${esc(t.name)}" data-task="${t.id}" ${t.done?'checked':''}>
    <button data-action="assignments" data-id="${t.id}" class="task">
    <span><strong>${esc(t.name)}</strong><span class="meta"><b class="${c.color}">${esc(c.name)}</b>${m?' · '+esc(m.name):''}</span></span>
    <time datetime="${t.due}" class="${late||due==='Today'?'urgent':''}">${icon('Calendar')}${late?'Overdue · ':''}${due}</time></button></div>`
  }).join('')||'<p class="empty">No assignments here.</p>'
}
function calendar(){
  const start=dateOf(month+'-01')
  const end=new Date(start)
  end.setMonth(end.getMonth()+1,0)
  const count=end.getDate()
  const dates=Array.from({length:count},(_,i)=>{
    const d=day(start,i), n=data.assignments.filter(t=>!t.done&&t.due===d).length
    return `<button data-action="date" data-id="${d}" aria-label="${format(d,{dateStyle:'long'})}, ${n} open assignments" aria-pressed="${selected===d}" class="${d===day()?'today ':''}${n?'dot':''}">${i+1}</button>`
  })
  return `<section class="card calendar"><div class="line"><h2>${format(month+'-01',{month:'long',year:'numeric'})}</h2><div class="flex">${small('prev','Previous month','prev')}${small('next','Next month','next')}</div></div>
  <div class="grid">${[...'SMTWTFS'].map(d=>'<span>'+d+'</span>').join('')}${'<span></span>'.repeat(start.getDay())}${dates.join('')}</div>
  <div class="legend"><i></i>Assignment due ${btn('today','Today','','link')}</div></section>`
}
function dashboard(){
  const tasks=data.assignments, open=visible(tasks,'open',day()), done=tasks.length-open.length
  const n=open.filter(t=>t.due===day()).length
  const late=open.filter(t=>t.due<day()).length
  const greeting=new Date().getHours()
  return `<div class="hero"><h2>Good ${greeting<12?'morning':greeting<18?'afternoon':'evening'}!</h2>
  <p>${n?n+' assignment'+(n===1?'':'s')+' due today':'Nothing due today'}${late?' · '+late+' overdue':''}</p>
  <div class="progress">${done} of ${tasks.length} assignments completed<progress aria-label="Assignments completed" value="${done}" max="${tasks.length||1}"></progress></div></div>
  <div class="columns"><section class="card"><div class="line"><h2>Upcoming deadlines</h2>${btn('page','View all'+icon('arrow'),'','link','Assignments')}</div>${rows(open.slice(0,5))}</section>
  <div>${calendar()}<section class="card summary"><h2>Overview</h2><div class="counts">${[['Open',open.length,'open'],['Completed',done,'completed'],['Overdue',late,'overdue']].map(([label,num,f])=>btn('filter','<strong>'+num+'</strong>'+label,'','',f)).join('')}</div></section></div></div>`
}
function details(){
  const modules=data.modules.filter(m=>m.course===course)
  return `<div class="flex tools">${btn('courses','Edit course','edit','outline',course)}${btn('modules','Add module','plus','outline')}</div>`+
    [...modules,{id:'',name:'Unassigned'}].map(m=>`<section class="card"><div class="line"><h2>${esc(m.name)}</h2><div class="flex">${m.id?small('modules','Edit module','edit',m.id):''}${small('addTo','Add assignment','plus',m.id)}</div></div>${rows(visible(data.assignments.filter(t=>t.course===course&&t.module===m.id),'all',day()))}</section>`).join('')
}
function render(){
  navigation()
  const heading=course?esc(get('courses',course).name):page
  document.title=(course?get('courses',course).name:page)+' · StudyFlow'
  $('#main').innerHTML=(blocked?'<p role="alert">Cannot access saved data. Changes are in memory only. Export before leaving. Existing storage is protected.</p>':'')+
    `<div class="line top"><div><h1>${heading}</h1><div class="subtitle">${format(day(),{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</div></div>
    ${data.courses.length?btn('assignments','Add assignment','plus','primary'):btn('courses','Add course','plus','primary')}</div>`+
    (page==='Dashboard'?dashboard():course?details():page==='Calendar'?
    `<div class="columns agenda">${calendar()}<section class="card"><h2>${format(selected,{dateStyle:'full'})}</h2>${rows(visible(data.assignments.filter(t=>t.due===selected),'all',day()))}</section></div>`:
    `<section class="card"><div class="flex tabs">${['open','overdue','completed','all'].map(f=>btn('filter',f,'',filter===f?'active':'',f)).join('')}</div>${rows(visible(data.assignments,filter,day()))}</section>`)
}
function notice(message){
  clearTimeout(timer)
  $('#notice').textContent=message
  timer=setTimeout(()=>$('#notice').textContent='',3500)
}
function save(next,message,keepSample=false){
  data=validate(next)
  demo=keepSample
  if(!blocked) try{localStorage.setItem(key,JSON.stringify({...data,sample:demo}))}catch{blocked=true}
  if(!get('courses',course)){course='';if(page==='Course')page='Dashboard'}
  render()
  $('#main').focus({preventScroll:true})
  notice(blocked?'Temporary changes only. Export to keep them.':message)
}
const dialog=$('dialog'), form=$('#editor')
function modal(title,body,submit,action,danger=false){
  form.innerHTML=`<div class="line"><h2 id="title">${title}</h2>${small('close','Close','close')}</div>${body}
  ${submit?`<div class="actions flex">${btn('close','Cancel')}<button class="${danger?'danger':'primary'}">${submit}</button></div>`:''}`
  form.onsubmit=e=>{e.preventDefault();if(action){dialog.close();action()}}
  dialog.showModal()
}
function edit(list,id,module=''){
  const row=get(list,id), type=list.slice(0,-1)
  const parent=row?.course||course||data.courses[0]?.id
  const options=(items,value)=>items.map(i=>`<option value="${i.id}" ${i.id===value?'selected':''}>${esc(i.name)}</option>`).join('')
  const modules=c=>'<option value="">No module</option>'+options(data.modules.filter(m=>m.course===c),row?.module||module)
  const fields=list==='courses'?`<label>Color<select name="color">${options(colors.map(name=>({name,id:name})),row?.color||colors[data.courses.length%colors.length])}</select></label>`:
    list==='assignments'?`<label>Course<select name="course">${options(data.courses,parent)}</select></label>
    <label>Module<select name="module">${modules(parent)}</select></label>
    <label>Due date<input required type="date" name="due" min="0001-01-01" max="9999-12-31" value="${row?.due||(page==='Calendar'?selected:day())}"></label>`:''
  modal((row?'Edit ':'Add ')+type,`<label>Name<input required autofocus pattern=".*\\S.*" maxlength="100" name="name" value="${esc(row?.name||'')}"></label>${fields}
  ${demo?'<p>Saving will keep the sample data. To start fresh, cancel and clear sample data in the sidebar.</p>':''}
  ${row?btn('delete','Delete '+type,'','red'):''}`,'Save',()=>{
    const item={id:id||crypto.randomUUID(),...Object.fromEntries(new FormData(form))}
    if(list==='modules')item.course=course
    if(list==='assignments')item.done=row?.done||false
    const next=structuredClone(data)
    if(row)next[list][data[list].indexOf(row)]=item
    else next[list].push(item)
    if(list==='courses'){page='Course';course=item.id}
    save(next,'Saved')
  })
  if(list==='assignments')form.elements.course.onchange=e=>form.elements.module.innerHTML=modules(e.target.value)
  if(row)form.querySelector('[data-action=delete]').onclick=()=>{
    modal('Delete '+type+'?',`<p>${esc(row.name)} will be removed. ${list==='courses'?'This also deletes every module and assignment in this course.':list==='modules'?'Its assignments will stay in the course.':''}</p>`,'Delete',()=>{
      const next=structuredClone(data)
      remove(next,list,id)
      save(next,'Deleted')
    },true)
  }
}
function reset(next,message){
  page='Dashboard';course='';selected=day();month=selected.slice(0,7)
  save(next,message)
}
$('#upload').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    const next=validate(JSON.parse(await file.text()))
    modal('Replace planner?',`<p>This replaces all current data with ${next.courses.length} courses, ${next.modules.length} modules and ${next.assignments.length} assignments. This cannot be undone.</p>`,'Replace',()=>reset(next,'Imported'),true)
  }catch(error){modal('Import failed','<p>Nothing changed. '+(error instanceof SyntaxError?'Invalid JSON.':esc(error.message))+'</p>')}
}
document.addEventListener('change',e=>{
  const id=e.target.dataset.task
  if(!id)return
  const next=structuredClone(data)
  next.assignments.find(t=>t.id===id).done=e.target.checked
  const index=[...document.querySelectorAll('[data-task]')].indexOf(e.target)
  save(next,e.target.checked?'Completed':'Reopened',demo)
  const tasks=document.querySelectorAll('[data-task]')
  ;(tasks[index]||tasks[index-1]||$('#main')).focus({preventScroll:true})
})
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]')
  if(!b)return
  const {action,id}=b.dataset
  if(action==='delete')return
  if(action==='menu'){
    const shown=document.body.classList.toggle('shown')
    b.setAttribute('aria-expanded',shown)
    return
  }
  if(document.body.classList.contains('shown'))$('#mobile button').focus()
  document.body.classList.remove('shown')
  $('#mobile button').setAttribute('aria-expanded','false')
  switch(action){
    case 'close':return dialog.close()
    case 'courses':case 'modules':case 'assignments':return edit(action,id)
    case 'addTo':return edit('assignments','',id)
    case 'clear':return modal('Clear sample data?','<p>Start with an empty planner.</p>','Clear',()=>reset(empty(),'Ready for your first course'),true)
    case 'data':return modal('Manage data',`<p>Your planner is stored in this browser. Export a backup before clearing browser data or changing devices.</p>${btn('export','Export JSON','','outline')}${btn('import','Import JSON','','outline')}`)
    case 'export':{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
      a.download='studyflow-'+day()+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
      return
    }
    case 'import':dialog.close();return $('#upload').click()
    case 'page':page=id;course='';filter='open';break
    case 'filter':page='Assignments';course='';filter=id;break
    case 'view':page='Course';course=id;break
    case 'prev':case 'next':{
      const d=dateOf(month+'-01')
      d.setMonth(d.getMonth()+(action==='prev'?-1:1))
      if(d.getFullYear()<1||d.getFullYear()>9999)return
      month=day(d).slice(0,7)
      render()
      return $('#main [data-action='+action+']').focus({preventScroll:true})
    }
    case 'date':case 'today':selected=id||day();month=selected.slice(0,7);page='Calendar';break
    default:return
  }
  render()
  $('#main').focus()
  window.scrollTo(0,0)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('shown'))$('#mobile button').click()
})
window.addEventListener('storage',event=>{
  if(event.key!==null && event.key!==key)return
  blocked=true
  render()
  notice('Storage changed in another tab. Export unsaved work and reload.')
})
let today=day()
setInterval(()=>{if(day()!==today&&!dialog.open){today=day();render()}},30000)
render()

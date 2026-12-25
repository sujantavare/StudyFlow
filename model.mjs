export const colors = ['Violet','Teal','Orange','Blue','Rose','Olive']
export const empty = () => ({version:1,courses:[],modules:[],assignments:[]})
export function day(date = new Date(), offset = 0) {
  const d = new Date(date)
  d.setDate(d.getDate()+offset)
  return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function validDay(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
    value >= '0001-01-01' && new Date(value+'T00:00:00Z').toJSON()?.slice(0,10) === value
}
export function validate(data) {
  const fail = message => { throw new Error(message) }
  const id = s => typeof s==='string' && /^[a-zA-Z0-9_-]{1,64}$/.test(s)
  if (data?.version !== 1) fail('Expected a StudyFlow version 1 backup.')
  const result = empty()
  const courses = new Set(), modules = new Map()
  for (const key of ['courses','modules','assignments']) {
    if (!Array.isArray(data[key])) fail('Missing list of '+key+'.')
    const seen = new Set()
    for (const row of data[key]) {
      if (!id(row?.id) || seen.has(row.id)) fail('Invalid or duplicate ID in '+key+'.')
      seen.add(row.id)
      if (typeof row.name !== 'string' || !row.name.trim() || row.name.length>100) fail('Names must contain 1–100 characters.')
      const item = {id:row.id,name:row.name.trim()}
      if (key==='courses') {
        if (!colors.includes(row.color)) fail('Unknown course color.')
        courses.add(row.id)
        item.color = row.color
      } else {
        if (!courses.has(row.course)) fail('Missing parent course.')
        item.course = row.course
        if (key==='modules') modules.set(row.id,row.course)
        else {
          if (row.module!=='' && modules.get(row.module)!==row.course) fail('Invalid module for course.')
          if (!validDay(row.due) || typeof row.done!=='boolean') fail('Invalid deadline or completion value.')
          Object.assign(item,{module:row.module,due:row.due,done:row.done})
        }
      }
      result[key].push(item)
    }
  }
  return result
}
export function remove(data,key,id) {
  data[key] = data[key].filter(row=>row.id!==id)
  if(key==='courses') {
    for(const list of ['modules','assignments']) data[list]=data[list].filter(row=>row.course!==id)
  }
  if(key==='modules') for(const task of data.assignments) if(task.module===id) task.module=''
}
export function visible(tasks,filter,today) {
  return tasks.filter(t=>filter==='all' || (filter==='completed' ? t.done :
    !t.done && (filter==='open' || (filter==='overdue' ? t.due<today : t.due===filter))))
    .sort((a,b)=>a.due.localeCompare(b.due))
}
export function sample(now=new Date()) {
  return validate({version:1,
    courses:['Computer Science','Mathematics','Psychology','English Literature'].map((name,i)=>({name,id:'c'+i,color:colors[i]})),
    modules:['Data Structures','Linear Algebra','Cognitive Psychology','Modern Fiction'].map((name,i)=>({name,id:'m'+i,course:'c'+i})),
    assignments:[
      ['Binary trees worksheet',0,0],['Problem set 4',1,1],['Memory and learning report',2,3],
      ['Literary analysis essay',3,5],['Sorting algorithms lab',0,8],['Matrix transformations',1,12],
      ['Research methods quiz',2,-1,true],['Reading journal',3,-2,true],['Linked lists lab',0,-3,true]
    ].map(([name,c,offset,done=false],i)=>({name,id:'a'+i,course:'c'+c,module:'m'+c,due:day(now,offset),done}))
  })
}

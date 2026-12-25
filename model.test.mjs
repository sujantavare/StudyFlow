import test from 'node:test'
import assert from 'node:assert/strict'
import {day,validDay,validate,sample,empty,visible,remove} from './model.mjs'

const now=new Date(2024,1,28,23,59)
test('local deadlines roll across leap days and years',()=>{
  assert.equal(day(now,1),'2024-02-29')
  assert.equal(day(now,2),'2024-03-01')
  assert.equal(day(new Date(2024,0,1),-1),'2023-12-31')
  for(const d of ['2023-02-29','2024-04-31','0000-01-01','2024-1-1',null])assert.equal(validDay(d),false)
})
test('open dates are sorted and completed work is excluded from overdue',()=>{
  const tasks=sample(now).assignments.reverse()
  const today=day(now)
  assert.equal(visible(tasks,'open',today)[0].due,today)
  assert.deepEqual(visible(tasks,'overdue',today),[])
  assert.equal(visible(tasks,'overdue',day(now,1)).length,1)
  assert.equal(visible(tasks,'completed',today).length,3)
  assert.equal(visible(tasks,today,today).length,1)
  assert.equal(tasks[0].id,'a8')
})
test('backups round-trip, preserve text and drop unknown fields',()=>{
  const data=sample(now)
  data.courses[0].name='<Hello & "world">'
  assert.deepEqual(validate(JSON.parse(JSON.stringify({...data,extra:true}))),data)
  assert.deepEqual(validate(empty()),empty())
})
test('malformed, unsupported and inconsistent imports fail',()=>{
  for(const damage of [
    d=>d.version=2,d=>d.modules=null,d=>d.courses.push(d.courses[0]),
    d=>d.modules[0].course='missing',d=>d.assignments[0].module='m1',
    d=>d.assignments[0].done='false',d=>d.assignments[0].due='2024-02-30',
    d=>d.courses[0].name=' ',d=>d.courses[0].color='unknown',
    d=>d.assignments[0].id='"onclick',d=>d.modules[0].name='z'.repeat(101)
  ]){
    const data=sample(now)
    damage(data)
    assert.throws(()=>validate(data),Error)
  }
})
test('deleting a module retains assignments without dangling references',()=>{
  const data=sample(now)
  remove(data,'modules','m0')
  assert.equal(data.assignments.length,9)
  assert.equal(data.assignments[0].module,'')
  assert.deepEqual(validate(data),data)
})
test('deleting a course removes only its descendants',()=>{
  const data=sample(now)
  remove(data,'courses','c0')
  assert.equal(data.assignments.length,6)
  assert.equal(data.modules.length,3)
  assert.deepEqual(validate(data),data)
})

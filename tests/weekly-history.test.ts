import test from 'node:test';
import assert from 'node:assert/strict';
import { isCompletedThisWeek, clearCompletedThisWeek, saveTasksToStorage, loadTasksFromStorage } from '../src/utils/storage';
import type { Task } from '../src/types';
process.env.TZ = 'America/Detroit';
const now = new Date(2026, 11, 7, 12);
const task = (id: string, completedAt?: string, completed = true): Task => ({id,title:id,category:'homework',priority:'medium',createdAt:now.toISOString(),completed,completedAt});
test('clearing removes only this week and preserves incomplete, older and undated history', () => {
 const tasks=[task('current',new Date(2026,11,6,12).toISOString()),task('previous-week',new Date(2026,11,5,12).toISOString()),task('old','2025-01-01T12:00:00Z'),task('unfinished',now.toISOString(),false),task('missing'),task('invalid','not-a-date'),task('future',new Date(2026,11,8).toISOString())];
 const before=JSON.stringify(tasks);
 assert.deepEqual(clearCompletedThisWeek(tasks,now).map(t=>t.id),['previous-week','old','unfinished','missing','invalid','future']);
 assert.equal(JSON.stringify(tasks),before);
});
test('week starts at local Sunday midnight and excludes next Sunday and future times', () => {
 const sunday=new Date(2026,11,6);
 assert.equal(isCompletedThisWeek(sunday.toISOString(),now),true);
 assert.equal(isCompletedThisWeek(new Date(+sunday-1).toISOString(),now),false);
 assert.equal(isCompletedThisWeek(new Date(2026,11,13).toISOString(),now),false);
 assert.equal(isCompletedThisWeek(new Date(+now+1).toISOString(),now),false);
 assert.equal(isCompletedThisWeek(now.toISOString(),now),true);
});
test('calendar week handles daylight saving and year boundaries', () => {
 for(const date of [new Date(2026,2,9,12),new Date(2026,10,2,12),new Date(2027,0,1,12)]){
  const start=new Date(date);start.setDate(date.getDate()-date.getDay());start.setHours(0,0,0,0);
  assert.equal(isCompletedThisWeek(start.toISOString(),date),true);
  assert.equal(isCompletedThisWeek(new Date(+start-1).toISOString(),date),false);
 }
});
test('preserved tasks survive saving and loading after clearing', () => {
 const saved=new Map<string,string>();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>saved.get(k)??null,setItem:(k:string,v:string)=>saved.set(k,v)}});
 const tasks=[task('old','2020-01-01T00:00:00Z'),task('active',undefined,false),task('current',now.toISOString())];
 const kept=clearCompletedThisWeek(tasks,now);saveTasksToStorage(kept);
 assert.deepEqual(loadTasksFromStorage(),JSON.parse(JSON.stringify(kept)));
 delete (globalThis as any).localStorage;
});

test('the actual clear action changes nothing when confirmation is canceled', async () => {
 const { readFileSync } = await import('node:fs');
 const ts = await import('typescript');
 const { runInNewContext } = await import('node:vm');
 const source = ts.createSourceFile('App.tsx',readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 let handler: import('typescript').Expression | undefined;
 function visit(node: import('typescript').Node) {
  if(ts.isVariableDeclaration(node) && node.name.getText(source)==='handleClearCompletedHistory') handler=node.initializer;
  ts.forEachChild(node,visit);
 }
 visit(source);assert.ok(handler);
 const tasks=[task('current',now.toISOString()),task('old','2020-01-01T00:00:00Z'),task('active',undefined,false)];
 let updated=tasks,confirmed=false,updates=0,sounds=0;
 const action=runInNewContext(`(${handler.getText(source)})`,{
  confirm:()=>confirmed,
  soundManager:{playDeleteSound:()=>sounds++},
  setTasks:(update:(tasks:Task[])=>Task[])=>{updates++;updated=update(updated)},
  clearCompletedThisWeek:(items:Task[])=>clearCompletedThisWeek(items,now),
 });
 action();assert.equal(updated,tasks);assert.equal(updates,0);assert.equal(sounds,0);
 confirmed=true;action();assert.deepEqual(updated.map(t=>t.id),['old','active']);assert.equal(updates,1);
});

// What wants tidying: chapters with nothing to do, errands no chapter links, crowded people, doubled topics and names.
//   node tools/audit.mjs
import {C} from '../dist/shared/content.js';
const linked=new Set(C.sagas.list().flatMap(s=>s.chapters.flatMap(c=>c.quests||[])));
const qs=C.quests.list();
console.log('quests',qs.length,'linked',linked.size,'npcs',C.npcs.list().length);
for(const s of C.sagas.list()){console.log('##',s.name);s.chapters.forEach((c,i)=>{if(!(c.quests||[]).length&&!c.act)console.log(i+1,c.title,c.room,(c.people||[]).join(','))})}
console.log('## unlinked');console.log(qs.filter(q=>!linked.has(q.id)).map(q=>q.id+':'+q.name+'@'+q.giver).join(' | '));
console.log('## crowded givers');const by={};for(const q of qs)(by[q.giver]??=[]).push(q);
for(const [g,l] of Object.entries(by)){const n=C.npcs.get(g);const t=Object.keys(n?.ask||{});if(l.length>=4||t.length>=7)console.log(n?.name,g,'quests',l.length,'topics',t.length,'shown',t.filter(x=>!x.startsWith('~')).length)}
console.log('## topic clash (one word of a giver leads to two different, not opposed, errands / answer overlaps)');
for(const [g,l] of Object.entries(by)){const n=C.npcs.get(g);const m={};for(const q of l)for(const w of (q.askTopic||'').split('|').filter(Boolean))(m[w]??=[]).push(q);
 for(const [w,a] of Object.entries(m))if(a.length>1&&!a.every(q=>a.every(r=>r===q||q.against?.includes(r.id)||r.against?.includes(q.id)||q.needs===r.id||r.needs===q.id)))console.log(n.name,w,a.map(q=>q.id).join(','));
 const seen={};for(const k of Object.keys(n.ask||{}))for(const w of k.replace(/^~/,'').split('|')){if(seen[w])console.log('dup topic',n.name,w,seen[w],k);seen[w]=k}}
const names={};for(const q of qs)(names[q.name]??=[]).push(q.id);for(const [k,v] of Object.entries(names))if(v.length>1)console.log('same name',k,v.join(','));
const nn={};for(const q of C.npcs.list())(nn[q.name]??=[]).push(q.id+'@'+(q.home?.room||''));for(const [k,v] of Object.entries(nn))if(v.length>1)console.log('same npc name',k,v.join(','));
const usedI=new Set();const blob=JSON.stringify([C.npcs.list(),qs,C.reactions.list(),C.recipes.list(),C.places.list(),C.roomtexts?.list?.(),C.tiles.list()]);
console.log('items nobody gives',C.items.list().filter(i=>!blob.includes('"'+i.id+'"')&&!i.catch&&!i.base&&!i.piece).map(i=>i.id+':'+i.name).join(' '));

// Fights every siege errand with 400 to 5000 men: won or lost, and how many are left.   node tools/sieges.mjs
import {C} from '../dist/shared/content.js';import {Game} from '../dist/shared/game.js';
for(const q of C.quests.list()){const s=q.goal.siege;if(!s)continue;const row=[];
 for(const men of [400,500,800,1000,5000]){const g=new Game('s',52);g.addPlayer('p','p');g.apply({type:'create',player:'p',name:'甲',race:'human',gender:'male',roll:5,total:true},0);const p=g.players.get('p'),m=p.martial;m.exp=1e6;m.quests={done:{},list:[{id:q.id,progress:0,since:g.time}]};m.army={men,morale:100};for(const i of C.items.list())if(i.grain)p.inventory[i.id]=60;
  const f=g.world.places.findOpenRoom(s.room,(x,y)=>C.tiles.get(g.world.get(x,y))?.walkable);p.x=f.x;p.y=f.y;const r=g.apply({type:'siege',player:'p'},0);if(!r.ok){row.push('x '+r.message?.slice(0,20));break}
  for(let i=0;i<3000&&m.battle;i++){g.apply({type:'tick',player:'p'},0)}
  row.push(`${men}:${m.quests.list[0]?.progress||m.quests.done[q.id]?'勝':'敗'}${m.army?.men??0}`)}
 console.log(q.id,q.name,s.men,'wall',s.wall,s.hold?'hold '+s.waves:'',row.join(' '))}

// 御獸 (owner 2026-12-27: 「如果有御獸功能也可以作騎兵」, and yes to catching, raising, riding them and letting them fight for one): which beasts can be won over, what sort of seat they make, and the man who knows about it. Rules: rules/beasts.ts.
import type { NpcDef } from "../npcs.js";

/** A beast that can be won over; `seat`: it lets itself be ridden, and how it is drawn. */
export interface MateKind { id: string; seat?: "horse" | "tiger" | "donkey" | "camel" | "ox"; nature: string }
export const MATES: MateKind[] = [
  { id: "yegou", nature: "誰給牠吃，牠就跟誰走。跟定了，趕也趕不走。" },
  { id: "xingxing", nature: "愛喝酒，愛學人穿鞋。《南山經》說吃了牠的肉走得快，牠聽了不太高興。" },
  { id: "lushu", seat: "horse", nature: "跑起來像唱歌。《南山經》說佩著牠的毛，子孫會多。" },
  { id: "yeluotuo", seat: "camel", nature: "走得不快，可是走得完。聞得到十里外的水。" },
  { id: "sanxiayuan", nature: "丟石頭很準，也記得是誰先丟的。" },
  { id: "xuelang", nature: "不肯走在人後面。夜裡牠醒著，你就可以睡。" },
  { id: "dachong", seat: "tiger", nature: "一撲、一掀、一剪。三樣都不中，牠自己也會不好意思。" },
  { id: "si", seat: "ox", nature: "《海內南經》說牠像牛，青黑色，一隻角。脾氣像一堵牆。" },
  { id: "pi", nature: "《爾雅》說牠像熊，黃白的毛。站起來比門高，坐下來比門寬。" },
  { id: "bo", seat: "horse", nature: "《西山經》說牠像馬，一隻角，吃虎豹。老虎看見騎著牠的人，會自己讓路。" },
  { id: "zheng", seat: "tiger", nature: "《西山經》說牠像赤豹，五條尾巴，一隻角，叫起來像敲石頭。" },
];
/** What one throws to a beast to win it over, and feeds it afterwards. */
export const MATE_FOOD = "shouliang";
/** How many of a kind can be out beside their masters at a time in one world. */
export const MATE_BODIES = 4;
export const mateBodies = (folk: NpcDef[]): NpcDef[] => MATES.flatMap(({ id }) => {
  const n = folk.find((x) => x.id === id)!;
  return Array.from({ length: MATE_BODIES }, (_, i): NpcDef => ({ id: `mate-${id}-${i + 1}`, name: n.name, ids: [`mate-${id}`], gender: n.gender, tags: n.tags, beast: true, desc: n.desc, home: { room: "wuguan" }, tale: true, mateOf: id, ally: { way: "beast" }, ask: {},
    skills: n.skills, exp: n.exp, qi: n.qi, attrs: n.attrs, moves: n.moves, defend: n.defend }));
});
export const MATE_FOLK: NpcDef[] = [
  { id: "amu-shou", name: "養獸的阿木", ids: ["amu", "beast keeper"], gender: "male", tags: ["鎮民", "商人"], desc: "一個皮膚曬得黝黑的漢子，肩上、手臂上全是舊爪痕。他說話很輕，走路也很輕，袋子裡卻沙沙作響。", home: { gate: "e", dist: 2 },
    greet: "阿木把手指放在嘴邊：「輕一點，牠剛睡著。」", chat: ["阿木抓了一把獸糧，攤開手掌，一動也不動地等著。", "阿木對著草叢吹了一聲口哨，草叢裡也吹了一聲。"],
    ask: {
      "馴服|馴獸|異獸": "阿木道：「先跟牠打，打到牠沒有力氣了，別下殺手，把獸糧丟過去，說一聲『馴服』。牠越累，你越強，越容易成。牠要是把糧吃了還咬你，那就是還沒有服氣，再來。」他豎起三根手指，「一個人最多養三隻。多了，牠們要吵架的。」",
      "哪些|山海經": "阿木扳著手指：「狗最好養。再來是狌狌、鹿蜀、駱駝，三峽的白猿，雪地的狼。大蟲也可以，得有本事。兕、羆、駁、猙，書上寫的都在，要走很遠。有角的、有蹄的，多半肯給人騎。吃人的那幾種別想了，牠們看你的眼神不一樣。」",
      "騎|坐騎": "阿木道：「騎在上頭，衝得快，閃得也快，仗打起來不一樣。到了車馬行，自己有坐騎的，也不用再花錢租馬。只是牠一次只能做一件事：給你騎，就不能自己下去咬人。」",
      "受傷|死": "阿木沉默了一會兒：「牠會替你打，也會受傷。傷重了，牠自己會退，你不要逼牠。真的給人打倒了，抬回來養，要好些日子，多餵幾回好得快些。」他摸了摸臂上最深的那道疤，「我年輕的時候，逼過一次。」",
    },
    sells: ["shouliang"], exp: 6_000, skills: { unarmed: 40, dodge: 50 } },
];

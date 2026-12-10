// Turns typed MUD commands into Actions (which change the game) or views (which only read it).
// English commands follow ES2/LPMud habits; Chinese aliases are accepted too.
import { C } from "./content.js";
import type { Action } from "./game.js";
import { DIRS, type DirId } from "./rooms.js";
import { findSkill } from "./skills.js";

export type Parsed =
  | { kind: "action"; action: Action }
  | { kind: "look"; target?: string }
  | { kind: "inventory" }
  | { kind: "score" }
  | { kind: "hp" }
  | { kind: "skills"; target?: string }
  | { kind: "list" }
  | { kind: "time" }
  | { kind: "recipes" }
  | { kind: "help" }
  | { kind: "map" }
  | { kind: "worlds" }
  | { kind: "host" }
  | { kind: "join"; code: string }
  | { kind: "leave" }
  | { kind: "who" }
  | { kind: "export" }
  | { kind: "say"; text: string }
  | { kind: "emote"; text: string }
  | { kind: "error"; message: string };

const DIR_WORDS: Record<string, DirId> = {
  n: "n", north: "n", 北: "n",
  s: "s", south: "s", 南: "s",
  e: "e", east: "e", 東: "e", 东: "e",
  w: "w", west: "w", 西: "w",
};

export function parseDir(word: string | undefined): DirId | null {
  return word ? DIR_WORDS[word.toLowerCase()] ?? null : null;
}

/** Find an item by id or Chinese name. */
export function findItem(word: string): string | null {
  const w = word.trim();
  if (C.items.get(w)) return w;
  return C.items.list().find((i) => i.name === w)?.id ?? null;
}

export const HELP = `常用指令（括號入面係中文寫法）：
  n s e w（北 南 東 西）  行去嗰個方向
  look / l（看） [目標]    睇周圍，或者睇人、細節
  dig <方向>（掘）        掘隔籬格，例如 dig e
  place <物品> <方向>（放） 例如 place 木板 n
  craft <物品>（合成）     例如 craft 木板
  recipes（配方）          睇合成配方
  i / inventory（背包）    睇身上有咩
  score / sc（狀態）       睇角色資料、武者等級同經驗
  hp（氣血）               睇精、氣、神同內力
  time（時辰）             睇而家係咩時辰
  skills / sk（技能）       睇你識嘅武功；skills <師父> 睇佢教咩
  apprentice <人>（拜師）  拜師，例如 apprentice 展昭
  learn <人> <武功> [次數]（學）  例如 learn 王教頭 基本拳腳 10
  practice <基本武功> [次數]（練） 練 enable 咗嘅特殊武功，例如 practice sword 10
  enable <基本> <特殊>（激發）  例如 enable sword 南俠劍法；淨打 enable 睇而家用緊咩
  dazuo <數>（打坐）       用氣練內力，例如 dazuo 30（要學過內功）
  tuna <數>（吐納）        用精練神，例如 tuna 30（要學過內功）
  halt（停）               停止打坐、吐納，或者停止比試
  fight <人>（比試）       同人切磋，打到一方唔夠氣就停
  kill <人或野獸>（殺）     拚命，打到一方暈低或者死
  jiali <數>（加力）       每招用幾多內力加強傷害
  exert（運氣）            用 20 點內力補返氣
買賣同錢莊（100 文 = 1 兩白銀，100 兩白銀 = 1 兩黃金）：
  list（價目）             睇呢度啲人賣咩
  buy <物品> [數量]（買）   例如 buy 饅頭 2
  sell <物品> [數量]（賣）  雜貨鋪同鐵匠鋪會用半價收
  deposit <文> / all（存）  喺錢莊存錢；死咗身上啲錢會冇，存咗就唔會
  withdraw <文> / all（取） 喺錢莊取錢
  wield / unwield <兵器>   拎起或者收起兵器；wear / remove <衣甲> 著或者除
  eat <食物>（食）          食嘢補氣，金創藥醫傷
  打鬥中行開有一半機會走得甩；死咗會喺城隍廟醒返，但會失去身上啲錢同少少經驗
  describe <描述>         寫自己嘅外觀
  retire <角色名>（歸隱）  放棄呢個角色，身上物品全部消失，重新建立角色
  ask <人> about <事>（問） 向人打聽，例如 ask 說書先生 about 五鼠；唔講事就會話你知可以問咩
  say <說話> 或者 '說話     講嘢
  emote <動作> 或者 :動作   做動作
起場景（要企喺自己鋪嘅木地板上面）：
  roomname <名>          改場景名
  roomdesc <描述>         寫場景描述
  detail <細節> <描述>     加細節，人哋可以 look <細節>
  undetail <細節>          刪除細節
多人（同朋友玩）：
  host（開房）            將而家嘅世界開放俾朋友，會顯示房號
  join <房號>（加入）      加入朋友嘅房
  bring（帶入）            加入之後，申請帶你嘅單機角色入去（要經評定）
  who（邊個）              睇邊個喺度
  leave（離開）            離開房，返去自己嘅世界
其他：map（地圖）開關小地圖、world（世界）切換世界、help（說明）`;

export function parse(input: string, player: string, at: { x: number; y: number }): Parsed {
  const offset = (d: DirId) => ({ x: at.x + DIRS[d].dx, y: at.y + DIRS[d].dy });
  const line = input.trim();
  if (!line) return { kind: "look" };
  if (line.startsWith("'")) return { kind: "say", text: line.slice(1).trim() };
  if (line.startsWith(":")) return { kind: "emote", text: line.slice(1).trim() };
  const space = line.search(/\s/);
  const verb = (space < 0 ? line : line.slice(0, space)).toLowerCase();
  const rest = space < 0 ? "" : line.slice(space + 1).trim();
  const args = rest.split(/\s+/).filter(Boolean);

  const dir = parseDir(verb);
  if (dir) return { kind: "action", action: { type: "move", player, dir } };

  switch (verb) {
    case "go": case "走": {
      const d = parseDir(args[0]);
      return d ? { kind: "action", action: { type: "move", player, dir: d } } : { kind: "error", message: "去邊個方向？例如 go north" };
    }
    case "look": case "l": case "看":
      return { kind: "look", target: rest || undefined };
    case "i": case "inv": case "inventory": case "背包":
      return { kind: "inventory" };
    case "score": case "sc": case "狀態":
      return { kind: "score" };
    case "hp": case "氣血":
      return { kind: "hp" };
    case "time": case "時辰": case "時間":
      return { kind: "time" };
    case "dazuo": case "exercise": case "打坐":
    case "tuna": case "respirate": case "吐納": {
      const type = ["dazuo", "exercise", "打坐"].includes(verb) ? "dazuo" : "tuna";
      const amount = Number(args[0]);
      return Number.isFinite(amount) && amount > 0 ? { kind: "action", action: { type, player, amount } }
        : { kind: "error", message: `用法：${type} <數量>，例如 ${type} 30` };
    }
    case "ask": case "問": case "打聽": {
      // ask <npc> about <topic> | ask <npc> <topic>
      const m = rest.match(/^(.+?)\s+about\s+(.+)$/i) ?? rest.match(/^(\S+)\s*(.*)$/);
      return m ? { kind: "action", action: { type: "ask", player, target: m[1].trim(), topic: (m[2] ?? "").trim() } }
        : { kind: "error", message: "用法：ask <人> about <事>，例如 ask 展昭 about 御貓" };
    }
    case "skills": case "sk": case "cha": case "技能": case "武功":
      return { kind: "skills", target: rest || undefined };
    case "apprentice": case "bai": case "拜師":
      return rest ? { kind: "action", action: { type: "apprentice", player, target: rest } } : { kind: "error", message: "拜邊個為師？例如 apprentice 展昭" };
    case "learn": case "xue": case "學": {
      // learn <skill> from <npc> [n] | learn <npc> <skill> [n]
      let times: number | undefined;
      let words = args;
      if (words.length > 2 && /^\d+$/.test(words[words.length - 1])) { times = Number(words[words.length - 1]); words = words.slice(0, -1); }
      const from = words.findIndex((w) => w.toLowerCase() === "from" || w === "從");
      const [who, what] = from > 0 ? [words.slice(from + 1).join(" "), words.slice(0, from).join(" ")] : [words[0], words.slice(1).join(" ")];
      const skill = what ? findSkill(what) : null;
      if (!who || !skill) return { kind: "error", message: "用法：learn <人> <武功> [次數]，例如 learn 王教頭 基本拳腳 10" };
      return { kind: "action", action: { type: "learn", player, target: who, skill, times } };
    }
    case "practice": case "lian": case "練": {
      const skill = args[0] ? findSkill(args[0]) : null;
      const times = args[1] ? Number(args[1]) : undefined;
      if (!skill) return { kind: "error", message: "用法：practice <基本武功> [次數]，例如 practice sword 10" };
      return { kind: "action", action: { type: "practice", player, skill, times: Number.isFinite(times) ? times : undefined } };
    }
    case "enable": case "jifa": case "激發": {
      if (!args.length) return { kind: "skills" };
      if (args.length === 1) return { kind: "error", message: "用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消" };
      const basic = findSkill(args[0]);
      const special = args[1] && !["none", "無", "冇"].includes(args[1].toLowerCase()) ? findSkill(args.slice(1).join(" ")) : null;
      if (!basic || (args[1] && !["none", "無", "冇"].includes(args[1].toLowerCase()) && !special)) {
        return { kind: "error", message: "用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消" };
      }
      return { kind: "action", action: { type: "enable", player, basic, special } };
    }
    case "kill": case "k": case "殺":
      return rest ? { kind: "action", action: { type: "kill", player, target: rest } } : { kind: "error", message: "殺邊個？例如 kill 野狗" };
    case "fight": case "比試": case "切磋":
      return rest ? { kind: "action", action: { type: "fight", player, target: rest } } : { kind: "error", message: "同邊個比試？例如 fight 王教頭" };
    case "jiali": case "加力": {
      const n = Number(args[0]);
      return Number.isFinite(n) ? { kind: "action", action: { type: "jiali", player, amount: n } } : { kind: "error", message: "用法：jiali <數>，例如 jiali 5；jiali 0 唔加力" };
    }
    case "exert": case "yun": case "運氣": case "運功":
      return { kind: "action", action: { type: "exert", player } };
    case "list": case "價目": case "貨品":
      return { kind: "list" };
    case "buy": case "買": case "sell": case "賣": {
      const type = verb === "buy" || verb === "買" ? "buy" : "sell";
      const last = args[args.length - 1];
      const count = args.length > 1 && /^\d+$/.test(last) ? Number(last) : undefined;
      const item = findItem((count ? args.slice(0, -1) : args).join(" "));
      return item ? { kind: "action", action: { type, player, item, count } } : { kind: "error", message: `用法：${type} <物品> [數量]，例如 ${type} 饅頭 2` };
    }
    case "deposit": case "存": case "withdraw": case "取": {
      const type = verb === "deposit" || verb === "存" ? "deposit" : "withdraw";
      const amount = ["all", "全部"].includes(args[0]?.toLowerCase() ?? "") ? "all" : Number(args[0]);
      return amount === "all" || (Number.isFinite(amount) && amount > 0) ? { kind: "action", action: { type, player, amount } }
        : { kind: "error", message: `用法：${type} <文數> 或者 ${type} all，100 文 = 1 兩白銀` };
    }
    case "wield": case "拎": case "wear": case "著": case "穿": case "eat": case "食": case "吃": {
      const type = ["wield", "拎"].includes(verb) ? "wield" : ["wear", "著", "穿"].includes(verb) ? "wear" : "eat";
      const item = findItem(rest);
      return item ? { kind: "action", action: { type, player, item } } : { kind: "error", message: `用法：${type} <物品>` };
    }
    case "unwield": case "收起":
      return { kind: "action", action: { type: "unwield", player } };
    case "remove": case "除":
      return { kind: "action", action: { type: "remove", player } };
    case "halt": case "停": case "停止":
      return { kind: "action", action: { type: "halt", player } };
    case "recipes": case "配方":
      return { kind: "recipes" };
    case "help": case "?": case "說明":
      return { kind: "help" };
    case "map": case "地圖":
      return { kind: "map" };
    case "world": case "worlds": case "世界":
      return { kind: "worlds" };
    case "host": case "開房":
      return { kind: "host" };
    case "join": case "加入":
      return /^[a-z0-9]{6}$/i.test(args[0] ?? "") ? { kind: "join", code: args[0].toLowerCase() } : { kind: "error", message: "用法：join <6 個字母嘅房號>" };
    case "leave": case "離開":
      return { kind: "leave" };
    case "who": case "邊個":
      return { kind: "who" };
    case "bring": case "帶入":
      return { kind: "export" };
    case "say": case "說":
      return rest ? { kind: "say", text: rest } : { kind: "error", message: "你想講咩？" };
    case "emote": case "動作":
      return rest ? { kind: "emote", text: rest } : { kind: "error", message: "你想做咩動作？" };
    case "dig": case "掘": {
      const d = parseDir(args[0]);
      if (!d) return { kind: "error", message: "掘邊個方向？例如 dig e" };
      return { kind: "action", action: { type: "dig", player, ...offset(d) } };
    }
    case "place": case "放": {
      const d = parseDir(args[args.length - 1]);
      const name = args.slice(0, -1).join(" ");
      const item = name ? findItem(name) : null;
      if (!d || !item) return { kind: "error", message: "用法：place <物品> <方向>，例如 place 木板 n" };
      return { kind: "action", action: { type: "place", player, item, ...offset(d) } };
    }
    case "craft": case "合成": {
      const item = findItem(rest);
      const recipe = C.recipes.find((r) => r.output.item === item);
      if (!recipe) return { kind: "error", message: "合成咩？打 recipes 睇配方。" };
      return { kind: "action", action: { type: "craft", player, recipe: recipe.id } };
    }
    case "retire": case "歸隱":
      return { kind: "action", action: { type: "retire", player, confirm: rest } };
    case "describe": case "描述":
      return rest ? { kind: "action", action: { type: "describe", player, text: rest.replace(/\\n/g, "\n") } }
        : { kind: "error", message: "用法：describe <描述>" };
    case "roomname":
      return { kind: "action", action: { type: "scene", player, field: "name", text: rest } };
    case "roomdesc":
      return { kind: "action", action: { type: "scene", player, field: "desc", text: rest.replace(/\\n/g, "\n") } };
    case "detail": {
      const [k, ...t] = args;
      return { kind: "action", action: { type: "scene", player, field: "detail", key: k, text: t.join(" ") } };
    }
    case "undetail":
      return { kind: "action", action: { type: "scene", player, field: "undetail", key: args[0], text: "" } };
  }
  return { kind: "error", message: `冇「${verb}」呢個指令，打 help 睇說明。` };
}

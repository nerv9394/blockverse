// Turns typed MUD commands into Actions (which change the game) or views (which only read it).
// English commands follow ES2/LPMud habits; Chinese aliases are accepted too.
import { ITEMS, RECIPES } from "./content.js";
import type { Action } from "./game.js";
import { DIRS, type DirId } from "./rooms.js";

export type Parsed =
  | { kind: "action"; action: Action }
  | { kind: "look"; target?: string }
  | { kind: "inventory" }
  | { kind: "score" }
  | { kind: "hp" }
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
  if (ITEMS[w]) return w;
  return Object.values(ITEMS).find((i) => i.name === w)?.id ?? null;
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
  dazuo <數>（打坐）       用氣練內力，例如 dazuo 30（要學過內功）
  tuna <數>（吐納）        用精練神，例如 tuna 30（要學過內功）
  halt（停）               停止打坐或者吐納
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
      const recipe = RECIPES.find((r) => r.output.item === item);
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

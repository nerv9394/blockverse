// Text for wild rooms, by tile id: names and descriptions picked by the seed, and how the tile reads from next door.
// The order inside `names` and `descs` is part of world generation: do not reorder without a new generation.
import type { WildText } from "../rooms.js";

export const ROOM_TEXTS: WildText[] = [
  { id: "grass",
    names: ["草地", "青草坡", "曠野", "野花地"],
    descs: [
      "一片開闊嘅草地，風吹過時草浪一層層咁推開。",
      "青草長到腳眼咁高，偶然有幾隻蚱蜢跳出嚟。",
      "四周好靜，只聽到風聲同遠處嘅雀仔叫。",
      "草叢中間開滿細細粒嘅野花，黃白相間。",
    ],
    seen: "草地",
  },
  { id: "dirt",
    names: ["泥地", "翻開嘅泥地"],
    descs: ["地面俾人掘開過，泥土仲係鬆嘅。", "一塊光禿禿嘅泥地，上面有幾個腳印。"],
    seen: "泥地",
  },
  { id: "sand",
    names: ["沙灘", "河岸"],
    descs: ["幼細嘅沙粒喺腳底沙沙作響，水邊有啲細貝殼。", "濕潤嘅沙地，水氣撲面。"],
    seen: "沙地",
  },
  { id: "floor",
    names: ["木地板"],
    descs: ["一塊塊木板鋪得平平整整，睇得出係有人親手起嘅。"],
    seen: "木地板",
  },
];

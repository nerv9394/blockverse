// Text for wild rooms, by tile id: names and descriptions picked by the seed, and how the tile reads from next door.
// The order inside `names` and `descs` is part of world generation: do not reorder without a new generation.
import type { WildText } from "../rooms.js";

export const ROOM_TEXTS: WildText[] = [
  { id: "grass",
    names: ["草地", "青草坡", "曠野", "野花地"],
    descs: [
      "一片開闊的草地，風吹過時草浪一層層地推開。",
      "青草長到腳踝那麼高，偶爾有幾隻蚱蜢跳出來。",
      "四周很靜，只聽到風聲和遠處的鳥叫。",
      "草叢間開滿細碎的野花，黃白相間。",
    ],
    seen: "草地",
  },
  { id: "dirt",
    names: ["泥地", "翻開的泥地"],
    descs: ["地面被人挖開過，泥土還是鬆的。", "一塊光禿禿的泥地，上面有幾個腳印。"],
    seen: "泥地",
  },
  { id: "sand",
    names: ["沙灘", "河岸"],
    descs: ["細細的沙粒在腳底沙沙作響，水邊有些小貝殼。", "濕潤的沙地，水氣撲面。"],
    seen: "沙地",
  },
  { id: "floor",
    names: ["木地板"],
    descs: ["一塊塊木板鋪得平平整整，看得出是有人親手鋪的。"],
    seen: "木地板",
  },
];

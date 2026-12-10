// Martial skills: basic skills (no `basic` field) and special skills (enabled on the basics listed).
// All names and move texts are written for this game.
import type { SkillDef } from "../skills.js";

export const SKILLS: SkillDef[] = [
  {
    id: "unarmed", name: "基本拳腳", aliases: ["拳", "拳腳"],
    moves: [
      { text: "$N揮拳打向$n嘅$l。" },
      { text: "$N提起右腳，一腳踢向$n嘅$l。" },
      { text: "$N雙拳齊出，搥向$n嘅$l。" },
    ],
    parry: ["$n雙手一格，擋開咗呢招。"],
  },
  {
    id: "sword", name: "基本劍法", aliases: ["劍", "劍法"], weapon: "sword",
    moves: [{ text: "$N舉起$w，一劍劈向$n嘅$l。" }, { text: "$N$w一挺，直刺$n嘅$l。" }],
    parry: ["$n用$w一撥，架開咗呢招。"],
  },
  {
    id: "blade", name: "基本刀法", aliases: ["刀", "刀法"], weapon: "blade",
    moves: [{ text: "$N揮動$w，斬向$n嘅$l。" }, { text: "$N$w一翻，橫削$n嘅$l。" }],
    parry: ["$n用$w一擋，「噹」一聲格開咗呢招。"],
  },
  { id: "parry", name: "基本招架", aliases: ["招架"], parry: ["$n見招拆招，擋開咗呢一擊。"] },
  { id: "dodge", name: "基本輕功", aliases: ["輕功"], dodge: ["$n向旁邊一閃，避開咗。", "$n身子一縮，呢招落咗空。"] },
  { id: "force", name: "基本內功", aliases: ["內功"] },

  // 南俠展昭
  {
    id: "nanxiajian", name: "南俠劍法", basic: ["sword", "parry"], weapon: "sword",
    moves: [
      { text: "$N身形一晃，使出一招「穿簾燕」，$w斜斜刺向$n嘅$l。", hit: 10 },
      { text: "$N一招「夜雨敲窗」，$w點點寒光，籠罩住$n嘅$l。", hit: 5, dmg: 10 },
      { text: "$N猛然撲前，一招「靈貓撲鼠」，$w快如閃電，直取$n嘅$l！", hit: 15, dmg: 15 },
      { text: "$N使出「孤燈照壁」，$w一劍平平推出，指住$n嘅$l。", dmg: 20 },
    ],
    parry: ["$n$w一圈，使出「閉門推月」，將呢招輕輕帶開。"],
  },
  {
    id: "yanzifei", name: "燕子飛", basic: ["dodge"],
    dodge: [
      "$n一個「燕子三抄水」，身形輕輕一折，避開咗呢招。",
      "$n腳尖一點，好似燕子掠過水面，已經飄開咗幾尺。",
      "$n身子一縱，喺半空打個轉，輕輕落喺一旁。",
    ],
  },
  // 北俠歐陽春
  {
    id: "qibaodao", name: "七寶刀法", basic: ["blade", "parry"], weapon: "blade",
    moves: [
      { text: "$N大喝一聲，一招「七星落地」，$w化作七道刀光，斬向$n嘅$l。", dmg: 20 },
      { text: "$N刀鋒一轉，使出「寶光照夜」，$w挾住一陣風聲劈向$n嘅$l。", hit: 10, dmg: 10 },
      { text: "$N紫鬚飄動，一招「紫髯拂雪」，$w輕輕一拖，抹向$n嘅$l。", hit: 15 },
    ],
    parry: ["$n$w一豎，使出「金鎖橫江」，牢牢封住呢招。"],
  },
  { id: "beixiaxinfa", name: "北俠心法", basic: ["force"] },
  // 虬髯客
  {
    id: "qiuranquan", name: "虬髯拳", basic: ["unarmed", "parry"],
    moves: [
      { text: "$N赤鬚一張，一招「虬龍出海」，右拳轟向$n嘅$l！", dmg: 20 },
      { text: "$N身子一側，使出「醉擲金樽」，左掌斜劈$n嘅$l。", hit: 10 },
      { text: "$N雙拳連環，一招「扶餘破浪」，一浪接一浪咁打向$n嘅$l。", hit: 5, dmg: 15 },
    ],
    parry: ["$n大笑一聲，左臂一攔，硬生生擋住呢招。"],
  },
  { id: "fuyuxinfa", name: "扶餘心法", basic: ["force"] },
  {
    id: "talangbu", name: "踏浪步", basic: ["dodge"],
    dodge: ["$n腳下好似踩住浪頭，一起一伏，已經閃咗開去。", "$n向後一仰，好似海浪退潮，避開咗呢招。"],
  },
];

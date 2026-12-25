// The country (src/shared/land.ts): x runs east and y south from 青石鎮's square, in cells. Changing anything here means a new world generation.
import type { LandDef } from "../land.js";

export const LAND: LandDef = {
  desert: -258, snow: -188, south: 98, sea: 302,
  rivers: [
    // 黃河 with its great bend north round the 河套, then east past 孟津 to the sea; 渭水 runs into it at the bend
    { id: "huanghe", name: "黃河", from: 2, to: 5, course: [[-300, -62], [-246, -66], [-205, -104], [-190, -150], [-150, -168], [-108, -150], [-100, -100], [-97, -72], [-70, -76], [-20, -80], [40, -84], [80, -88], [120, -106], [200, -122], [330, -140]] },
    { id: "weishui", name: "渭水", from: 1.8, to: 2.4, course: [[-246, -20], [-200, -24], [-150, -27], [-118, -30], [-97, -72]] },
    { id: "changjiang", name: "長江", from: 2.5, to: 6, course: [[-300, 70], [-236, 100], [-196, 134], [-150, 112], [-104, 118], [-66, 142], [-24, 140], [20, 126], [70, 146], [112, 134], [160, 108], [196, 98], [250, 104], [330, 112]] },
    { id: "hanshui", name: "漢水", from: 1.8, to: 2.6, course: [[-176, 30], [-128, 42], [-84, 72], [-52, 82], [-18, 104], [20, 126]] },
    { id: "huaihe", name: "淮河", from: 1.8, to: 2.6, course: [[-6, 60], [50, 64], [104, 48], [180, 48], [240, 24], [330, 20]] },
  ],
  lakes: [
    { name: "洞庭湖", x: -62, y: 184, rx: 22, ry: 14 }, { name: "鄱陽湖", x: 122, y: 172, rx: 9, ry: 13 }, { name: "太湖", x: 222, y: 142, rx: 13, ry: 9 }, { name: "東湖", x: -22, y: 13, rx: 6, ry: 5 }, { name: "微山湖", x: 122, y: -44, rx: 6, ry: 8 },
  ],
  ranges: [
    { name: "祁連", spine: [[-250, -230], [-246, -130], [-252, -84]], spread: 22, high: 1 }, { name: "隴山", spine: [[-250, -44], [-244, -34]], spread: 14, high: 0.9 }, { name: "岷山", spine: [[-246, 30], [-240, 82], [-250, 160], [-240, 250]], spread: 24, high: 1 },
    { name: "秦嶺", spine: [[-228, 12], [-180, 20], [-128, 24], [-96, 14]], spread: 13, high: 0.85 }, { name: "太行", spine: [[-86, -196], [-66, -140], [-46, -112]], spread: 15, high: 0.9 }, { name: "燕山", spine: [[-20, -232], [50, -246], [130, -236]], spread: 14, high: 0.85 },
    { name: "泰山", spine: [[168, -70], [206, -66]], spread: 11, high: 0.8 }, { name: "大別", spine: [[20, 92], [78, 100]], spread: 12, high: 0.8 }, { name: "巫山", spine: [[-150, 88], [-112, 94]], spread: 13, high: 0.8 },
    { name: "南嶺", spine: [[-170, 226], [-80, 236], [40, 222], [130, 230]], spread: 17, high: 0.9 }, { name: "武夷", spine: [[170, 236], [196, 214]], spread: 13, high: 0.8 },
    { name: "天山", spine: [[-560, -120], [-430, -150], [-300, -118]], spread: 24, high: 0.95 }, { name: "蔥嶺", spine: [[-560, 130], [-440, 150], [-320, 120]], spread: 22, high: 0.95 },
  ],
  // near the first town: a crag to quarry and mine
  hills: [{ x: 25, y: -13, r: 9 }, { x: -30, y: -10, r: 7 }],
  regions: [
    { id: "xiyu", name: "西域", west: -258 }, { id: "beidi", name: "北地", north: -188 }, { id: "guanzhong", name: "關中", west: -96, north: 30 }, { id: "bashu", name: "巴蜀", west: -110 },
    { id: "haibin", name: "海濱", east: 268 }, { id: "hebei", name: "河北", north: -86 }, { id: "qilu", name: "齊魯", east: 84, north: 44 }, { id: "zhongyuan", name: "中原", north: 62 }, { id: "jingchu", name: "荊楚", west: 90 }, { id: "jiangnan", name: "江南" },
  ],
};

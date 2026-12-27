// 天氣: a new one every WEATHER_TICKS (three 時辰), drawn from the world seed and the time, so it replays exactly and every
// copy of the game sees the same sky. weight: how often it comes; sky / nightSky: the line in rooms under the open sky;
// news: told to everyone when it begins; reactions may ask for a weather (`ReactionDef.weather`).
export interface WeatherDef {
  id: string;
  name: string;
  weight: number;
  sky: string;
  nightSky?: string;
  news: string;
  /** Wood is wet: a fire burns half as long. */
  wet?: boolean;
  /** Out in the wild, beasts notice you less: an aggressive one springs only with this chance each heartbeat. */
  hide?: number;
  /** How the same sky looks in a region of its own (data/land.ts): it does not rain in the desert, and in the far north rain is snow. `as`: the weather whose picture it has. Only what is
   *  shown; errands and reactions ask for the weather itself. Shown through `tr`. */
  where?: Record<string, { name: string; as: string; sky: string }>;
}

export const WEATHERS: WeatherDef[] = [
  { id: "clear", name: "晴", weight: 5, sky: "天色晴朗，萬里無雲。", nightSky: "夜空清朗，滿天星斗。", news: "雲開霧散，天晴了。" },
  { id: "cloudy", name: "多雲", weight: 3, sky: "天上雲層厚厚的，太陽時隱時現。", nightSky: "雲遮住了月亮，四周黑沉沉的。", news: "天上的雲漸漸多了起來。" },
  { id: "drizzle", name: "細雨", weight: 2, sky: "細雨濛濛，打在臉上涼涼的。", news: "天上飄起了細雨。",
    where: { xiyu: { name: "乾風", as: "wind", sky: "遠處有一片雨落下來，還沒有落到地上就乾了。" }, beidi: { name: "細雪", as: "snow", sky: "細雪一粒一粒地落，落在袖子上，過了一會才化。" } } },
  { id: "storm", wet: true, name: "大雨", weight: 1, sky: "大雨傾盆，雷聲隆隆，雨水打得人睜不開眼。", news: "一聲霹靂，大雨傾盆而下！", hide: 0.6,
    where: { xiyu: { name: "沙暴", as: "wind", sky: "黃沙遮天，太陽只剩一個影子，駱駝都背過身去臥下了。" }, beidi: { name: "暴雪", as: "snow", sky: "大雪橫著下，伸出手去，看不見自己的手指。" } } },
  { id: "fog", name: "霧", weight: 1, sky: "四周起了濃霧，幾步外就看不清人影。", news: "四周慢慢起了霧。", hide: 0.3 },
  { id: "snow", wet: true, name: "雪", weight: 1, sky: "彤雲密布，朔風凜凜，大雪紛紛揚揚地下著，四下一片白茫茫。", news: "朔風一起，天上飄起了大雪。" },
  { id: "wind", name: "大風", weight: 1, sky: "大風呼呼地吹，塵土飛揚，樹枝亂搖。", news: "忽然颳起了大風。" },
];

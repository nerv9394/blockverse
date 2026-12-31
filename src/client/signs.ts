// The signs of the map for those who don't read Chinese (owner 2026-12-30: 「一個中文字可以代表，但英文一個英文字有時很難明白」「但人物呢？地圖呢？」): 門 藥 當 錢 say all to one who reads them and nothing to one who doesn't. In another language each is a small picture of the thing, and under the large map stands what each picture is.
const ART: Record<string, string> = {
  門: "M3 8h18M5 8v12M19 8v12M9 20v-6a3 3 0 0 1 6 0v6M6 4.5h12",
  客: "M3 19V7M3 14.5h18V19M21 14.5V13a3 3 0 0 0-3-3h-7v4.500M7.200 9.600a1.700 1.700 0 1 0 .01 0",
  錢: "M12 3.500a8.500 8.500 0 1 0 .01 0M9 9h6v6H9z",
  雜: "M4.500 9h15L18 20H6zM9 9V7a3 3 0 0 1 6 0v2M9.500 13v3M14.500 13v3",
  鐵: "M3 7h15c0 3.500-3 4.500-5 4.500V15h3v4H7v-4h2v-3.500C6 11.500 4 10.500 3 7zM18 7h3.500",
  武: "M5 4l13 13M19 4L6 17M3.500 14.500l6 6M20.500 14.500l-6 6",
  茶: "M4 9.500h13V14a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.500a2 2 0 0 1 0 5H17M8 3.500v3M12.500 3.500v3",
  廟: "M12 2v3M4 9.500l8-4.500 8 4.500zM6.500 9.500V13M17.500 9.500V13M3 17l9-4 9 4zM6 17v4.500h12V17M12 21.500V18",
  藥: "M4 11h16M5.500 11a6.500 6.500 0 0 0 13 0M9 20.500h6M12.500 11l5-8",
  當: "M12 4v16M7.500 20h9M5 7h14M5 7l-3 6.500h6zM19 7l-3 6.500h6z",
  扉: "M6 3h12v18H6zM14.500 12a.6.6 0 1 0 .01 0",
  口: "M6 3h12v18M6 3v18l7-3V6z",
  廳: "M3 9l9-5 9 5M5 9v11M19 9v11M9.700 9v11M14.300 9v11M3 20.500h18",
  屋: "M3 11.500L12 4l9 7.500M6 10v10.500h12V10M10 20.500V15h4v5.500",
  洞: "M3 20c0-9 4-15 9-15s9 6 9 15zM9 20c0-4 1-6.500 3-6.500s3 2.500 3 6.500",
  家: "M2.500 11.500L12 3.500l9.500 8M5.500 9.500v11h13v-11M12 18.500c-3-2-4-3.200-4-4.600a2 2 0 0 1 4-.6a2 2 0 0 1 4 .6c0 1.400-1 2.600-4 4.600",
  灶: "M3 9h18v11.500H3zM8 20.500V17a4 4 0 0 1 8 0v3.500M6 9a6 4.500 0 0 1 12 0M12 4.500V3",
  圃: "M3 20h18M12 20v-9M12 14c-4 0-6-2-6-5.500c4 0 6 2 6 5.500M12 11c0-4 2-6 6-6c0 4-2 6-6 6",
  井: "M5 13h14v7.500H5zM7 13V5M17 13V5M4 5.500L12 2.500l8 3M12 5v4.500M10 9.500h4v3.500",
  倉: "M4 4h16v16.500H4zM4 12h16M9.500 8h5M9.500 16h5",
  練: "M12 3v18M7 21h10M12 8h6M12 12H6M12 15.500h5M10 3h4",
  工: "M4 6.500L8.500 3l6 5-4 4.500zM12.500 10l8 9-2 2-8.500-8.500",
  暖: "M4 20.500V11a8 7 0 0 1 16 0v9.500zM12 4v16.500M4 12.500h16",
  棧: "M4.500 13V8a6.500 5 0 0 1 13 0v5M2.500 13H22M11 13.500a3.800 3.800 0 1 0 .01 0",
  鄰: "M2 13l5-5 5 5M3.500 12v8h7v-8M12.500 11l5-5 5 5M14 10v10h7V10",
  卍: "M12 12h3v3H9V8.500h9.500v10h-13V5H15",
};
export const pictured = (glyph: string): boolean => glyph in ART;
export function signIcon(glyph: string): SVGSVGElement {
  const n = "http://www.w3.org/2000/svg", s = document.createElementNS(n, "svg"), p = document.createElementNS(n, "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "signart"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ART[glyph] ?? ""); s.append(p); return s;
}

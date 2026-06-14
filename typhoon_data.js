// 台灣歷年颱風假資料 (2010–2025)
// 資料來源：行政院人事行政總處、各縣市政府公告、中央氣象署
// 格式：{ typhoon, year, date, counties:[放假縣市], level, maxWind(m/s), rainfall(mm), distance(km) }

const TYPHOON_DATA = [
  // ── 2025 ──────────────────────────────────────────────────────────────────
  // 鳳凰 (Fung-wong)：11/12 登陸屏東恆春，睽違58年首個11月登陸台灣颱風
  { typhoon: "鳳凰", year: 2025, date: "2025-11-11", counties: ["桃園市","宜蘭縣","花蓮縣","澎湖縣"], level: "中度颱風", maxWind: 38, rainfall: 150, distance: 300 },
  { typhoon: "鳳凰", year: 2025, date: "2025-11-12", counties: ["苗栗縣","台中市","彰化縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","澎湖縣"], level: "中度颱風", maxWind: 38, rainfall: 300, distance: 0 },
  // 楊柳 (Podul)：8/13 登陸台東太麻里，南部+花東大放假
  { typhoon: "楊柳", year: 2025, date: "2025-08-13", counties: ["雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","花蓮縣","台東縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 43, rainfall: 400, distance: 0 },
  // 丹娜絲 (Danas)：7/6 登陸嘉義布袋，1958年後首個登陸嘉義颱風，中南部放假
  { typhoon: "丹娜絲", year: 2025, date: "2025-07-06", counties: ["嘉義縣","嘉義市","台南市","高雄市","屏東縣","澎湖縣"], level: "中度颱風", maxWind: 35, rainfall: 300, distance: 0 },
  { typhoon: "丹娜絲", year: 2025, date: "2025-07-07", counties: ["台中市","彰化縣","南投縣","雲林縣","新竹縣","新竹市","苗栗縣","嘉義縣","嘉義市","台南市","高雄市","屏東縣","澎湖縣"], level: "中度颱風", maxWind: 35, rainfall: 400, distance: 50 },

  // ── 2024 ──────────────────────────────────────────────────────────────────
  // 康芮 (Kong-rey)：10/31 全台22縣市放假，1996賀伯後最強晚季颱風，台東成功鎮登陸
  { typhoon: "康芮", year: 2024, date: "2024-10-31", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 55, rainfall: 500, distance: 0 },
  // 山陀兒 (Krathon)：10/3～4 南台灣，緩慢移動累積大量雨水
  { typhoon: "山陀兒", year: 2024, date: "2024-10-03", counties: ["高雄市","屏東縣","台南市","嘉義市","嘉義縣","台東縣","澎湖縣"], level: "強烈颱風", maxWind: 52, rainfall: 400, distance: 120 },
  { typhoon: "山陀兒", year: 2024, date: "2024-10-04", counties: ["高雄市","屏東縣","台南市","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","台東縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 52, rainfall: 500, distance: 60 },
  // 凱米 (Gaemi)：7/24～25 全台大放假
  { typhoon: "凱米", year: 2024, date: "2024-07-24", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","南投縣","彰化縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 55, rainfall: 500, distance: 80 },
  { typhoon: "凱米", year: 2024, date: "2024-07-25", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","南投縣","彰化縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 55, rainfall: 600, distance: 50 },

  // ── 2023 ──────────────────────────────────────────────────────────────────
  // 小犬 (Koinu)：10/5 從台東登陸穿越台灣，南部+中部+東部大放假
  { typhoon: "小犬", year: 2023, date: "2023-10-05", counties: ["宜蘭縣","花蓮縣","台東縣","新竹市","新竹縣","苗栗縣","台中市","彰化縣","雲林縣","南投縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","澎湖縣","連江縣","金門縣"], level: "強烈颱風", maxWind: 50, rainfall: 400, distance: 40 },
  // 海葵 (Haikui)：9/4～5 花東南下
  { typhoon: "海葵", year: 2023, date: "2023-09-04", counties: ["花蓮縣","台東縣","宜蘭縣","嘉義縣","台南市","高雄市","屏東縣"], level: "中度颱風", maxWind: 40, rainfall: 300, distance: 100 },
  { typhoon: "海葵", year: 2023, date: "2023-09-05", counties: ["花蓮縣","台東縣","台南市","高雄市","屏東縣","澎湖縣"], level: "中度颱風", maxWind: 40, rainfall: 350, distance: 70 },
  // 卡努 (Khanun)：8/3 4縣市北部放假（外圍環流），南部颱風主體未直接侵台
  { typhoon: "卡努", year: 2023, date: "2023-08-03", counties: ["基隆市","台北市","新北市","宜蘭縣"], level: "中度颱風", maxWind: 35, rainfall: 150, distance: 280 },
  // 杜蘇芮 (Doksuri)：7/28 北台灣、花東
  { typhoon: "杜蘇芮", year: 2023, date: "2023-07-28", counties: ["宜蘭縣","花蓮縣","台東縣","基隆市","台北市","新北市","桃園市"], level: "強烈颱風", maxWind: 58, rainfall: 400, distance: 150 },

  // 2022
  { typhoon: "尼莎", year: 2022, date: "2022-10-16", counties: ["基隆市","台北市","新北市","桃園市","宜蘭縣","花蓮縣"], level: "輕度颱風", maxWind: 28, rainfall: 150, distance: 200 },
  { typhoon: "軒嵐諾", year: 2022, date: "2022-09-02", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 60, rainfall: 300, distance: 250 },
  { typhoon: "軒嵐諾", year: 2022, date: "2022-09-03", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 60, rainfall: 350, distance: 180 },

  // 2021
  { typhoon: "璨樹", year: 2021, date: "2021-09-11", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 50, rainfall: 400, distance: 150 },
  { typhoon: "璨樹", year: 2021, date: "2021-09-12", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 50, rainfall: 500, distance: 80 },

  // 2020
  { typhoon: "哈格比", year: 2020, date: "2020-08-03", counties: ["新北市","基隆市","宜蘭縣","花蓮縣"], level: "輕度颱風", maxWind: 25, rainfall: 100, distance: 300 },
  { typhoon: "哈格比", year: 2020, date: "2020-08-04", counties: ["基隆市","台北市","新北市","桃園市","宜蘭縣","花蓮縣"], level: "輕度颱風", maxWind: 25, rainfall: 150, distance: 200 },

  // 2019
  { typhoon: "米塔", year: 2019, date: "2019-09-29", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","宜蘭縣","花蓮縣"], level: "中度颱風", maxWind: 38, rainfall: 250, distance: 120 },
  { typhoon: "米塔", year: 2019, date: "2019-09-30", counties: ["基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","宜蘭縣","花蓮縣","台東縣"], level: "中度颱風", maxWind: 38, rainfall: 300, distance: 80 },

  // ── 2018 ──────────────────────────────────────────────────────────────────
  // 潭美 (Trami)：9/28～29 東北部
  { typhoon: "潭美", year: 2018, date: "2018-09-28", counties: ["宜蘭縣","花蓮縣","台東縣","基隆市","新北市"], level: "中度颱風", maxWind: 35, rainfall: 200, distance: 150 },
  { typhoon: "潭美", year: 2018, date: "2018-09-29", counties: ["宜蘭縣","花蓮縣","台東縣","基隆市","台北市","新北市","桃園市"], level: "中度颱風", maxWind: 35, rainfall: 250, distance: 100 },
  // 山竹 (Mangkhut)：9/15 外圍環流影響東北部
  { typhoon: "山竹", year: 2018, date: "2018-09-15", counties: ["台東縣","花蓮縣","宜蘭縣","基隆市","台北市","新北市"], level: "強烈颱風", maxWind: 65, rainfall: 300, distance: 250 },
  // 瑪莉亞 (Maria)：7/10～11 路徑從台灣東側北上，影響北台灣（TNL確認台北/基隆7/11未放假）
  { typhoon: "瑪莉亞", year: 2018, date: "2018-07-10", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","宜蘭縣"], level: "強烈颱風", maxWind: 50, rainfall: 200, distance: 200 },
  { typhoon: "瑪莉亞", year: 2018, date: "2018-07-11", counties: ["桃園市","新竹市","新竹縣","苗栗縣","台中市","宜蘭縣","花蓮縣"], level: "強烈颱風", maxWind: 50, rainfall: 250, distance: 130 },

  // 2017
  { typhoon: "尼莎", year: 2017, date: "2017-07-29", counties: ["宜蘭縣","花蓮縣","台東縣","基隆市","台北市","新北市","桃園市","新竹市","新竹縣"], level: "強烈颱風", maxWind: 48, rainfall: 400, distance: 100 },
  { typhoon: "尼莎", year: 2017, date: "2017-07-30", counties: ["台南市","高雄市","屏東縣","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","花蓮縣","台東縣","宜蘭縣","澎湖縣"], level: "強烈颱風", maxWind: 48, rainfall: 500, distance: 50 },
  { typhoon: "海棠", year: 2017, date: "2017-07-30", counties: ["台南市","高雄市","屏東縣","嘉義市","嘉義縣"], level: "輕度颱風", maxWind: 23, rainfall: 100, distance: 200 },

  // 2016
  { typhoon: "馬勒卡", year: 2016, date: "2016-09-13", counties: ["台東縣","花蓮縣","屏東縣","高雄市","台南市","宜蘭縣"], level: "強烈颱風", maxWind: 55, rainfall: 350, distance: 200 },
  { typhoon: "馬勒卡", year: 2016, date: "2016-09-14", counties: ["台東縣","花蓮縣","屏東縣","高雄市","台南市","嘉義市","嘉義縣","雲林縣","宜蘭縣","基隆市","新北市"], level: "強烈颱風", maxWind: 55, rainfall: 450, distance: 120 },
  { typhoon: "莫蘭蒂", year: 2016, date: "2016-09-14", counties: ["台東縣","花蓮縣","屏東縣","高雄市","台南市","嘉義市","嘉義縣","宜蘭縣","澎湖縣"], level: "超強颱風", maxWind: 72, rainfall: 400, distance: 150 },
  { typhoon: "莫蘭蒂", year: 2016, date: "2016-09-15", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣","金門縣"], level: "超強颱風", maxWind: 72, rainfall: 500, distance: 80 },
  { typhoon: "梅姬", year: 2016, date: "2016-09-26", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣"], level: "強烈颱風", maxWind: 58, rainfall: 500, distance: 50 },
  { typhoon: "梅姬", year: 2016, date: "2016-09-27", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣"], level: "強烈颱風", maxWind: 58, rainfall: 600, distance: 30 },

  // 2015
  { typhoon: "蘇迪勒", year: 2015, date: "2015-08-07", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","雲林縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 55, rainfall: 600, distance: 60 },
  { typhoon: "蘇迪勒", year: 2015, date: "2015-08-08", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣"], level: "強烈颱風", maxWind: 55, rainfall: 700, distance: 30 },
  { typhoon: "杜鵑", year: 2015, date: "2015-09-28", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣"], level: "強烈颱風", maxWind: 52, rainfall: 400, distance: 80 },
  { typhoon: "杜鵑", year: 2015, date: "2015-09-29", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣"], level: "強烈颱風", maxWind: 52, rainfall: 500, distance: 40 },

  // 2014
  { typhoon: "麥德姆", year: 2014, date: "2014-07-23", counties: ["台北市","新北市","基隆市","桃園市","宜蘭縣","花蓮縣"], level: "中度颱風", maxWind: 38, rainfall: 250, distance: 150 },
  { typhoon: "鳳凰", year: 2014, date: "2014-09-21", counties: ["花蓮縣","台東縣","宜蘭縣","屏東縣"], level: "輕度颱風", maxWind: 28, rainfall: 150, distance: 200 },
  { typhoon: "鳳凰", year: 2014, date: "2014-09-22", counties: ["花蓮縣","台東縣","宜蘭縣","屏東縣","高雄市","台南市"], level: "輕度颱風", maxWind: 28, rainfall: 200, distance: 150 },

  // 2013
  { typhoon: "蘇力", year: 2013, date: "2013-07-12", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","南投縣","彰化縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 52, rainfall: 500, distance: 70 },
  { typhoon: "蘇力", year: 2013, date: "2013-07-13", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","南投縣","彰化縣","雲林縣","嘉義市","嘉義縣","宜蘭縣","花蓮縣","台東縣"], level: "強烈颱風", maxWind: 52, rainfall: 600, distance: 40 },
  { typhoon: "潭美", year: 2013, date: "2013-08-21", counties: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣","苗栗縣","台中市","南投縣","彰化縣","雲林縣","嘉義市","嘉義縣","台南市","高雄市","屏東縣","宜蘭縣","花蓮縣","台東縣","澎湖縣"], level: "強烈颱風", maxWind: 50, rainfall: 550, distance: 50 },

  // 2012
  { typhoon: "天秤", year: 2012, date: "2012-08-22", counties: ["屏東縣","高雄市","台南市","台東縣","花蓮縣","澎湖縣"], level: "強烈颱風", maxWind: 55, rainfall: 400, distance: 100 },
  { typhoon: "天秤", year: 2012, date: "2012-08-23", counties: ["屏東縣","高雄市","台南市","嘉義市","嘉義縣","雲林縣","台東縣","花蓮縣","宜蘭縣","澎湖縣","金門縣"], level: "強烈颱風", maxWind: 55, rainfall: 500, distance: 60 },
  { typhoon: "泰利", year: 2012, date: "2012-06-19", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市"], level: "中度颱風", maxWind: 38, rainfall: 300, distance: 100 },
  { typhoon: "蘇拉", year: 2012, date: "2012-08-01", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣"], level: "強烈颱風", maxWind: 52, rainfall: 450, distance: 80 },
  { typhoon: "蘇拉", year: 2012, date: "2012-08-02", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","新北市","台北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣"], level: "強烈颱風", maxWind: 52, rainfall: 550, distance: 40 },

  // 2011
  { typhoon: "南瑪都", year: 2011, date: "2011-08-27", counties: ["台南市","高雄市","屏東縣","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","台東縣","花蓮縣","宜蘭縣","澎湖縣"], level: "強烈颱風", maxWind: 50, rainfall: 500, distance: 80 },
  { typhoon: "南瑪都", year: 2011, date: "2011-08-28", counties: ["台南市","高雄市","屏東縣","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","台東縣","花蓮縣","宜蘭縣","基隆市","台北市","新北市","桃園市","澎湖縣"], level: "強烈颱風", maxWind: 50, rainfall: 600, distance: 50 },

  // 2010
  { typhoon: "凡那比", year: 2010, date: "2010-09-19", counties: ["高雄市","台南市","屏東縣","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","台東縣","花蓮縣","澎湖縣"], level: "強烈颱風", maxWind: 55, rainfall: 600, distance: 100 },
  { typhoon: "凡那比", year: 2010, date: "2010-09-20", counties: ["高雄市","台南市","屏東縣","嘉義市","嘉義縣","雲林縣","彰化縣","台中市","南投縣","台東縣","花蓮縣","宜蘭縣","基隆市","台北市","新北市","桃園市","澎湖縣"], level: "強烈颱風", maxWind: 55, rainfall: 700, distance: 60 },
  { typhoon: "梅姬", year: 2010, date: "2010-10-22", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市"], level: "超強颱風", maxWind: 65, rainfall: 800, distance: 50 },
  { typhoon: "梅姬", year: 2010, date: "2010-10-23", counties: ["花蓮縣","台東縣","宜蘭縣","基隆市","台北市","新北市","桃園市","新竹市","新竹縣","苗栗縣","台中市","彰化縣","南投縣","雲林縣"], level: "超強颱風", maxWind: 65, rainfall: 1000, distance: 20 },
];

// 台灣縣市列表（依地理位置分區）
const TAIWAN_COUNTIES = {
  north: ["台北市", "新北市", "基隆市", "桃園市", "新竹市", "新竹縣"],
  central: ["苗栗縣", "台中市", "彰化縣", "南投縣", "雲林縣"],
  south: ["嘉義市", "嘉義縣", "台南市", "高雄市", "屏東縣"],
  east: ["宜蘭縣", "花蓮縣", "台東縣"],
  islands: ["澎湖縣", "金門縣", "連江縣"]
};

const ALL_COUNTIES = [
  "基隆市", "台北市", "新北市", "桃園市", "新竹市", "新竹縣",
  "苗栗縣", "台中市", "彰化縣", "南投縣", "雲林縣",
  "嘉義市", "嘉義縣", "台南市", "高雄市", "屏東縣",
  "宜蘭縣", "花蓮縣", "台東縣",
  "澎湖縣", "金門縣"
];

// 各縣市地理中心點（用於計算距離）
const COUNTY_COORDS = {
  "基隆市": { lat: 25.13, lon: 121.75 },
  "台北市": { lat: 25.04, lon: 121.56 },
  "新北市": { lat: 25.01, lon: 121.46 },
  "桃園市": { lat: 24.99, lon: 121.30 },
  "新竹市": { lat: 24.80, lon: 120.97 },
  "新竹縣": { lat: 24.84, lon: 121.01 },
  "苗栗縣": { lat: 24.57, lon: 120.82 },
  "台中市": { lat: 24.15, lon: 120.67 },
  "彰化縣": { lat: 24.07, lon: 120.54 },
  "南投縣": { lat: 23.96, lon: 120.97 },
  "雲林縣": { lat: 23.71, lon: 120.43 },
  "嘉義市": { lat: 23.48, lon: 120.45 },
  "嘉義縣": { lat: 23.45, lon: 120.43 },
  "台南市": { lat: 23.00, lon: 120.21 },
  "高雄市": { lat: 22.63, lon: 120.31 },
  "屏東縣": { lat: 22.55, lon: 120.55 },
  "宜蘭縣": { lat: 24.70, lon: 121.74 },
  "花蓮縣": { lat: 23.99, lon: 121.61 },
  "台東縣": { lat: 22.75, lon: 121.14 },
  "澎湖縣": { lat: 23.57, lon: 119.58 },
  "金門縣": { lat: 24.43, lon: 118.32 }
};

// 預測模型：各縣市放假的機率計算
// 基於歷史資料的統計分析
function calculateHolidayProbability(county, typhoonLevel, windSpeed, rainfall, distance, direction) {
  let baseProbability = 0;

  // 1. 距離因子（最重要）
  if (distance < 50) baseProbability += 0.45;
  else if (distance < 100) baseProbability += 0.35;
  else if (distance < 150) baseProbability += 0.25;
  else if (distance < 200) baseProbability += 0.15;
  else if (distance < 300) baseProbability += 0.08;
  else baseProbability += 0.02;

  // 2. 颱風強度因子
  const levelBonus = {
    "超強颱風": 0.25,
    "強烈颱風": 0.20,
    "中度颱風": 0.12,
    "輕度颱風": 0.05
  };
  baseProbability += levelBonus[typhoonLevel] || 0.05;

  // 3. 風速因子
  if (windSpeed >= 60) baseProbability += 0.15;
  else if (windSpeed >= 50) baseProbability += 0.12;
  else if (windSpeed >= 40) baseProbability += 0.08;
  else if (windSpeed >= 30) baseProbability += 0.05;
  else baseProbability += 0.02;

  // 4. 雨量因子
  if (rainfall >= 600) baseProbability += 0.12;
  else if (rainfall >= 400) baseProbability += 0.08;
  else if (rainfall >= 200) baseProbability += 0.04;
  else baseProbability += 0.01;

  // 5. 縣市地理位置修正
  const countyRegion = getCountyRegion(county);
  const directionBonus = getDirectionBonus(countyRegion, direction);
  baseProbability += directionBonus;

  // 確保機率在0-1之間
  return Math.min(Math.max(baseProbability, 0.01), 0.99);
}

function getCountyRegion(county) {
  if (["台北市","新北市","基隆市","桃園市","新竹市","新竹縣"].includes(county)) return "north";
  if (["苗栗縣","台中市","彰化縣","南投縣","雲林縣"].includes(county)) return "central";
  if (["嘉義市","嘉義縣","台南市","高雄市","屏東縣"].includes(county)) return "south";
  if (["宜蘭縣","花蓮縣","台東縣"].includes(county)) return "east";
  return "islands";
}

function getDirectionBonus(region, direction) {
  const bonusTable = {
    "north":   { "北": 0.12, "東北": 0.15, "東": 0.08, "東南": 0.05, "南": 0.02, "西南": 0.01, "西": 0.03, "西北": 0.08 },
    "central": { "北": 0.05, "東北": 0.05, "東": 0.08, "東南": 0.10, "南": 0.05, "西南": 0.05, "西": 0.08, "西北": 0.05 },
    "south":   { "北": 0.02, "東北": 0.02, "東": 0.05, "東南": 0.08, "南": 0.12, "西南": 0.10, "西": 0.05, "西北": 0.03 },
    "east":    { "北": 0.08, "東北": 0.10, "東": 0.15, "東南": 0.12, "南": 0.08, "西南": 0.05, "西": 0.03, "西北": 0.05 },
    "islands": { "北": 0.03, "東北": 0.05, "東": 0.08, "東南": 0.10, "南": 0.08, "西南": 0.08, "西": 0.05, "西北": 0.03 }
  };
  return (bonusTable[region] && bonusTable[region][direction]) || 0.05;
}

// ── 地理計算 ─────────────────────────────────────────────────────────────────

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// 從颱風座標出發推算「移向台灣的方向」（8方位字串）
function bearingToDirection(lat1, lon1, lat2, lon2) {
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const y = Math.sin(dLon) * Math.cos(lat2 * Math.PI / 180);
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180)
          - Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos(dLon);
  const deg = ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
  const dirs = ["北","東北","東","東南","南","西南","西","西北"];
  return dirs[Math.round(deg / 45) % 8];
}

// 根據颱風座標為每個縣市獨立計算放假機率（使用各縣市實際距離）
function predictAllCountiesFromCoords(typhoonLat, typhoonLon, level, maxWind, rainfall) {
  return ALL_COUNTIES.map(county => {
    const { lat, lon } = COUNTY_COORDS[county];
    const distance = haversineKm(typhoonLat, typhoonLon, lat, lon);
    const direction = bearingToDirection(typhoonLat, typhoonLon, lat, lon);
    const prob = calculateHolidayProbability(county, level, maxWind, rainfall, distance, direction);
    return { county, prob, distance: Math.round(distance) };
  });
}

// ── localStorage 工具 ────────────────────────────────────────────────────────

const LS_KEY = 'typhoon_custom_records';

function getCustomRecords() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}

function saveCustomRecord(record) {
  const records = getCustomRecords();
  record.id = Date.now();
  records.unshift(record);
  localStorage.setItem(LS_KEY, JSON.stringify(records));
  return record;
}

function deleteCustomRecord(id) {
  const records = getCustomRecords().filter(r => r.id !== id);
  localStorage.setItem(LS_KEY, JSON.stringify(records));
}

// 合併靜態資料 + localStorage 資料，依日期排序
function getAllTyphoonData() {
  return [...TYPHOON_DATA, ...getCustomRecords()].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

/* 初始範例資料（與 jsp-mysql/sql/music_shop.sql 相同的商品、消息、優惠券、留言、組員資料）
 * 第一次打開網站時使用，之後的變更會存在瀏覽器 localStorage */
const SEED_DATA = {
  "products": [
    {
      "id": 1,
      "sku": "A0001",
      "category": "acoustic",
      "name": "Yamaha FG800 民謠吉他",
      "brand": "Yamaha",
      "price": 7800,
      "stock": 11,
      "color": "#c8955c",
      "image": "",
      "description": "面單雲杉木搭配 Nato 背側板，音色明亮飽滿，是初學者到進階玩家最受歡迎的入門民謠吉他。附贈琴袋、Pick 與移調夾。",
      "hot": true,
      "createdAt": "2026-12-04",
      "specs": {
        "面板": "單板雲杉",
        "背側板": "Nato",
        "指板": "核桃木",
        "弦長": "634 mm",
        "琴格數": "20 格"
      },
      "reviews": [
        {
          "user": "小明",
          "rating": 5,
          "text": "音色很好聽，CP 值超高！",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "阿華",
          "rating": 4,
          "text": "出貨很快，琴頸很好按。",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "測試會員",
          "rating": 5,
          "text": "實際拿到手感很好，調完音音色很溫暖，新手練和弦不卡手。",
          "date": "2026-12-20",
          "userId": 2,
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0001-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0001-demo-2"
        }
      ]
    },
    {
      "id": 2,
      "sku": "A0002",
      "category": "electric",
      "name": "Fender Player Stratocaster 電吉他",
      "brand": "Fender",
      "price": 28900,
      "stock": 5,
      "color": "#b83b2e",
      "image": "",
      "description": "經典 Stratocaster 外型，三顆單線圈拾音器帶來清脆透亮的 Fender 招牌音色，適合藍調、搖滾與流行。",
      "hot": true,
      "createdAt": "2026-11-07",
      "specs": {
        "琴身": "赤楊木",
        "琴頸": "楓木",
        "拾音器": "SSS 單線圈",
        "琴橋": "雙支點顫音橋",
        "產地": "墨西哥"
      },
      "reviews": [
        {
          "user": "Rocker",
          "rating": 5,
          "text": "手感一流，音色經典！",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "可搭配音箱及效果器探索不同音色。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0002-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0002-demo-2"
        }
      ]
    },
    {
      "id": 3,
      "sku": "A0003",
      "category": "acoustic",
      "name": "Taylor GS Mini 旅行吉他",
      "brand": "Taylor",
      "price": 19800,
      "stock": 7,
      "color": "#d9b07c",
      "image": "",
      "description": "縮小尺寸但保有飽滿音量，攜帶方便，適合旅行、小空間彈奏與小朋友學琴。",
      "hot": false,
      "createdAt": "2026-12-10",
      "specs": {
        "面板": "單板雲杉",
        "背側板": "層板胡桃木",
        "弦長": "597 mm",
        "附件": "原廠硬袋"
      },
      "reviews": [
        {
          "user": "旅人吉他手",
          "rating": 5,
          "text": "帶出門露營剛剛好，音量比想像中大很多！",
          "date": "2026-12-08",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色溫暖，適合日常練習和自彈自唱。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0003-demo-1"
        }
      ]
    },
    {
      "id": 4,
      "sku": "A0004",
      "category": "electric",
      "name": "Gibson Les Paul Standard 50s",
      "brand": "Gibson",
      "price": 98000,
      "stock": 2,
      "color": "#7a3b1e",
      "image": "",
      "description": "厚實溫暖的雙線圈音色、經典的桃花心木琴身，搖滾樂手夢寐以求的傳奇電吉他。",
      "hot": false,
      "createdAt": "2026-11-13",
      "specs": {
        "琴身": "桃花心木 + 楓木面板",
        "拾音器": "Burstbucker 61",
        "琴頸": "50s Vintage",
        "產地": "美國"
      },
      "reviews": [
        {
          "user": "搖滾老手",
          "rating": 5,
          "text": "雙線圈厚實度沒話說，接破音超有味道。",
          "date": "2026-12-09",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0004-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0004-demo-2"
        }
      ]
    },
    {
      "id": 5,
      "sku": "A0005",
      "category": "keyboard",
      "name": "Yamaha P-145 88 鍵數位鋼琴",
      "brand": "Yamaha",
      "price": 18900,
      "stock": 8,
      "color": "#2f2f2f",
      "image": "",
      "description": "88 鍵 GHC 重鎚鍵盤，觸感接近真實鋼琴，輕巧好收納，是學琴與居家練習的最佳選擇。",
      "hot": true,
      "createdAt": "2026-12-16",
      "specs": {
        "鍵數": "88 鍵",
        "鍵盤": "GHC 重鎚",
        "復音數": "64",
        "重量": "11.1 kg"
      },
      "reviews": [
        {
          "user": "鋼琴媽媽",
          "rating": 5,
          "text": "小孩練琴很好用，觸鍵很真實。",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合日常使用以及基礎演奏練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0005-demo-1"
        }
      ]
    },
    {
      "id": 6,
      "sku": "A0006",
      "category": "keyboard",
      "name": "Roland FP-30X 數位鋼琴",
      "brand": "Roland",
      "price": 26500,
      "stock": 6,
      "color": "#1f1f1f",
      "image": "",
      "description": "SuperNATURAL 鋼琴音源，內建藍牙可連接 App 練習，音色細膩、表現力豐富。",
      "hot": false,
      "createdAt": "2026-11-19",
      "specs": {
        "鍵數": "88 鍵",
        "鍵盤": "PHA-4 Standard",
        "藍牙": "支援",
        "喇叭": "11W x 2"
      },
      "reviews": [
        {
          "user": "Kevin",
          "rating": 5,
          "text": "鍵感扎實，藍牙連平板看譜超方便。",
          "date": "2026-12-12",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "功能配置清楚，適合居家練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0006-demo-1"
        }
      ]
    },
    {
      "id": 7,
      "sku": "A0007",
      "category": "keyboard",
      "name": "Casio CT-S300 61 鍵電子琴",
      "brand": "Casio",
      "price": 5200,
      "stock": 15,
      "color": "#3a3a3a",
      "image": "",
      "description": "61 鍵力度感應鍵盤，內建 400 種音色與教學功能，輕巧可用電池供電。",
      "hot": false,
      "createdAt": "2026-12-22",
      "specs": {
        "鍵數": "61 鍵",
        "音色": "400 種",
        "節奏": "77 種",
        "供電": "AC / 電池"
      },
      "reviews": [
        {
          "user": "新手小宇",
          "rating": 4,
          "text": "重量很輕好收納，內建音色拿來練習很夠用。",
          "date": "2026-12-13",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "功能配置清楚，適合居家練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0007-demo-1"
        }
      ]
    },
    {
      "id": 8,
      "sku": "A0008",
      "category": "drum",
      "name": "Pearl Roadshow 五鼓爵士鼓組",
      "brand": "Pearl",
      "price": 22800,
      "stock": 4,
      "color": "#23395b",
      "image": "",
      "description": "入門首選的完整鼓組，含大鼓、小鼓、筒鼓、落地鼓、銅鈸與鼓椅，開箱即可開始打鼓。",
      "hot": true,
      "createdAt": "2026-11-25",
      "specs": {
        "鼓組": "22\" 大鼓 / 14\" 小鼓 / 10\" 12\" 筒鼓 / 16\" 落地鼓",
        "銅鈸": "16\" Crash / 14\" Hi-hat",
        "附件": "鼓椅、鼓棒"
      },
      "reviews": [
        {
          "user": "鼓手阿傑",
          "rating": 4,
          "text": "入門很夠用，鼓皮換過後更好聽。",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "適合練習節奏，搭配空間需求選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0008-demo-1"
        }
      ]
    },
    {
      "id": 9,
      "sku": "A0009",
      "category": "drum",
      "name": "Roland TD-07KV 電子鼓",
      "brand": "Roland",
      "price": 39800,
      "stock": 3,
      "color": "#444444",
      "image": "",
      "description": "網狀鼓皮安靜不擾鄰，內建 25 組鼓組音色與練習功能，可連接耳機與 App。",
      "hot": false,
      "createdAt": "2026-12-28",
      "specs": {
        "鼓皮": "網狀鼓皮",
        "鼓組": "25 組",
        "藍牙": "支援",
        "尺寸": "1100 x 900 mm"
      },
      "reviews": [
        {
          "user": "小陳",
          "rating": 4,
          "text": "網狀鼓皮半夜戴耳機練也不會被鄰居敲門。",
          "date": "2026-12-14",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合練習節奏，搭配空間需求選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0009-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "鼓組配置實用，適合進行基本節奏練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0009-demo-2"
        }
      ]
    },
    {
      "id": 10,
      "sku": "A0010",
      "category": "drum",
      "name": "Meinl 木箱鼓 Cajon",
      "brand": "Meinl",
      "price": 4500,
      "stock": 10,
      "color": "#a0703f",
      "image": "",
      "description": "可坐著打的打擊樂器，內建響線帶來小鼓般的清脆聲響，適合不插電演出。",
      "hot": false,
      "createdAt": "2026-11-03",
      "specs": {
        "材質": "樺木",
        "響線": "內建可調",
        "尺寸": "30 x 30 x 48 cm"
      },
      "reviews": [
        {
          "user": "街頭樂手",
          "rating": 4,
          "text": "低音紮實、響線聲音脆，不插電表演很好用。",
          "date": "2026-12-14",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "建議先確認擺放空間與配件需求。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0010-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合練習節奏，搭配空間需求選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0010-demo-2"
        }
      ]
    },
    {
      "id": 11,
      "sku": "A0011",
      "category": "strings",
      "name": "Stentor 1500 Student II 小提琴",
      "brand": "Stentor",
      "price": 8800,
      "stock": 9,
      "color": "#8b4a24",
      "image": "",
      "description": "英國品牌學生琴，實木手工雕刻，附琴弓、松香與琴盒，音色溫暖穩定。",
      "hot": false,
      "createdAt": "2026-12-06",
      "specs": {
        "尺寸": "4/4",
        "面板": "實木雲杉",
        "背側板": "實木楓木",
        "附件": "琴弓、松香、琴盒"
      },
      "reviews": [
        {
          "user": "Violin 小美",
          "rating": 5,
          "text": "老師說這把入門很推薦！",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "外觀與音色特色適合初學和日常練習。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0011-demo-1"
        }
      ]
    },
    {
      "id": 12,
      "sku": "A0012",
      "category": "strings",
      "name": "Kala KA-15S 烏克麗麗",
      "brand": "Kala",
      "price": 2280,
      "stock": 20,
      "color": "#c9a26b",
      "image": "",
      "description": "高音烏克麗麗，桃花心木琴身音色溫潤，輕巧好上手，自彈自唱首選。",
      "hot": true,
      "createdAt": "2026-11-09",
      "specs": {
        "尺寸": "21 吋 Soprano",
        "材質": "桃花心木",
        "琴弦": "Aquila"
      },
      "reviews": [
        {
          "user": "Mina",
          "rating": 5,
          "text": "烏克麗麗很輕巧，週末下午自彈自唱剛剛好。",
          "date": "2026-12-15",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "建議依尺寸及演奏習慣選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0012-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "外觀與音色特色適合初學和日常練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0012-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "適合持續練習與基礎演奏。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0012-demo-3"
        }
      ]
    },
    {
      "id": 13,
      "sku": "A0013",
      "category": "strings",
      "name": "Yamaha VC5S 大提琴",
      "brand": "Yamaha",
      "price": 36000,
      "stock": 2,
      "color": "#7d3f1c",
      "image": "",
      "description": "實木手工大提琴，音色深沉飽滿，適合學生與業餘演奏者。",
      "hot": false,
      "createdAt": "2026-12-12",
      "specs": {
        "尺寸": "4/4",
        "面板": "實木雲杉",
        "附件": "琴弓、琴袋"
      },
      "reviews": [
        {
          "user": "大提琴學員",
          "rating": 5,
          "text": "木料和作工很穩定，拉起來共鳴很飽滿。",
          "date": "2026-12-15",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "建議依尺寸及演奏習慣選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0013-demo-1"
        }
      ]
    },
    {
      "id": 14,
      "sku": "A0014",
      "category": "accessory",
      "name": "D'Addario EJ16 民謠吉他弦",
      "brand": "D'Addario",
      "price": 380,
      "stock": 80,
      "color": "#b8925a",
      "image": "",
      "description": "磷青銅民謠吉他弦，音色溫暖明亮，世界銷量第一的吉他弦。",
      "hot": false,
      "createdAt": "2026-11-15",
      "specs": {
        "規格": ".012-.053 Light",
        "材質": "磷青銅"
      },
      "reviews": [
        {
          "user": "阿華",
          "rating": 5,
          "text": "換弦首選",
          "date": "2026-11-20",
          "demo": true
        },
        {
          "user": "測試會員",
          "rating": 4,
          "text": "換上新弦之後亮度差很多，備用一定要囤一組。",
          "date": "2026-12-21",
          "userId": 2,
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "適合搭配日常演奏與練習需求。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0014-demo-1"
        }
      ]
    },
    {
      "id": 15,
      "sku": "A0015",
      "category": "accessory",
      "name": "BOSS TU-3 調音器",
      "brand": "BOSS",
      "price": 3600,
      "stock": 14,
      "color": "#2f6b3b",
      "image": "",
      "description": "舞台必備的踏板式調音器，高亮度 LED 顯示，準確快速。",
      "hot": false,
      "createdAt": "2026-12-18",
      "specs": {
        "精準度": "±1 cent",
        "供電": "9V 電池 / 變壓器"
      },
      "reviews": [
        {
          "user": "阿Ken",
          "rating": 5,
          "text": "燈號夠亮，暗舞台踩著調音也很快很準。",
          "date": "2026-12-16",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "選購時建議確認樂器及規格是否相容。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0015-demo-1"
        }
      ]
    },
    {
      "id": 16,
      "sku": "A0016",
      "category": "studio",
      "name": "Audio-Technica ATH-M50x 監聽耳機",
      "brand": "Audio-Technica",
      "price": 5490,
      "stock": 11,
      "color": "#222222",
      "image": "",
      "description": "錄音室標準監聽耳機，聲音清晰平衡，練琴、錄音、編曲都適用。",
      "hot": true,
      "createdAt": "2026-11-21",
      "specs": {
        "類型": "封閉式耳罩",
        "驅動單元": "45 mm",
        "線材": "可拆式 3 條"
      },
      "reviews": [
        {
          "user": "錄音小白",
          "rating": 5,
          "text": "聲音解析度很夠，戴久了也不會覺得夾頭。",
          "date": "2026-12-16",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "適合錄音與音樂製作的設備配置。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0016-demo-1"
        }
      ]
    },
    {
      "id": 17,
      "sku": "A0017",
      "category": "accessory",
      "name": "Ernie Ball 吉他背帶",
      "brand": "Ernie Ball",
      "price": 650,
      "stock": 30,
      "color": "#5a3a22",
      "image": "",
      "description": "聚丙烯編織背帶，耐用舒適，長度可調整。",
      "hot": false,
      "createdAt": "2026-12-24",
      "specs": {
        "長度": "106-183 cm",
        "寬度": "5 cm"
      },
      "reviews": [
        {
          "user": "小萱",
          "rating": 4,
          "text": "背帶寬度夠，背久肩膀不會痛，長度也很好調。",
          "date": "2026-12-17",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "適合搭配日常演奏與練習需求。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0017-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0017-demo-2"
        }
      ]
    },
    {
      "id": 18,
      "sku": "A0018",
      "category": "course",
      "name": "民謠吉他入門 8 堂課",
      "brand": "音樂教室",
      "price": 4800,
      "stock": 30,
      "color": "#8c6239",
      "image": "",
      "description": "從認識吉他、基本和弦到自彈自唱，8 週帶你完成第一首歌。小班教學，每班 6 人。",
      "hot": true,
      "createdAt": "2026-11-27",
      "specs": {
        "堂數": "8 堂（每堂 90 分鐘）",
        "地點": "台北門市教室",
        "程度": "零基礎"
      },
      "reviews": [
        {
          "user": "阿廷",
          "rating": 5,
          "text": "老師教得很仔細，第八堂終於能完整彈完一首歌。",
          "date": "2026-12-17",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "內容方向適合循序漸進學習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0018-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合建立基本技巧與練習習慣。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0018-demo-2"
        }
      ]
    },
    {
      "id": 19,
      "sku": "A0019",
      "category": "course",
      "name": "流行鋼琴伴奏班",
      "brand": "音樂教室",
      "price": 6400,
      "stock": 20,
      "color": "#5b4636",
      "image": "",
      "description": "學會流行歌曲的和弦伴奏技巧，看譜就能彈出好聽的伴奏。",
      "hot": false,
      "createdAt": "2026-12-02",
      "specs": {
        "堂數": "8 堂（每堂 90 分鐘）",
        "地點": "台北門市教室",
        "程度": "具基本識譜能力"
      },
      "reviews": [
        {
          "user": "Claire",
          "rating": 4,
          "text": "伴奏節奏講得很清楚，回家練習很有方向。",
          "date": "2026-12-18",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可以依個人程度與時間選擇課程。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0019-demo-1"
        }
      ]
    },
    {
      "id": 20,
      "sku": "A0020",
      "category": "course",
      "name": "爵士鼓體驗課",
      "brand": "音樂教室",
      "price": 800,
      "stock": 40,
      "color": "#2e3d55",
      "image": "",
      "description": "一堂課體驗打鼓的樂趣，老師一對一帶你打出第一個節奏。",
      "hot": false,
      "createdAt": "2026-11-05",
      "specs": {
        "堂數": "1 堂（60 分鐘）",
        "地點": "台北門市教室",
        "程度": "零基礎"
      },
      "reviews": [
        {
          "user": "子軒",
          "rating": 5,
          "text": "一對一體驗很放鬆，一堂課就學會基礎節奏！",
          "date": "2026-12-19",
          "demo": true
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可以依個人程度與時間選擇課程。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0020-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合建立基本技巧與練習習慣。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "A0020-demo-2"
        }
      ]
    },
    {
      "id": 1001,
      "sku": "G1001",
      "category": "acoustic",
      "name": "Yamaha F310 入門民謠吉他",
      "brand": "Yamaha",
      "price": 4800,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "適合初學者練習和弦與刷奏的全尺寸鋼弦吉他。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "F310",
        "類型": "民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1001-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1001-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1001-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1002,
      "sku": "G1002",
      "category": "acoustic",
      "name": "Yamaha C40 古典吉他",
      "brand": "Yamaha",
      "price": 5200,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "尼龍弦古典吉他，適合入門指法及古典樂曲練習。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "C40",
        "類型": "古典吉他",
        "琴弦": "尼龍弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1002-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色溫暖，適合日常練習和自彈自唱。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1002-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色溫暖，適合日常練習和自彈自唱。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1002-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1003,
      "sku": "G1003",
      "category": "acoustic",
      "name": "Taylor GS Mini Mahogany 旅行吉他",
      "brand": "Taylor",
      "price": 21900,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "小尺寸旅行吉他，桃花心木面板帶來溫暖的音色，方便攜帶。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "GS Mini Mahogany",
        "類型": "小尺寸民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1003-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1003-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1004,
      "sku": "G1004",
      "category": "acoustic",
      "name": "Taylor 214ce 電木吉他",
      "brand": "Taylor",
      "price": 52800,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "缺角設計方便高把位彈奏，可接音箱進行表演。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "214ce",
        "類型": "電木吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1004-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1004-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1005,
      "sku": "G1005",
      "category": "acoustic",
      "name": "Martin D-28 高階民謠吉他",
      "brand": "Martin",
      "price": 109000,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "經典 Dreadnought 琴型，適合刷奏、伴奏與指彈。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "D-28",
        "類型": "民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1005-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1005-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1005-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1006,
      "sku": "G1006",
      "category": "acoustic",
      "name": "Martin LX1 Little Martin 旅行吉他",
      "brand": "Martin",
      "price": 19900,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "小尺寸琴身，適合外出攜帶、日常練習及伴奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "LX1 Little Martin",
        "類型": "旅行吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色溫暖，適合日常練習和自彈自唱。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1006-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1006-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "外觀簡潔，適合入門或進階練習。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1006-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1007,
      "sku": "G1007",
      "category": "acoustic",
      "name": "Takamine GD20 民謠吉他",
      "brand": "Takamine",
      "price": 13800,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "傳統 Dreadnought 琴型，適合自彈自唱與日常練習。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "GD20",
        "類型": "民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1007-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1007-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1007-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1008,
      "sku": "G1008",
      "category": "acoustic",
      "name": "Cort Earth 70 單板民謠吉他",
      "brand": "Cort",
      "price": 8500,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "單板面板民謠吉他，適合刷奏、指彈與和弦練習。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Earth 70",
        "類型": "民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1008-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色溫暖，適合日常練習和自彈自唱。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1008-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1009,
      "sku": "G1009",
      "category": "acoustic",
      "name": "Fender CD-60S 民謠吉他",
      "brand": "Fender",
      "price": 7800,
      "stock": 5,
      "color": "#ba997b",
      "image": "",
      "description": "經典 Dreadnought 木吉他，適合入門與日常伴奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "CD-60S",
        "類型": "民謠吉他",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "琴身尺寸是挑選時的重要考量，建議先試彈。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1009-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "外觀簡潔，適合入門或進階練習。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1009-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "外觀簡潔，適合入門或進階練習。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1009-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1010,
      "sku": "G1010",
      "category": "electric",
      "name": "Fender Player II Stratocaster 電吉他",
      "brand": "Fender",
      "price": 29900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "經典 Stratocaster 琴型，適合流行、藍調與搖滾。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Player II Stratocaster",
        "類型": "Stratocaster",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1010-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1010-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1010-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1011,
      "sku": "G1011",
      "category": "electric",
      "name": "Fender Player II Telecaster 電吉他",
      "brand": "Fender",
      "price": 29900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "經典 Telecaster 琴型，適合節奏吉他、鄉村、流行與搖滾。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Player II Telecaster",
        "類型": "Telecaster",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1011-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "琴頸與拾音器配置是選購時的重點。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1011-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1012,
      "sku": "G1012",
      "category": "electric",
      "name": "Gibson Les Paul Standard '60s 電吉他",
      "brand": "Gibson",
      "price": 98000,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "Les Paul 經典單缺角琴型，適合藍調、搖滾與主奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Les Paul Standard '60s",
        "類型": "Les Paul",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1012-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1012-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "琴頸與拾音器配置是選購時的重點。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1012-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1013,
      "sku": "G1013",
      "category": "electric",
      "name": "Gibson SG Standard 電吉他",
      "brand": "Gibson",
      "price": 59800,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "雙缺角 SG 琴型，便於高把位演奏，適合搖滾與藍調。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "SG Standard",
        "類型": "SG",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1013-demo-1"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1014,
      "sku": "G1014",
      "category": "electric",
      "name": "Ibanez RG421 電吉他",
      "brand": "Ibanez",
      "price": 15900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "RG 系列電吉他，適合快速演奏、搖滾及金屬樂。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "RG421",
        "類型": "RG",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "琴頸與拾音器配置是選購時的重點。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1014-demo-1"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1015,
      "sku": "G1015",
      "category": "electric",
      "name": "Ibanez GRX70QA 電吉他",
      "brand": "Ibanez",
      "price": 8900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "GIO 系列電吉他，適合入門練習及探索多種音樂風格。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "GRX70QA",
        "類型": "GRX",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1015-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1015-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "琴頸與拾音器配置是選購時的重點。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1015-demo-3"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1016,
      "sku": "G1016",
      "category": "electric",
      "name": "Yamaha Pacifica 112V 電吉他",
      "brand": "Yamaha",
      "price": 11900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "Pacifica 系列電吉他，適合練習、流行樂及搖滾演奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Pacifica 112V",
        "類型": "Pacifica",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色配置多樣，適合練習不同風格。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1016-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1016-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1017,
      "sku": "G1017",
      "category": "electric",
      "name": "Epiphone Les Paul Standard 50s 電吉他",
      "brand": "Epiphone",
      "price": 23900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "經典 Les Paul 外型與雙線圈拾音器設計，適合藍調與搖滾。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Les Paul Standard 50s",
        "類型": "Les Paul",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "琴頸與拾音器配置是選購時的重點。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1017-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1017-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1018,
      "sku": "G1018",
      "category": "electric",
      "name": "Squier Classic Vibe '50s Stratocaster 電吉他",
      "brand": "Squier",
      "price": 15900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "復古 Stratocaster 風格，適合清亮音色、流行及藍調演奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Classic Vibe '50s Stratocaster",
        "類型": "Stratocaster",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配音箱及效果器探索不同音色。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1018-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1018-demo-2"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 1019,
      "sku": "G1019",
      "category": "electric",
      "name": "PRS SE Custom 24 電吉他",
      "brand": "PRS",
      "price": 29900,
      "stock": 5,
      "color": "#453b34",
      "image": "",
      "description": "SE 系列雙缺角電吉他，24 格設計適合多樣化主奏與伴奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "SE Custom 24",
        "類型": "Custom 24",
        "琴弦": "鋼弦"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色配置多樣，適合練習不同風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "G1019-demo-1"
        }
      ],
      "demoCatalog": true
    },
    {
      "id": 2001,
      "sku": "E2001",
      "category": "amps",
      "name": "Marshall MG15G 吉他音箱",
      "brand": "Marshall",
      "price": 4700,
      "stock": 10,
      "color": "#333333",
      "image": "",
      "description": "15W 練習用吉他音箱，提供乾淨與破音音色，適合居家練習。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "MG15G",
        "功率": "15 W",
        "喇叭": "8 吋",
        "類型": "電晶體音箱"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2001-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "建議依練習空間與輸出功率選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2001-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "可搭配吉他及效果器進行音色設定。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2001-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2002,
      "sku": "E2002",
      "category": "amps",
      "name": "Marshall DSL40CR 真空管音箱",
      "brand": "Marshall",
      "price": 29800,
      "stock": 4,
      "color": "#333333",
      "image": "",
      "description": "具備多種增益音色和功率切換功能，適合排練與舞台演出。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "DSL40CR",
        "功率": "40 W（可切換 20 W）",
        "喇叭": "12 吋",
        "類型": "真空管音箱"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "建議依練習空間與輸出功率選擇。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2002-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "建議依練習空間與輸出功率選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2002-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2002-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2003,
      "sku": "E2003",
      "category": "amps",
      "name": "Fender Mustang LT25 吉他音箱",
      "brand": "Fender",
      "price": 6900,
      "stock": 8,
      "color": "#333333",
      "image": "",
      "description": "具備數位音箱模擬及效果設定，適合練習與探索不同音色。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Mustang LT25",
        "功率": "25 W",
        "喇叭": "8 吋",
        "預設音色": "30 組"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "建議依練習空間與輸出功率選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2003-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2003-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "建議依練習空間與輸出功率選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2003-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2004,
      "sku": "E2004",
      "category": "amps",
      "name": "BOSS GT-1000 綜合效果器",
      "brand": "BOSS",
      "price": 32900,
      "stock": 5,
      "color": "#333333",
      "image": "",
      "description": "旗艦級吉他綜合效果器，可設定多種音箱模擬及效果鏈。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "GT-1000",
        "類型": "吉他綜合效果器",
        "音訊處理": "32-bit / 96 kHz",
        "功能": "AIRD 音箱模擬"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "建議依練習空間與輸出功率選擇。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2004-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "音色設定適合探索不同演奏風格。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2004-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "建議依練習空間與輸出功率選擇。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2004-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2005,
      "sku": "E2005",
      "category": "amps",
      "name": "VOX AC15C1 真空管音箱",
      "brand": "VOX",
      "price": 24900,
      "stock": 4,
      "color": "#333333",
      "image": "",
      "description": "英式真空管組合音箱，適合清音、經典搖滾及接效果器演奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "AC15C1",
        "功率": "15 W",
        "喇叭": "12 吋 Celestion G12M Greenback",
        "通道": "Normal / Top Boost"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2005-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2005-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "音色設定適合探索不同演奏風格。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2005-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2006,
      "sku": "E2006",
      "category": "studio",
      "name": "Shure SM7B 錄音麥克風",
      "brand": "Shure",
      "price": 13900,
      "stock": 7,
      "color": "#333333",
      "image": "",
      "description": "適合人聲錄音、Podcast 與廣播的心型指向動圈麥克風。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "SM7B",
        "類型": "動圈式",
        "指向性": "心型",
        "接頭": "XLR"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "適合錄音與音樂製作的設備配置。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2006-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "選購前可確認連線規格及使用空間。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2006-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "適合錄音與音樂製作的設備配置。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2006-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2007,
      "sku": "E2007",
      "category": "studio",
      "name": "Focusrite Scarlett 2i2 4th Gen 錄音介面",
      "brand": "Focusrite",
      "price": 7490,
      "stock": 9,
      "color": "#333333",
      "image": "",
      "description": "雙輸入與雙輸出錄音介面，適合個人錄音、編曲及樂器收音。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Scarlett 2i2 4th Gen",
        "世代": "第 4 代",
        "輸入/輸出": "2 in / 2 out",
        "連接": "USB-C"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "功能實用，適合建立個人錄音工作環境。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2007-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "選購前可確認連線規格及使用空間。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2007-demo-2"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2008,
      "sku": "E2008",
      "category": "studio",
      "name": "Yamaha HS5 監聽喇叭",
      "brand": "Yamaha",
      "price": 7200,
      "stock": 6,
      "color": "#333333",
      "image": "",
      "description": "近場主動式錄音室監聽喇叭，適合混音、編曲及音訊製作。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "HS5",
        "低音單體": "5 吋",
        "高音單體": "1 吋",
        "類型": "主動式監聽喇叭（單顆）"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "功能實用，適合建立個人錄音工作環境。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2008-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "選購前可確認連線規格及使用空間。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2008-demo-2"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2009,
      "sku": "E2009",
      "category": "studio",
      "name": "AKAI MPK Mini MK3 MIDI 鍵盤",
      "brand": "AKAI",
      "price": 3990,
      "stock": 12,
      "color": "#333333",
      "image": "",
      "description": "小型 MIDI 控制鍵盤，搭配鼓墊與旋鈕，方便電腦編曲。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "MPK Mini MK3",
        "鍵數": "25 鍵",
        "打擊墊": "8 個",
        "旋鈕": "8 個"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "適合錄音與音樂製作的設備配置。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2009-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "適合錄音與音樂製作的設備配置。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2009-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "選購前可確認連線規格及使用空間。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2009-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2010,
      "sku": "E2010",
      "category": "accessory",
      "name": "D'Addario EXL110 電吉他弦",
      "brand": "D'Addario",
      "price": 220,
      "stock": 35,
      "color": "#333333",
      "image": "",
      "description": "Regular Light 電吉他弦，適合一般彈奏及多種音樂風格。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "EXL110",
        "規格": ".010–.046",
        "材質": "鍍鎳鋼",
        "適用": "六弦電吉他"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2010-demo-1"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2011,
      "sku": "E2011",
      "category": "accessory",
      "name": "Dunlop Tortex Standard 0.73mm 吉他彈片",
      "brand": "Dunlop",
      "price": 35,
      "stock": 80,
      "color": "#333333",
      "image": "",
      "description": "黃色 0.73 mm 標準形彈片，適合刷奏與單音彈奏。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Tortex Standard 0.73mm",
        "厚度": "0.73 mm",
        "顏色": "黃色",
        "形狀": "Standard"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "選購時建議確認樂器及規格是否相容。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2011-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "選購時建議確認樂器及規格是否相容。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2011-demo-2"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2012,
      "sku": "E2012",
      "category": "accessory",
      "name": "Kyser Quick-Change Capo 移調夾",
      "brand": "Kyser",
      "price": 850,
      "stock": 20,
      "color": "#333333",
      "image": "",
      "description": "彈簧式快速移調夾，可單手操作，適合木吉他。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Quick-Change Capo",
        "類型": "彈簧式",
        "顏色": "黑色",
        "適用": "木吉他"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2012-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "適合搭配日常演奏與練習需求。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2012-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "選購時建議確認樂器及規格是否相容。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2012-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2013,
      "sku": "E2013",
      "category": "accessory",
      "name": "Hercules GS414B PLUS 吉他架",
      "brand": "Hercules",
      "price": 1590,
      "stock": 12,
      "color": "#333333",
      "image": "",
      "description": "具自動夾持系統的立式樂器架，方便收納及展示吉他。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "GS414B PLUS",
        "功能": "Auto Grip System",
        "類型": "三腳落地架",
        "適用": "吉他及貝斯"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 4,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2013-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 3,
          "text": "適合搭配日常演奏與練習需求。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2013-demo-2"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2014,
      "sku": "E2014",
      "category": "accessory",
      "name": "Vic Firth American Classic 5A 鼓棒",
      "brand": "Vic Firth",
      "price": 390,
      "stock": 25,
      "color": "#333333",
      "image": "",
      "description": "經典 5A 胡桃木鼓棒，適合練習及多種鼓樂風格。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "American Classic 5A",
        "尺寸": "5A",
        "材質": "Hickory 胡桃木",
        "數量": "一對"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 3,
          "text": "實用的日常樂器配件，適合備用。 可依預算及個人需求再比較。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2014-demo-1"
        },
        {
          "user": "示範評價",
          "rating": 4,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2014-demo-2"
        },
        {
          "user": "示範評價",
          "rating": 5,
          "text": "實用的日常樂器配件，適合備用。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2014-demo-3"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    },
    {
      "id": 2015,
      "sku": "E2015",
      "category": "accessory",
      "name": "Fender Professional Series 10ft Instrument Cable 樂器導線",
      "brand": "Fender",
      "price": 750,
      "stock": 18,
      "color": "#333333",
      "image": "",
      "description": "黑色樂器導線，適合吉他、貝斯與音箱或效果器連接。",
      "hot": false,
      "createdAt": "2026-12-31",
      "specs": {
        "型號": "Professional Series 10ft Instrument Cable",
        "長度": "10 ft（約 3.05 m）",
        "接頭": "6.35 mm TS",
        "顏色": "黑色"
      },
      "reviews": [
        {
          "user": "示範評價",
          "rating": 5,
          "text": "選購時建議確認樂器及規格是否相容。",
          "date": "2026-12-31",
          "demo": true,
          "sampleId": "E2015-demo-1"
        }
      ],
      "demoCatalog": true,
      "gearCatalog": true
    }
  ],
  "news": [
    {
      "id": 1,
      "type": "event",
      "tag": "優惠活動",
      "title": "年終感恩祭 全館吉他 85 折",
      "content": "12/1 – 12/31 全館吉他享 85 折優惠（結帳輸入 GUITAR85），滿 NT$3,000 再享免運！",
      "banner": true,
      "date": "2026-12-01"
    },
    {
      "id": 2,
      "type": "news",
      "tag": "新品上市",
      "title": "Roland FP-30X 數位鋼琴到貨",
      "content": "超人氣 Roland FP-30X 數位鋼琴現貨到店，歡迎至門市試彈。",
      "banner": true,
      "date": "2026-12-05"
    },
    {
      "id": 3,
      "type": "event",
      "tag": "課程招生",
      "title": "寒假音樂營熱烈招生中",
      "content": "吉他、鋼琴、爵士鼓寒假密集班開放報名，早鳥優惠 9 折！",
      "banner": true,
      "date": "2026-12-10"
    },
    {
      "id": 4,
      "type": "news",
      "tag": "音樂資訊",
      "title": "新手如何挑選第一把吉他？",
      "content": "從預算、琴型、尺寸到試彈重點，一篇文章帶你挑到適合自己的吉他。",
      "banner": false,
      "date": "2026-11-28"
    },
    {
      "id": 5,
      "type": "news",
      "tag": "門市公告",
      "title": "聖誕節門市營業時間調整",
      "content": "12/24、12/25 門市營業時間為 11:00–22:00。",
      "banner": false,
      "date": "2026-12-12"
    },
    {
      "id": 6,
      "type": "event",
      "tag": "優惠活動",
      "title": "配件任選 3 件 9 折",
      "content": "吉他弦、背帶、調音器等配件任選 3 件結帳享 9 折。",
      "banner": false,
      "date": "2026-11-20"
    }
  ],
  "users": [
    {
      "id": 1,
      "username": "admin",
      "password": "PLAIN:admin123",
      "name": "管理員",
      "email": "admin@music-shop.tw",
      "phone": "",
      "address": "",
      "role": "admin",
      "favorites": [],
      "disabled": false,
      "createdAt": "2026-11-01"
    },
    {
      "id": 2,
      "username": "demo",
      "password": "PLAIN:demo123",
      "name": "測試會員",
      "email": "demo@example.com",
      "phone": "0912345678",
      "address": "台北市大安區音樂路 88 號",
      "role": "member",
      "favorites": [
        5,
        1
      ],
      "disabled": false,
      "createdAt": "2026-11-15"
    }
  ],
  "orders": [],
  "coupons": [
    {
      "id": 1,
      "code": "MUSIC90",
      "title": "全館會員 9 折券",
      "type": "percent",
      "value": 90,
      "min": 1000,
      "category": null,
      "firstOnly": false,
      "active": true,
      "description": "會員單筆滿 NT$1,000 輸入享全館 9 折"
    },
    {
      "id": 2,
      "code": "WELCOME200",
      "title": "新會員首購現折 $200",
      "type": "fixed",
      "value": 200,
      "min": 1500,
      "category": null,
      "firstOnly": true,
      "active": true,
      "description": "首次下單滿 NT$1,500 現折 NT$200"
    },
    {
      "id": 3,
      "code": "GUITAR85",
      "title": "年終吉他祭 85 折",
      "type": "percent",
      "value": 85,
      "min": 5000,
      "category": "guitar",
      "firstOnly": false,
      "active": true,
      "description": "吉他分類商品小計滿 NT$5,000 享 85 折"
    }
  ],
  "guestbook": [
    {
      "id": 1,
      "userId": 2,
      "parentId": null,
      "author": "測試會員",
      "title": "吉他音色很棒！",
      "content": "請問 Yamaha FG800 有沒有附調音器？剛開始學吉他非常期待收到商品～",
      "createdAt": "2026-12-18 06:20"
    },
    {
      "id": 2,
      "userId": null,
      "parentId": null,
      "author": "小美",
      "title": "門市試琴心得",
      "content": "上週末去試彈了 Roland FP-30X，鍵盤觸感真的很接近真鋼琴！",
      "createdAt": "2026-12-20 11:05"
    },
    {
      "id": 3,
      "userId": null,
      "parentId": null,
      "author": "阿杰",
      "title": "網站介面好操作",
      "content": "搜尋與購物車流程很順暢，寒假音樂營資訊也很清楚！",
      "createdAt": "2026-12-21 13:40"
    },
    {
      "id": 5,
      "userId": 2,
      "parentId": 2,
      "author": "測試會員",
      "title": "",
      "content": "哇真的嗎！我也要找時間去試琴！！",
      "createdAt": "2026-12-28 10:04"
    }
  ],
  "team": [
    {
      "id": 1,
      "studentId": "11444143",
      "name": "羅郁翔",
      "group": "前台",
      "role": "前台",
      "reflection": "透過這次期末專案，我對html、css、javaScript有了更多的認識。從一開始規劃賣樂器的電商平台網站架構，到設計商品頁面、購物流程及會員功能等，每個地方都需要反覆測試跟調整。在製作過程中，我也有初步了解前端與後端的不同。這次的期末專案不僅讓我把課堂所學的應用在實際操作，也提升了我解決問題與團隊合作的能力，讓我對網站開發更清楚了。"
    },
    {
      "id": 2,
      "studentId": "11444141",
      "name": "施羽霜",
      "group": "前台",
      "role": "前台",
      "reflection": "這次做樂器商城的網站，讓我學到很多前端設計的技巧。一開始以為只要把網頁排版好看就可以了，但實際製作後，才發現還要考慮使用者的操作體驗。在新增商品比較功能和滑鼠互動效果時，也遇到了不少程式碼上的問題。雖然修改和除錯的過程有點麻煩，但也讓我更了解 HTML、CSS 和 JavaScript 之間的關係，也對網站開發更了解。"
    },
    {
      "id": 3,
      "studentId": "11244152",
      "name": "夏煒宸",
      "group": "前台",
      "role": "前台",
      "reflection": "這次期末專案，我們以樂器購物商城為主題，過程中也遇到不少問題。最初的版本要啟動伺服器才能看，不方便分享，後來改成純 HTML、CSS、JavaScript，放上 GitHub Pages，點連結就能開啟。整合資料庫時，我也學到前端不能直接連 MySQL，需要後端居中處理。這次經驗讓我明白，做網站除了畫面和功能，也要考慮使用者的需求和組員間的分工。"
    },
    {
      "id": 4,
      "studentId": "11444139",
      "name": "周奕徳",
      "group": "前台",
      "role": "前台",
      "reflection": "我們這次是做以樂器購物商城為主題的期末專案，讓我更精進做前端的技術，不管從規劃網站架構、商品頁面和購物流程，還是最後到滑鼠互動效果，都需要我們反覆的測試和一個一個微調。過程中遇到很多程式碼問題，除錯雖然是最麻煩的，但卻讓我先初步了解前後端不同，學會了前端不能直接連 MySQL，需後端來幫忙處理。甚至實作的時候發現不能只有美觀，還要兼顧使用者的需求、操作體驗與組員分工。這次的專案讓我更了解 HTML、CSS 和 JavaScript 之間的關係。以及對網站開發的種種難處"
    },
    {
      "id": 5,
      "studentId": "11444211",
      "name": "施唯琳",
      "group": "後台",
      "role": "後台",
      "reflection": "這次做樂器購物商城網站跟報告，一開始卡在資料庫密碼沒填對，後來改好重開伺服器才順利跑出來，也學到手機測網頁要注意網址跟埠號。做 Word 圖表時，我負責系統架構、購物、留言跟會員中心流程，改了好幾次才把老師要的樣式跟我們實際功能都放進去，最後也算把整份作品收尾完成了。"
    },
    {
      "id": 6,
      "studentId": "11444215",
      "name": "童安僡",
      "group": "後台",
      "role": "後台",
      "reflection": "這次跟前端一起合作做樂器線上購物商城，我才知道整合比想像中難很多。在對接新版本時，常常因為一個引號、少一個欄位或檔案權限沒設定好，畫面就跑不出來。只好一步步看 Tomcat 錯誤紀錄，從資料庫、JSP 到畫面慢慢找問題，修好看到畫面恢復正常的時候，真的特別有成就感。雖然過程中卡了很多次，但也因此更清楚整個網站是怎麼運作的，遇到錯誤比較不會慌。謝謝前後端夥伴一起溝通、合作，讓網站順利完成。"
    },
    {
      "id": 7,
      "studentId": "11444278",
      "name": "各務日陽",
      "group": "後台",
      "role": "後台",
      "reflection": "我把每個欄位的名稱、型態、預設值、主鍵、外鍵與用途逐一核對，並整理成表格放進說明文件中。在整理的過程中，我更清楚會員、商品、購物車、訂單與留言板之間的關聯，也體會到資料庫設計不只是存資料，還會直接影響登入、下單、扣庫存與查訂單的流暢度。特別是在檢視關聯與限制時，我注意到歷史紀錄保留、刪除連動與帳密安全等細節，對系統穩定度非常關鍵。雖然欄位多、需要反覆比對SQL與文件，內容也不算輕鬆，但完成後對整體架構有了更完整的概念，也學到分組合作時維持資料一致的重要性，並從組員身上學到很多。"
    }
  ],
  "counter": 151
};

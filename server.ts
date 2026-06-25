import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to prevent crashing on startup if key is missing
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Fallback interpretations in case the API Key is not set or has issues
const fallbackInterpretations: Record<string, { titleMn: string, titleEn: string, wisdomMn: string, wisdomEn: string, adviceMn: string, adviceEn: string, proverbMn: string, proverbEn: string }> = {
  "4-mori": {
    titleMn: "Дөрвөн морь - Үлэмж их хийморьлог буулт",
    titleEn: "Four Horses - Ultimate Destiny of Luck & Vitality",
    wisdomMn: "Дөрвөн морь буух нь хамгийн ховор, хамгийн сайн ерөөлтэй буулт юм. Тэнгэр заяат Монгол хүний унаган хүлэг морьд ийнхүү цөмөөрөө буух нь таны хийморь сүлд дээшлэн мандаж, ажил үйлс тань аяндаа бүтэх замын тэмдэг.",
    wisdomEn: "Landing four horses is the rarest and most auspicious roll. Represents soaring vital energy (Hiimori) and boundless luck. All current endeavors will naturally align and succeed.",
    adviceMn: "Сэтгэл зовсон бүх зүйл чинь сайнаар шийдэгдэх тул урагш зоригтой алх. Аливааг эхлүүлэх, шийдвэр гаргахад хамгийн тохиромжтой үе иржээ.",
    adviceEn: "All worries will dissolve into positive outcomes. Take bold steps forward. This is the optimal time to make decisions and start new ventures.",
    proverbMn: "Агтны сайныг унаж, аяны сайныг зорих.",
    proverbEn: "Ride the best of steeds, seek the best of journeys."
  },
  "4-khoni": {
    titleMn: "Дөрвөн хонь - Сав дүүрэн элбэг хангалуун буулт",
    titleEn: "Four Sheep - Boundless Abundance and Peace",
    wisdomMn: "Хонь бол амгалан дөлгөөн чанар, арвин баялаг, гэр бүлийн халуун дулаан уур амьсгалыг бэлгэддэг. Дөрвөн хонь зэрэг буух нь айл гэрт тань амар амгалан тогтож, эд баялаг ундрахын ерөөл юм.",
    wisdomEn: "The sheep represents peace, kindness, infinite abundance, and domestic warmth. Landing four sheep promises complete harmony in your household and a constant flow of prosperity.",
    adviceMn: "Гэр бүл, ойр дотны хүмүүстэйгээ цагийг өнгөрүүл. Ажил үйлс тань зөөлөн хэрнээ маш бат бөх суурьтайгаар урагшлах болно.",
    adviceEn: "Dedicate time to family and loved ones. Your career and financial steps will advance smoothly with a remarkably solid foundation.",
    proverbMn: "Айл хүний амь нэг, саахалт хүний санаа нэг.",
    proverbEn: "Neighbors share one breath, herders share one mind."
  },
  "4-temee": {
    titleMn: "Дөрвөн тэмээ - Алсын аян, бат найдвартай буулт",
    titleEn: "Four Camels - Long Journeys and Steadfast Success",
    wisdomMn: "Тэмээ бол нүүдэлчдийн алсын аяны тулгуур, хүлээцтэй тэвчээртэй чанарын бэлгэдэл. Дөрвөн тэмээ буувал урт хугацааны төлөвлөгөө тань биелэх, алс холын аялал амжилттай болох, хүнд сорилтыг хялбар давахыг зөгнөнө.",
    wisdomEn: "The camel symbolizes long-distance travel, deep patience, and unwavering endurance. Landing four camels portends success in long-term plans, rewarding travels, and the strength to overcome any challenge.",
    adviceMn: "Яаран сандрах хэрэггүй. Тэвчээртэй байж, урт хугацааны алсын хараагаа дагавал ялалт таных байх болно.",
    adviceEn: "Avoid rushing or seeking instant gratification. Remain patient and focus on long-term strategy, and steady triumph will be yours.",
    proverbMn: "Тэмээний ачаа тэгш бол замд унахгүй.",
    proverbEn: "If the camel's load is balanced, it will not fall on the road."
  },
  "4-yamaa": {
    titleMn: "Дөрвөн ямаа - Сэргэлэн зан, анхааралтай байх буулт",
    titleEn: "Four Goats - Quick Wit and Watchfulness",
    wisdomMn: "Ямаа бол хөнгөн шаламгай, сэргэлэн боловч тогтворгүй чанарыг илтгэдэг. Дөрвөн ямаа буух нь ойр зуурын жижиг маргаан, хэл ам үүсэх магадлалтай тул үг хэл, үйлдэл бүрээ хянаж, болгоомжтой байхыг сануулж буй хэрэг.",
    wisdomEn: "The goat represents nimbleness, rapid intelligence, but also instability and restlessness. Four goats suggest potential minor gossip or sudden changes, advising you to watch your words and act with caution.",
    adviceMn: "Бусадтай маргалдахаас зайлсхий. Аливаа хэрэгт хэт сэтгэлийн хөдөлгөөнөөр биш, ухаалаг сэргэлэн зангаар хандвал аюулыг тойрч чадна.",
    adviceEn: "Evade arguments and visual conflicts. Approach complications with high wit and calm analysis rather than emotional outbursts to bypass any traps.",
    proverbMn: "Хэлэх үгээ бодож, идэх хоолоо зажилж бай.",
    proverbEn: "Think through your words, chew through your food."
  },
  "balanced": {
    titleMn: "Дөрвөн хүчтэн зэрэгцсэн тэгш дүүрэн буулт",
    titleEn: "Balanced Assembly - The Four Great Elements",
    wisdomMn: "Морь, хонь, тэмээ, ямаа бүгд зэрэгцэн буухыг 'Тэгш дүүрэн' буюу Дөрвөн хүчтэн гэнэ. Амьдралын олон тал тэнцвэржиж, ажил үйлс, хувийн амьдрал, бие сэтгэл цөм тэгш уялдан зохицохын бэлгэдэл юм.",
    wisdomEn: "Landing one of each side (Horse, Sheep, Camel, Goat) is called 'Tegsh Duuren' (Full Balance) or the Four Forces. It symbolizes supreme harmony, where your spirit, career, health, and relationships are in perfect equilibrium.",
    adviceMn: "Одоогийн байр сууриа бататгаж, тэнцвэртэй байдлаа хадгалахыг хичээ. Нар, салхи, байгаль дэлхийтэйгээ ойр байж энергээ сэлбээрэй.",
    adviceEn: "Consolidate your current position and keep practicing balance. Connect deeply with nature, fresh air, and sky to recharge your energy.",
    proverbMn: "Арга билиг хосолж, амьдрал тэгш дүүрэн болох.",
    proverbEn: "When Yin and Yang pair, life thrives in absolute balance."
  },
  "general": {
    titleMn: "Зохиролт сайхан хувь заяаны буулт",
    titleEn: "Harmonious Nomadic Oracle",
    wisdomMn: "Таны орхисон шагайнууд амьдралын шинэ мөчлөг, эерэг өөрчлөлтийг зааж байна. Нүүдэлчин түмэн байгаль эхтэйгээ зохицон амьдардаг шиг цаг үеийн урсгалыг соргогоор мэдэрч, өөрийн зөв чигийг олох нь чухал.",
    wisdomEn: "Your shagai roll guides you toward a fresh chapter of positive growth and transformation. Just as nomads adapt gracefully to seasons, observe the flow of life and navigate accordingly.",
    adviceMn: "Өөрийн дотоод зөн совиндоо итгэж, өдөр тутмын амьдралдаа ухамсартай, тайван хандаарай.",
    adviceEn: "Trust your inner intuition, and maintain a thoughtful, peaceful demeanor in your daily decisions.",
    proverbMn: "Сэтгэл ариун бол зүг бүхэн сайн.",
    proverbEn: "If the heart is pure, every direction is auspicious."
  }
};

// API Endpoint to process shagai fortune using Gemini AI or beautiful offline fallback
app.post("/api/fortune", async (req, res) => {
  const { roll, category, question } = req.body as {
    roll: string[];
    category: string;
    question?: string;
  };

  if (!roll || !Array.isArray(roll) || roll.length !== 4) {
    return res.status(400).json({ error: "Invalid roll structure. Exactly 4 shagai values required." });
  }

  // Count the occurrences of each side
  const counts = roll.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const moriCount = counts["mori"] || 0;
  const khoniCount = counts["khoni"] || 0;
  const temeeCount = counts["temee"] || 0;
  const yamaaCount = counts["yamaa"] || 0;

  // Generate a key for offline fallback
  let fallbackKey = "general";
  if (moriCount === 4) fallbackKey = "4-mori";
  else if (khoniCount === 4) fallbackKey = "4-khoni";
  else if (temeeCount === 4) fallbackKey = "4-temee";
  else if (yamaaCount === 4) fallbackKey = "4-yamaa";
  else if (moriCount === 1 && khoniCount === 1 && temeeCount === 1 && yamaaCount === 1) fallbackKey = "balanced";

  const fallbackData = fallbackInterpretations[fallbackKey] || fallbackInterpretations["general"];

  // Mapping of category names to Mongolian
  const categoryNamesMn: Record<string, string> = {
    general: "Ерөнхий ухаан (General Wisdom)",
    career: "Ажил үйлс, Эд баялаг (Career & Wealth)",
    love: "Гэр бүл, Хайр дурлал (Family & Love)",
    travel: "Аян зам, Нүүдэл суудал (Travel & Move)",
    health: "Эрүүл мэнд, Бие махбод (Health & Well-being)"
  };

  const selectedCategoryMn = categoryNamesMn[category] || categoryNamesMn["general"];

  const gemini = getGeminiClient();

  if (!gemini) {
    // If no API key is provided, return the elegant offline fallback data
    return res.json({
      usingFallback: true,
      rollSummary: {
        mori: moriCount,
        khoni: khoniCount,
        temee: temeeCount,
        yamaa: yamaaCount
      },
      titleMn: fallbackData.titleMn,
      titleEn: fallbackData.titleEn,
      interpretation: `### 🔮 Бэлгэдэл / Symbolism\n\n${fallbackData.wisdomMn}\n\n*English Translation:*\n${fallbackData.wisdomEn}\n\n---\n\n### 🏹 Мэргэний тайлал [${selectedCategoryMn}] / Elder's Council Interpretation\n\n${fallbackData.adviceMn}\n\n*English Translation:*\n${fallbackData.adviceEn}\n\n---\n\n### 🕯️ Өвгөдийн сургаал / Ancient Proverb\n\n> "**${fallbackData.proverbMn}**" \n\n*Meaning:* ${fallbackData.proverbEn}`
    });
  }

  try {
    const rollDescriptionMn = `Морь: ${moriCount}, Хонь: ${khoniCount}, Тэмээ: ${temeeCount}, Ямаа: ${yamaaCount}`;
    const rollDescriptionEn = `Horse: ${moriCount}, Sheep: ${khoniCount}, Camel: ${temeeCount}, Goat: ${yamaaCount}`;

    const prompt = `
    Уншигчийн буусан шагай:
    - Монголоор: ${rollDescriptionMn}
    - Англиар: ${rollDescriptionEn}
    
    Сонгосон амьдралын хүрээ: ${selectedCategoryMn}
    ${question ? `Асуусан тодорхой асуулт: "${question}"` : "Тодорхой асуулт асуугаагүй, ерөнхий зөвлөгөө хүссэн."}

    Дээрх шагайн буулт болон сонгосон амьдралын хүрээнд тохируулан, уншигчид хандсан мэргэний гүн тайлал, урам зориг өгөх, нүүдэлчин уламжлалт ухааныг шингээсэн тайлбар бэлдэж өгнө үү.
    Тайлал нь яг л Монголын хээр талд галын дэргэд суугаа эртний ухаант Мэргэн Буурал Өвгөн хэлж байгаа мэт уянгалаг, гүн ухааны шинжтэй байх ёстой.

    Заавал дараах 3 хэсэгтэй байна:
    ### 🔮 Бэлгэдэл / Symbolism
    (Монгол хэлээр тайлбар, дараа нь доор нь налуу үсгээр English translation)

    ### 🏹 Мэргэний тайлал / Elder's Council Interpretation
    (Монгол хэлээр ажил төрөл/хайр дурлал гэх мэт сонгосон хүрээнд хандсан тодорхой зөвлөгөө, дараа нь доор нь налуу үсгээр English translation)

    ### 🕯️ Өвгөдийн сургаал / Ancient Proverb
    (Монгол ардын зүйр цэцэн үг, түүний гүн тайлбар, дараа нь доор нь налуу үсгээр English translation)

    Хэтэрхий урт биш, гүн агуулгатай, чанартай бичээрэй.
    `;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Та бол Монголын нүүдэлчин соёл, тэнгэр шүтлэг, таван хошуу малын бэлгэдлийг гарамгай мэддэг, эртний мэргэн буурал өвгөн юм. Сэтгэл сэргээм, найрсаг, гүн бодол тайвшрал төрүүлэхүйц Монгол ардын зүйр цэцэн үгээр баяжуулсан хэллэгээр ярина уу. Хариултандаа Монгол хэл болон Англи хэлийг уялдуулан оруулна уу.",
        temperature: 0.8,
      }
    });

    res.json({
      usingFallback: false,
      rollSummary: {
        mori: moriCount,
        khoni: khoniCount,
        temee: temeeCount,
        yamaa: yamaaCount
      },
      titleMn: fallbackData.titleMn,
      titleEn: fallbackData.titleEn,
      interpretation: response.text || "Мэргэний ухаан саатлаа. Дахин үзнэ үү."
    });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Graceful error handling - return fallback data on actual API failure
    res.json({
      usingFallback: true,
      apiError: true,
      rollSummary: {
        mori: moriCount,
        khoni: khoniCount,
        temee: temeeCount,
        yamaa: yamaaCount
      },
      titleMn: fallbackData.titleMn,
      titleEn: fallbackData.titleEn,
      interpretation: `### 🔮 Бэлгэдэл / Symbolism\n\n${fallbackData.wisdomMn}\n\n*English Translation:*\n${fallbackData.wisdomEn}\n\n---\n\n### 🏹 Мэргэний тайлал [${selectedCategoryMn}] / Elder's Council Interpretation\n\n${fallbackData.adviceMn}\n\n*English Translation:*\n${fallbackData.adviceEn}\n\n---\n\n### 🕯️ Өвгөдийн сургаал / Ancient Proverb\n\n> "**${fallbackData.proverbMn}**" \n\n*Meaning:* ${fallbackData.proverbEn}\n\n*(Мэргэний сүлжээ түр саатсан тул уламжлалт бэлгэдлийг харуулав / AI connection timed out; showing traditional wisdom)*`
    });
  }
});

// Serve Vite dev server or production static assets
const isProd = process.env.NODE_ENV === "production";

async function start() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT} (Prod: ${isProd})`);
  });
}

start();

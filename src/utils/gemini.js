export const askGemini = async (article, mode = "summary", customQuestion = "") => {
  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API kaliti topilmadi (.env faylini tekshiring).");
  }

  let prompt = "";
  if (mode === "custom" && customQuestion.trim()) {
    prompt = `Quyidagi yangilik asosida foydalanuvchining savoliga o'zbek tilida aniq va qisqa javob ber. Agar savolga javob matnda bo'lmasa, umumiy biliming asosida qisqacha tushuntir.\n\nSarlavha: ${article.title}\nMatn: ${article.text}\n\nFoydalanuvchi savoli: ${customQuestion}`;
  } else {
    prompt = `Quyidagi yangilikni o'zbek tilida, juda sodda qilib 3 ta qisqa punktda tahlil qilib ber. Faqat berilgan matnga tayan, o'zingdan fakt to'qima:\n\nSarlavha: ${article.title}\nMatn: ${article.text}`;
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || "Gemini API xatosi yuz berdi.");
  }

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Javob olib bo'lmadi."
  );
};

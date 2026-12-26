import React, { useState, useEffect } from "react";
import { askGemini } from "../utils/gemini";

function Detail({
  t,
  article,
  news,
  savedIds,
  likedIds,
  comments,
  fontSize,
  setFontSize,
  userProfile,
  onToggleSave,
  onToggleLike,
  onAddComment,
  onOpenDetail,
  onNavigate,
  showToast,
}) {
  const [commentText, setCommentText] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    setAiText("");
    setAiQuestion("");
    setAiLoading(false);
  }, [article?.id]);

  if (!article) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 dark:text-slate-400">Maqola topilmadi.</p>
        <button
          onClick={() => onNavigate("home")}
          className="mt-4 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold"
        >
          Bosh sahifaga qaytish
        </button>
      </div>
    );
  }

  const isSaved = savedIds.includes(article.id);
  const isLiked = likedIds.includes(article.id);
  const articleComments = comments[article.id] || [];

  const fontSizeClass =
    fontSize === "sm"
      ? "text-sm leading-6"
      : fontSize === "lg"
      ? "text-lg leading-8"
      : "text-base leading-7";

  const handleAiSummary = async () => {
    setAiLoading(true);
    setAiText("");
    try {
      const result = await askGemini(article, "summary");
      setAiText(result);
    } catch (err) {
      setAiText("Xatolik: " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!aiQuestion.trim() || aiLoading) return;

    setAiLoading(true);
    setAiText("");
    try {
      const result = await askGemini(article, "custom", aiQuestion.trim());
      setAiText(result);
      setAiQuestion("");
    } catch (err) {
      setAiText("Xatolik: " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: Date.now(),
      author: userProfile?.name || "Foydalanuvchi",
      text: commentText.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    onAddComment(article.id, newComment);
    setCommentText("");
  };

  const relatedNews = news
    .filter((item) => item.id !== article.id && item.category === article.category)
    .slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Yuqori boshqaruv paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate("home")}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          ← Orqaga
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {[
              { key: "sm", label: "A-" },
              { key: "base", label: "A" },
              { key: "lg", label: "A+" },
            ].map((btn) => (
              <button
                key={btn.key}
                onClick={() => setFontSize(btn.key)}
                className={`w-8 h-8 rounded-full text-xs font-bold transition ${
                  fontSize === btn.key
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => onToggleSave(article.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
              isSaved
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            }`}
          >
            {isSaved ? "Saqlangan ✓" : "Saqlash"}
          </button>
        </div>
      </div>

      {/* Asosiy maqola kartasi */}
      <article className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-64 sm:h-96 object-cover"
        />

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                {article.category}
              </span>
              <span className="text-slate-400">~1 daqiqa o'qiladi</span>
            </div>

            <div className="flex items-center gap-4 text-slate-400">
              <span>{article.date}</span>
              <span>👁 {article.views}</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center justify-between py-4 border-y border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold uppercase">
                {article.author?.[0] || "P"}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {article.author}
                </p>
                <p className="text-xs text-slate-400">Muallif</p>
              </div>
            </div>

            <button
              onClick={() => onToggleLike(article.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                isLiked
                  ? "bg-rose-50 dark:bg-rose-900/30 text-rose-600 border-rose-200 dark:border-rose-800"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              {isLiked ? "❤️ Yoqdi" : "🤍 Yoqdi"}
            </button>
          </div>

          <p
            className={`text-slate-700 dark:text-slate-300 whitespace-pre-line ${fontSizeClass}`}
          >
            {article.text}
          </p>

          {article.link && (
            <div className="pt-2">
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
              >
                To'liq maqolani asl manbada o'qish ↗
              </a>
            </div>
          )}

          {/* Gemini AI savol-javob va xulosa paneli */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                ✨ Gemini AI Yordamchi
              </span>
              <button
                type="button"
                onClick={handleAiSummary}
                disabled={aiLoading}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 transition disabled:opacity-60"
              >
                ✨ Qisqa xulosa
              </button>
            </div>

            <form onSubmit={handleAiQuestionSubmit} className="flex gap-2">
              <input
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="Maqola bo'yicha AI'ga savol yozing..."
                disabled={aiLoading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuestion.trim()}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition disabled:opacity-50"
              >
                {aiLoading ? "Kuting..." : "So'rash"}
              </button>
            </form>

            {aiText && (
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-800/50 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {aiText}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* Izohlar bo'limi */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Izohlar ({articleComments.length})
        </h2>

        <form onSubmit={handleCommentSubmit} className="flex gap-3">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Fikringizni yozing..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
          >
            Yuborish
          </button>
        </form>

        <div className="space-y-3">
          {articleComments.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  {c.author}
                </span>
                <span className="text-slate-400">{c.time}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {c.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* O'xshash yangiliklar */}
      {relatedNews.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            O'xshash yangiliklar
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedNews.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenDetail(item)}
                className="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 hover:shadow-md transition"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-36 object-cover"
                />
                <div className="p-4">
                  <p className="text-xs text-emerald-600 font-semibold mb-1">
                    {item.category}
                  </p>
                  <h4 className="text-sm font-bold line-clamp-2 text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Detail;

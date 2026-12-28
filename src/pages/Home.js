import React, { useState, useEffect } from "react";

function Home({
  t,
  news,
  categories,
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
  savedIds,
  historyIds,
  onToggleSave,
  onOpenDetail,
  onNavigate,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [sortBy, setSortBy] = useState("newest");

  const sliderNews = news.slice(0, 5);
  const currentSlide = sliderNews[slideIndex] || news[0];
  const dailyHighlight = [...news].sort((a, b) => b.views - a.views)[0];
  const quickCategories = categories.filter((c) => c !== "Barchasi").slice(0, 6);
  const recentlyReadNews = historyIds
    .map((id) => news.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, 4);

  useEffect(() => {
    if (sliderNews.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev === sliderNews.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [sliderNews.length]);

  const filteredNews = news
    .filter((item) => {
      const matchesCategory =
        activeCategory === "Barchasi" || item.category === activeCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.text.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "popular") {
        return b.views - a.views;
      }
      return b.id - a.id;
    });

  const getCategoryCount = (cat) =>
    news.filter((item) => item.category === cat).length;

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev === 0 ? sliderNews.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev === sliderNews.length - 1 ? 0 : prev + 1));
  };

  const formatViews = (views) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views;
  };

  return (
    <div className="space-y-6">
      <div className="md:hidden relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full px-4 pr-10 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {!searchQuery.trim() && currentSlide && (
        <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden h-[300px] sm:h-[380px] lg:h-[420px] shadow-md group">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/75 to-slate-900/20" />

          <div className="absolute top-4 right-4 sm:top-5 sm:right-5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-slate-950/60 backdrop-blur-md text-white text-[11px] sm:text-xs font-bold tracking-wider border border-white/10">
            0{slideIndex + 1} / 0{sliderNews.length}
          </div>

          <div className="absolute inset-0 px-5 sm:px-14 lg:px-20 py-6 sm:py-8 flex flex-col justify-center max-w-3xl space-y-3 sm:space-y-4">
            <span className="w-fit px-3 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md text-emerald-300 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest border border-emerald-400/30">
              {currentSlide.category}
            </span>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight line-clamp-2">
              {currentSlide.title}
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-slate-200/90 line-clamp-2 max-w-xl leading-relaxed">
              {currentSlide.text}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onOpenDetail(currentSlide)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                {t.readStart}
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>

              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-slate-300">
                <span>{currentSlide.author}</span>
                <span>•</span>
                <span>{currentSlide.date}</span>
              </span>
            </div>
          </div>

          <button
            onClick={handlePrevSlide}
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-emerald-600 text-white items-center justify-center backdrop-blur-md border border-white/10 transition-colors"
            aria-label="Previous slide"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={handleNextSlide}
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-emerald-600 text-white items-center justify-center backdrop-blur-md border border-white/10 transition-colors"
            aria-label="Next slide"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-950/50 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10">
            {sliderNews.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSlideIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === slideIndex
                    ? "w-7 bg-emerald-400"
                    : "w-2 bg-white/40 hover:bg-white/80"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}

      {!searchQuery.trim() && (
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {t.sections}
                </p>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {t.quickCategory}
                </h2>
              </div>

              <button
                onClick={() => {
                  setActiveCategory("Barchasi");
                  onNavigate("categories");
                }}
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/25 transition-all active:scale-95"
              >
                {t.all} ({news.length})
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickCategories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`p-4 rounded-2xl text-left transition-all border ${
                      isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/60 border-transparent hover:border-emerald-200 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-900 dark:text-white"
                    }`}
                  >
                    <p className="font-bold text-sm">{cat}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {getCategoryCount(cat)} {t.newsCount}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {dailyHighlight && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-extrabold uppercase tracking-wider border border-amber-200/60 dark:border-amber-500/20">
                  {t.dailyNews}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {dailyHighlight.category}
                </span>
              </div>

              <div
                onClick={() => onOpenDetail(dailyHighlight)}
                className="flex items-center gap-4 cursor-pointer group"
              >
                <img
                  src={dailyHighlight.image}
                  alt={dailyHighlight.title}
                  className="w-24 h-24 rounded-2xl object-cover shrink-0 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="space-y-1.5 min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {dailyHighlight.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {dailyHighlight.author}
                  </p>
                  <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatViews(dailyHighlight.views)} {t.views}
                  </p>
                </div>
              </div>

              <button
                onClick={() => onOpenDetail(dailyHighlight)}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/25 transition-all active:scale-95"
              >
                {t.readFull}
              </button>
            </div>
          )}
        </section>
      )}

      {recentlyReadNews.length > 0 && !searchQuery.trim() && (
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            {t.recentlyRead}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentlyReadNews.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenDetail(item)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-slate-700 cursor-pointer transition-all group"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {activeCategory === "Barchasi" ? t.latestNews : activeCategory}
            </h2>
            {activeCategory !== "Barchasi" && (
              <button
                onClick={() => setActiveCategory("Barchasi")}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                {t.seeAll}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <button
              onClick={() => setSortBy("newest")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                sortBy === "newest"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.sortNewest}
            </button>
            <button
              onClick={() => setSortBy("popular")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                sortBy === "popular"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.sortPopular}
            </button>
          </div>
        </div>

        {filteredNews.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-12 text-center">
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              {t.notFound}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredNews.map((item) => {
              const isSaved = savedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onOpenDetail(item)}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col group"
                >
                  <div className="h-44 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {item.text}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
                      <span>{item.date}</span>
                      <div className="flex items-center gap-2">
                        <span>{formatViews(item.views)}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(item.id);
                          }}
                          className={`p-1.5 rounded-xl transition-colors ${
                            isSaved
                              ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10"
                              : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                          aria-label="Save news"
                        >
                          <svg
                            className="w-4 h-4"
                            fill={isSaved ? "currentColor" : "none"}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;

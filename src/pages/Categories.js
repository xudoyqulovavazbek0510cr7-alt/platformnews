import React from "react";

function Categories({
  t,
  news,
  categories,
  activeCategory,
  setActiveCategory,
  savedIds,
  onToggleSave,
  onOpenDetail,
}) {
  const getCategoryCount = (cat) => {
    if (cat === "Barchasi") {
      return news.length;
    }
    return news.filter((item) => item.category === cat).length;
  };

  const filteredNews =
    activeCategory === "Barchasi"
      ? news
      : news.filter((item) => item.category === activeCategory);

  const formatViews = (views) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            {t.sections}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {t.categories}
          </h1>
        </div>
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {t.found}: {filteredNews.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          const count = getCategoryCount(cat);
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                isActive
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white hover:border-emerald-300 dark:hover:border-slate-700"
              }`}
            >
              <span className="font-bold text-sm">
                {cat === "Barchasi" ? t.all : cat}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          {activeCategory === "Barchasi" ? t.all : activeCategory}
        </h2>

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
      </div>
    </div>
  );
}

export default Categories;

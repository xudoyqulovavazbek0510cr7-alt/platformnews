import React, { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import Categories from "./pages/Categories";
import Saved from "./pages/Saved";
import Detail from "./pages/Detail";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import { newsData, categories } from "./data/newsData";
import { translations } from "./data/translations";

const initialNotifications = [
  {
    id: 1,
    articleId: 1,
    title: "Yangi maqola: Sun'iy intellekt va yangi axborot davri",
    time: "10 daqiqa oldin",
    read: false,
  },
  {
    id: 2,
    articleId: 2,
    title: "Sport: Superligada mavsumning eng qizg'in o'yini bo'lib o'tdi",
    time: "1 soat oldin",
    read: false,
  },
];

const categoryMap = {
  politics: "Siyosat",
  technology: "Texnologiya",
  business: "Iqtisodiyot",
  sports: "Sport",
  science: "IT & Ta'lim",
  education: "IT & Ta'lim",
  world: "Dunyo",
  entertainment: "Madaniyat",
};

const apiCategoryMap = {
  Siyosat: "politics",
  Texnologiya: "technology",
  Iqtisodiyot: "business",
  Sport: "sports",
  Madaniyat: "entertainment",
  "IT & Ta'lim": "education,science",
  Dunyo: "world",
};

const detectCategory = (item) => {
  const rawCats = Array.isArray(item.category) ? item.category : [];
  for (const c of rawCats) {
    const key = c.toLowerCase();
    if (categoryMap[key] && key !== "world") {
      return categoryMap[key];
    }
  }

  const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();

  if (
    /(futbol|sport|chempion|o'yin|stadion|match|olimpi|boks|tennis|liga|kubok|gol|спорт|футбол|матч|football|soccer|nba|ufc)/.test(
      text
    )
  ) {
    return "Sport";
  }
  if (
    /(prezident|vazir|parlament|partiya|deputat|siyos|hokim|qonun|sulh|diplomat|elchi|президент|министр|политик|закон|president|government|minister|election|war|tramp|putin)/.test(
      text
    )
  ) {
    return "Siyosat";
  }
  if (
    /(iqtisod|bank|dollar|so'm|valyuta|soliq|bozor|biznes|neft|gaz|savdo|eksport|import|narx|kredit|экономик|банк|бизнес|нефть|газ|economy|market|bank|business|trade|price)/.test(
      text
    )
  ) {
    return "Iqtisodiyot";
  }
  if (
    /(sun'iy intellekt|neuralink|texnolog|smartfon|iphone|samsung|kompyuter|internet|kiber|kosmos|ilova|gadget|технолог|искусствен|смартфон|tech|ai|apple|google|software|cyber)/.test(
      text
    )
  ) {
    return "Texnologiya";
  }
  if (
    /(maktab|universitet|talaba|o'quvchi|ta'lim|dasturchi|it park|grant|imtihon|ilmiy|fan|школ|университет|студент|образован|education|school|university|science|coding)/.test(
      text
    )
  ) {
    return "IT & Ta'lim";
  }
  if (
    /(kino|film|teatr|konsert|festival|madaniyat|san'at|qo'shiq|musiqa|shou|aktyor|кино|фильм|концерт|культур|музык|movie|music|culture|art|festival|cinema)/.test(
      text
    )
  ) {
    return "Madaniyat";
  }

  return "Dunyo";
};

const parsePubDate = (pubDate) => {
  if (!pubDate) return { dateText: "Sana noma'lum", timestamp: 0 };

  let normalized = pubDate.trim().replace(" ", "T");
  if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(normalized)) {
    normalized += "Z";
  }

  const dateObj = new Date(normalized);
  if (isNaN(dateObj.getTime())) {
    return { dateText: pubDate, timestamp: 0 };
  }

  const formatter = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return {
    dateText: formatter.format(dateObj).replace(",", ""),
    timestamp: dateObj.getTime(),
  };
};

const sortByNewest = (articles) =>
  [...articles].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

const fallbackImage =
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80";

const formatArticles = (results, offset = 0, forcedCategory = null) =>
  results.map((item, index) => {
    const mappedCategory = forcedCategory || detectCategory(item);
    const { dateText, timestamp } = parsePubDate(item.pubDate);

    return {
      id: item.article_id || `api-${offset + index}`,
      title: item.title || "Sarlavhasiz yangilik",
      text:
        item.description ||
        item.content ||
        "Ushbu yangilik haqida batafsil ma'lumot mavjud emas.",
      category: mappedCategory,
      image: item.image_url || fallbackImage,
      author:
        (Array.isArray(item.creator) && item.creator[0]) ||
        item.source_name ||
        "PlatformNews",
      date: dateText,
      timestamp,
      views: Math.floor(Math.random() * 1500) + 120,
      link: item.link || "",
    };
  });

function App() {
  const [news, setNews] = useState(newsData);
  const [customNews, setCustomNews] = useState(() => {
    const stored = localStorage.getItem("news_platform_custom_news");
    return stored ? JSON.parse(stored) : [];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [nextPage, setNextPage] = useState(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const prevLangRef = useRef(null);

  const [isAdmin, setIsAdmin] = useState(
    () => sessionStorage.getItem("news_admin_auth") === "true"
  );
  const [authMode, setAuthMode] = useState("login");

  const [savedIds, setSavedIds] = useState(() => {
    const stored = localStorage.getItem("news_platform_saved");
    return stored ? JSON.parse(stored) : [];
  });

  const [likedIds, setLikedIds] = useState(() => {
    const stored = localStorage.getItem("news_platform_likes");
    return stored ? JSON.parse(stored) : [];
  });

  const [historyIds, setHistoryIds] = useState(() => {
    const stored = localStorage.getItem("news_platform_history");
    return stored ? JSON.parse(stored) : [];
  });

  const [comments, setComments] = useState(() => {
    const stored = localStorage.getItem("news_platform_comments");
    return stored ? JSON.parse(stored) : {};
  });

  const [notifications, setNotifications] = useState(() => {
    const stored = localStorage.getItem("news_platform_notifications");
    return stored ? JSON.parse(stored) : initialNotifications;
  });

  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem("news_platform_theme");
    return stored ? JSON.parse(stored) : false;
  });

  const [lang, setLang] = useState(() => {
    return localStorage.getItem("news_platform_lang") || "uz";
  });

  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem("news_platform_fontsize") || "base";
  });

  const [userProfile, setUserProfile] = useState(() => {
    const stored = localStorage.getItem("news_platform_profile");
    return stored ? JSON.parse(stored) : { name: "Avaz", role: "O'quvchi" };
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1024
  );
  const [activePage, setActivePage] = useState("landing");
  const [activeCategory, setActiveCategory] = useState("Barchasi");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const t = translations[lang] || translations.uz;

  const allNews = sortByNewest([...customNews, ...news]);

  useEffect(() => {
    const apiKey = process.env.REACT_APP_NEWS_API_KEY;
    if (!apiKey) return;

    const isLangChanged = prevLangRef.current !== lang;
    prevLangRef.current = lang;

    const apiCat =
      activeCategory !== "Barchasi" ? apiCategoryMap[activeCategory] : null;
    const url = apiCat
      ? `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=${lang}&category=${apiCat}`
      : `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=${lang}`;

    const fetchRealNews = async () => {
      if (isLangChanged) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setNextPage(null);

      try {
        const res = await fetch(url);
        const data = await res.json();

        if (
          data.status === "success" &&
          Array.isArray(data.results) &&
          data.results.length > 0
        ) {
          const formatted = sortByNewest(
            formatArticles(
              data.results,
              0,
              activeCategory !== "Barchasi" ? activeCategory : null
            )
          );

          if (isLangChanged) {
            setNews(formatted);
            setSelectedArticleId(formatted[0]?.id || null);

            const liveNotifs = formatted.slice(0, 3).map((item, idx) => ({
              id: `notif-${item.id}`,
              articleId: item.id,
              title: `${item.category}: ${item.title}`,
              time: item.date,
              read: idx > 1,
            }));
            setNotifications(liveNotifs);
          } else {
            setNews((prev) => {
              const existingIds = new Set(prev.map((a) => a.id));
              const uniqueNew = formatted.filter((a) => !existingIds.has(a.id));
              return sortByNewest([...prev, ...uniqueNew]);
            });
          }

          setNextPage(data.nextPage || null);
        }
      } catch (err) {
        if (isLangChanged) setNews(newsData);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    };

    fetchRealNews();
  }, [lang, activeCategory]);

  useEffect(() => {
    const handleInfiniteScroll = async () => {
      const reachedBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 400;

      if (
        reachedBottom &&
        nextPage &&
        !isLoadingMore &&
        !isLoading &&
        (activePage === "home" || activePage === "categories")
      ) {
        const apiKey = process.env.REACT_APP_NEWS_API_KEY;
        if (!apiKey) return;

        const apiCat =
          activeCategory !== "Barchasi" ? apiCategoryMap[activeCategory] : null;
        const url = apiCat
          ? `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=${lang}&category=${apiCat}&page=${nextPage}`
          : `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=${lang}&page=${nextPage}`;

        setIsLoadingMore(true);
        try {
          const res = await fetch(url);
          const data = await res.json();

          if (data.status === "success" && Array.isArray(data.results)) {
            const moreArticles = formatArticles(
              data.results,
              news.length,
              activeCategory !== "Barchasi" ? activeCategory : null
            );
            setNews((prev) => {
              const existingIds = new Set(prev.map((a) => a.id));
              const uniqueNew = moreArticles.filter(
                (a) => !existingIds.has(a.id)
              );
              return sortByNewest([...prev, ...uniqueNew]);
            });
            setNextPage(data.nextPage || null);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoadingMore(false);
        }
      }
    };

    window.addEventListener("scroll", handleInfiniteScroll);
    return () => window.removeEventListener("scroll", handleInfiniteScroll);
  }, [
    nextPage,
    isLoadingMore,
    isLoading,
    activePage,
    activeCategory,
    lang,
    news.length,
  ]);

  useEffect(() => {
    localStorage.setItem(
      "news_platform_custom_news",
      JSON.stringify(customNews)
    );
  }, [customNews]);

  useEffect(() => {
    localStorage.setItem("news_platform_saved", JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem("news_platform_likes", JSON.stringify(likedIds));
  }, [likedIds]);

  useEffect(() => {
    localStorage.setItem("news_platform_history", JSON.stringify(historyIds));
  }, [historyIds]);

  useEffect(() => {
    localStorage.setItem("news_platform_comments", JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem(
      "news_platform_notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("news_platform_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("news_platform_fontsize", fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("news_platform_profile", JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem("news_platform_theme", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 350);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

  const handleAuthSuccess = (user) => {
    setUserProfile({ name: user.name, role: user.role });
    if (user.isAdmin) {
      setIsAdmin(true);
      setActivePage("admin");
    } else {
      setIsAdmin(false);
      setActivePage("home");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    sessionStorage.removeItem("news_admin_auth");
    setIsAdmin(false);
    setUserProfile({ name: "Mehmon", role: "O'quvchi" });
    setActivePage("landing");
    showToast("Hisobdan chiqdingiz.");
  };

  const handleAddArticle = (newArticle) => {
    setCustomNews((prev) => [newArticle, ...prev]);
    showToast("Yangi maqola muvaffaqiyatli qo'shildi!");
  };

  const handleUpdateArticle = (id, updatedFields) => {
    setCustomNews((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
    showToast("Maqola yangilandi!");
  };

  const handleDeleteArticle = (id) => {
    setCustomNews((prev) => prev.filter((item) => item.id !== id));
    showToast("Maqola o'chirildi.");
  };

  const handleDeleteComment = (articleId, commentId) => {
    setComments((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] || []).filter((c) => c.id !== commentId),
    }));
    showToast("Izoh o'chirildi.");
  };

  const handleToggleSave = (id) => {
    const exists = savedIds.includes(id);
    setSavedIds((prev) =>
      exists ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(exists ? t.toastRemoved : t.toastSaved);
  };

  const handleToggleLike = (id) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddComment = (articleId, newComment) => {
    setComments((prev) => ({
      ...prev,
      [articleId]: [newComment, ...(prev[articleId] || [])],
    }));
    showToast(t.toastCommentAdded);
  };

  const handleOpenDetail = (article) => {
    if (article.isCustom) {
      setCustomNews((prev) =>
        prev.map((item) =>
          item.id === article.id ? { ...item, views: item.views + 1 } : item
        )
      );
    } else {
      setNews((prev) =>
        prev.map((item) =>
          item.id === article.id ? { ...item, views: item.views + 1 } : item
        )
      );
    }

    setHistoryIds((prev) =>
      [article.id, ...prev.filter((id) => id !== article.id)].slice(0, 6)
    );
    setSelectedArticleId(article.id);
    setActivePage("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkAsRead = (notif) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === notif.id ? { ...item, read: true } : item))
    );
    if (notif.articleId) {
      const targetArticle = allNews.find((item) => item.id === notif.articleId);
      if (targetArticle) {
        handleOpenDetail(targetArticle);
      }
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const handleNavigate = (page) => {
    if (page === "admin" && !isAdmin) return;
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClearHistory = () => {
    setHistoryIds([]);
    showToast(t.toastHistoryCleared);
  };

  const handleClearSaved = () => {
    setSavedIds([]);
    showToast(t.toastSavedCleared);
  };

  const selectedArticle =
    allNews.find((item) => item.id === selectedArticleId) || allNews[0];

  if (activePage === "admin" && isAdmin) {
    return (
      <>
        <Admin
          allNews={allNews}
          customNews={customNews}
          categories={categories}
          comments={comments}
          onAddArticle={handleAddArticle}
          onUpdateArticle={handleUpdateArticle}
          onDeleteArticle={handleDeleteArticle}
          onDeleteComment={handleDeleteComment}
          onLogout={handleLogout}
          onGoToSite={() => setActivePage("home")}
          showToast={showToast}
        />
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-bold shadow-xl">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  if (activePage === "landing") {
    return (
      <Landing
        lang={lang}
        setLang={setLang}
        onOpenAuth={(mode) => {
          setAuthMode(mode === "register" ? "register" : "login");
          setActivePage("auth");
        }}
        onEnterSite={() => setActivePage("home")}
      />
    );
  }

  if (activePage === "auth") {
    return (
      <>
        <Auth
          initialMode={authMode}
          onAuthSuccess={handleAuthSuccess}
          onBack={() => setActivePage("landing")}
          showToast={showToast}
        />
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-bold shadow-xl">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        t={t}
        userProfile={userProfile}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen((prev) => !prev)}
        onClose={() => setIsSidebarOpen(false)}
        activePage={activePage}
        onNavigate={handleNavigate}
        savedCount={savedIds.length}
      />

      <div
        className={`min-w-0 overflow-x-hidden transition-all duration-300 ${
          isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
        }`}
      >
        <Navbar
          t={t}
          lang={lang}
          setLang={setLang}
          userProfile={userProfile}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllRead={handleMarkAllRead}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Yangiliklar yuklanmoqda...
                </p>
              </div>
            ) : (
              <>
                {activePage === "home" && (
                  <Home
                    t={t}
                    news={allNews}
                    categories={categories}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    savedIds={savedIds}
                    historyIds={historyIds}
                    onToggleSave={handleToggleSave}
                    onOpenDetail={handleOpenDetail}
                    onNavigate={handleNavigate}
                  />
                )}

                {activePage === "categories" && (
                  <Categories
                    t={t}
                    news={allNews}
                    categories={categories}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    onOpenDetail={handleOpenDetail}
                  />
                )}

                {activePage === "saved" && (
                  <Saved
                    t={t}
                    news={allNews}
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    onOpenDetail={handleOpenDetail}
                    onNavigate={handleNavigate}
                  />
                )}

                {activePage === "detail" && (
                  <Detail
                    t={t}
                    article={selectedArticle}
                    news={allNews}
                    savedIds={savedIds}
                    likedIds={likedIds}
                    comments={comments}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                    userProfile={userProfile}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onAddComment={handleAddComment}
                    onOpenDetail={handleOpenDetail}
                    onNavigate={handleNavigate}
                    showToast={showToast}
                  />
                )}

                {activePage === "settings" && (
                  <Settings
                    t={t}
                    lang={lang}
                    setLang={setLang}
                    darkMode={darkMode}
                    setDarkMode={setDarkMode}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                    userProfile={userProfile}
                    setUserProfile={setUserProfile}
                    onClearHistory={handleClearHistory}
                    onClearSaved={handleClearSaved}
                    showToast={showToast}
                  />
                )}

                {isLoadingMore && (
                  <div className="flex justify-center py-6">
                    <div className="w-7 h-7 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-bold shadow-xl">
          {toastMessage}
        </div>
      )}

      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 left-6 lg:left-auto lg:right-6 lg:bottom-20 z-40 w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-all active:scale-95"
          aria-label="Scroll to top"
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
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

export default App;

import React, { useState, useEffect, useMemo } from "react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80";

const USER_ROLES = ["O'quvchi", "Muallif", "Moderator"];

function Admin({
  allNews,
  customNews,
  categories,
  comments,
  onAddArticle,
  onUpdateArticle,
  onDeleteArticle,
  onDeleteComment,
  onLogout,
  onGoToSite,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Users state (persisted in localStorage)
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");

  // Ads / Announcements state (persisted in localStorage)
  const [ads, setAds] = useState(() => {
    try {
      const saved = localStorage.getItem("news_platform_ads");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [adTitle, setAdTitle] = useState("");
  const [adLink, setAdLink] = useState("");
  const [adPlacement, setAdPlacement] = useState("Bosh sahifa Banner");

  // Article form state
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Texnologiya");
  const [image, setImage] = useState("");
  const [author, setAuthor] = useState("Admin");
  const [text, setText] = useState("");

  // Article filters
  const [articleView, setArticleView] = useState("custom"); // "custom" | "all"
  const [articleSearch, setArticleSearch] = useState("");
  const [articleCatFilter, setArticleCatFilter] = useState("Barchasi");

  // Comment filter
  const [commentSearch, setCommentSearch] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("news_platform_users");
    setUsers(stored ? JSON.parse(stored) : []);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem("news_platform_ads", JSON.stringify(ads));
  }, [ads]);

  const availableCategories = categories.filter((c) => c !== "Barchasi");

  const totalViews = useMemo(
    () => allNews.reduce((sum, item) => sum + (item.views || 0), 0),
    [allNews]
  );

  const topArticles = useMemo(
    () =>
      [...allNews]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5),
    [allNews]
  );

  const allCommentsList = useMemo(
    () =>
      Object.entries(comments).flatMap(([articleId, list]) => {
        const article = allNews.find((a) => String(a.id) === String(articleId));
        return list.map((c) => ({
          ...c,
          articleId,
          articleTitle: article?.title || "Maqola",
        }));
      }),
    [comments, allNews]
  );

  const filteredComments = useMemo(() => {
    const q = commentSearch.trim().toLowerCase();
    if (!q) return allCommentsList;
    return allCommentsList.filter(
      (c) =>
        (c.author || "").toLowerCase().includes(q) ||
        (c.text || "").toLowerCase().includes(q) ||
        (c.articleTitle || "").toLowerCase().includes(q)
    );
  }, [allCommentsList, commentSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.login || "").toLowerCase().includes(q) ||
        (u.role || "").toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const displayedArticles = useMemo(() => {
    const source = articleView === "custom" ? customNews : allNews;
    const q = articleSearch.trim().toLowerCase();
    return source.filter((item) => {
      const matchCat =
        articleCatFilter === "Barchasi" || item.category === articleCatFilter;
      const matchQuery =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.author || "").toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articleView, customNews, allNews, articleSearch, articleCatFilter]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Texnologiya");
    setImage("");
    setAuthor("Admin");
    setText("");
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setImage(item.image || "");
    setAuthor(item.author || "Admin");
    setText(item.text);
    setActiveTab("articles");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitArticle = (e) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;

    if (editingId) {
      onUpdateArticle(editingId, {
        title: title.trim(),
        category,
        image: image.trim() || FALLBACK_IMAGE,
        author: author.trim() || "Admin",
        text: text.trim(),
      });
      resetForm();
      return;
    }

    const now = new Date();
    const formatter = new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Tashkent",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    onAddArticle({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      category,
      image: image.trim() || FALLBACK_IMAGE,
      author: author.trim() || "Admin",
      text: text.trim(),
      date: formatter.format(now).replace(",", ""),
      timestamp: now.getTime(),
      views: 1,
      link: "",
      isCustom: true,
    });

    resetForm();
  };

  const saveUsers = (updated) => {
    setUsers(updated);
    localStorage.setItem("news_platform_users", JSON.stringify(updated));
  };

  const handleDeleteUser = (userId) => {
    if (!window.confirm("Ushbu foydalanuvchini o'chirishni tasdiqlaysizmi?")) {
      return;
    }
    saveUsers(users.filter((u) => u.id !== userId));
    showToast("Foydalanuvchi o'chirildi.");
  };

  const handleChangeUserRole = (userId, nextRole) => {
    saveUsers(
      users.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
    showToast(`Foydalanuvchi roli "${nextRole}" ga o'zgartirildi.`);
  };

  const handleToggleBlockUser = (userId) => {
    const updated = users.map((u) =>
      u.id === userId ? { ...u, blocked: !u.blocked } : u
    );
    saveUsers(updated);
    const target = updated.find((u) => u.id === userId);
    showToast(
      target?.blocked
        ? "Foydalanuvchi bloklandi."
        : "Foydalanuvchi blokdan chiqarildi."
    );
  };

  const handleAddAd = (e) => {
    e.preventDefault();
    if (!adTitle.trim()) return;
    const newAd = {
      id: `ad-${Date.now()}`,
      title: adTitle.trim(),
      link: adLink.trim() || "https://platformnews.uz",
      placement: adPlacement,
      active: true,
      createdAt: new Date().toLocaleDateString("ru-RU"),
    };
    setAds((prev) => [newAd, ...prev]);
    setAdTitle("");
    setAdLink("");
    showToast("Yangi e'lon/reklama qo'shildi!");
  };

  const handleToggleAd = (id) => {
    setAds((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const handleDeleteAd = (id) => {
    setAds((prev) => prev.filter((a) => a.id !== id));
    showToast("Reklama o'chirildi.");
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      customNews,
      comments,
      users,
      ads,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `platformnews-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Zaxira nusxa (JSON) yuklab olindi!");
  };

  const handleDeleteAllComments = () => {
    if (
      allCommentsList.length === 0 ||
      !window.confirm("Barcha izohlarni o'chirishni tasdiqlaysizmi?")
    ) {
      return;
    }
    allCommentsList.forEach((c) => onDeleteComment(c.articleId, c.id));
    showToast("Barcha izohlar tozalandi.");
  };

  const navItems = [
    { id: "dashboard", label: "Statistika", icon: "📊" },
    { id: "articles", label: "Maqolalar", icon: "📰", count: customNews.length },
    { id: "comments", label: "Izohlar", icon: "💬", count: allCommentsList.length },
    { id: "users", label: "Foydalanuvchilar", icon: "👥", count: users.length },
    { id: "ads", label: "Reklama & E'lonlar", icon: "📢", count: ads.length },
    { id: "settings", label: "Boshqaruv & Zaxira", icon: "⚙️" },
  ];

  const getStorageKb = () => {
    let bytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || "";
      bytes += k.length + v.length;
    }
    return (bytes / 1024).toFixed(1);
  };
  const storageKb = activeTab === "settings" ? getStorageKb() : "0.0";

  const currentTabMeta = navItems.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside
        className={`w-full lg:w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0 ${
          mobileMenuOpen ? "block" : "hidden lg:flex"
        }`}
      >
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-extrabold text-lg shadow-lg shadow-emerald-600/30">
                A
              </div>
              <div>
                <h1 className="font-extrabold text-base leading-tight">
                  Admin Panel
                </h1>
                <p className="text-xs text-slate-400">PlatformNews Boshqaruv</p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white text-xl"
            >
              ×
            </button>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  activeTab === item.id
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-white/15">
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            onClick={onGoToSite}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition"
          >
            🌐 Saytga o'tish
          </button>
          <button
            onClick={onLogout}
            className="w-full py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white text-sm font-semibold transition"
          >
            🚪 Chiqish
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 h-16 px-5 sm:px-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
              aria-label="Menyu"
            >
              ☰
            </button>
            <h2 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
              <span>{currentTabMeta?.icon}</span>
              <span>{currentTabMeta?.label}</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                resetForm();
                setActiveTab("articles");
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              <span>+ Yangi maqola</span>
            </button>
            <div className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200/70 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* 1. STATISTIKA */}
            {activeTab === "dashboard" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-extrabold">Umumiy Statistika</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Platformaning hozirgi holati va asosiy ko'rsatkichlari
                    </p>
                  </div>
                  <button
                    onClick={handleExportBackup}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-emerald-400 hover:text-emerald-600 transition"
                  >
                    ⬇ Zaxira yuklash (JSON)
                  </button>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Jami yangiliklar",
                      value: allNews.length,
                      icon: "📰",
                      sub: `${customNews.length} ta admin qo'shgan`,
                    },
                    {
                      label: "Jami ko'rishlar",
                      value: totalViews.toLocaleString("ru-RU"),
                      icon: "👁️",
                      sub: "Barcha maqolalar bo'yicha",
                    },
                    {
                      label: "Foydalanuvchilar",
                      value: users.length,
                      icon: "👥",
                      sub: `${users.filter((u) => u.blocked).length} ta bloklangan`,
                    },
                    {
                      label: "Izohlar",
                      value: allCommentsList.length,
                      icon: "💬",
                      sub: `${ads.filter((a) => a.active).length} ta faol reklama`,
                    },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl">{stat.icon}</span>
                        <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                          Faol
                        </span>
                      </div>
                      <p className="text-3xl font-extrabold">{stat.value}</p>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                        {stat.label}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {stat.sub}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Category distribution bars */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                    <h3 className="text-lg font-bold">
                      Kategoriyalar bo'yicha taqsimot
                    </h3>
                    <div className="space-y-3">
                      {availableCategories.map((cat) => {
                        const count = allNews.filter(
                          (a) => a.category === cat
                        ).length;
                        const pct =
                          allNews.length > 0
                            ? Math.round((count / allNews.length) * 100)
                            : 0;
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span>{cat}</span>
                              <span className="text-emerald-600">
                                {count} ta ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* TOP-5 Most Viewed Articles */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                    <h3 className="text-lg font-bold">
                      Eng ko'p o'qilgan TOP-5 maqola
                    </h3>
                    <div className="space-y-3">
                      {topArticles.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                        >
                          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {item.category} • {item.author}
                            </p>
                          </div>
                          <span className="text-xs font-extrabold text-emerald-600 shrink-0">
                            👁 {item.views || 0}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 2. MAQOLALARNI BOSHQARISH */}
            {activeTab === "articles" && (
              <>
                <form
                  onSubmit={handleSubmitArticle}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold">
                      {editingId
                        ? "Maqolani tahrirlash"
                        : "Yangi maqola qo'shish"}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs font-bold text-rose-500 hover:underline"
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Maqola sarlavhasi *"
                      required
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="url"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Rasm havolasi (URL, ixtiyoriy)"
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Muallif ismi"
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {image.trim() && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <img
                        src={image}
                        alt="Preview"
                        className="w-20 h-14 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <span className="text-xs text-slate-500">
                        Rasm ko'rinishi (preview)
                      </span>
                    </div>
                  )}

                  <textarea
                    rows={5}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Maqolaning to'liq matni *"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition shadow-sm"
                  >
                    {editingId ? "O'zgarishlarni saqlash" : "+ Maqolani joylash"}
                  </button>
                </form>

                {/* Articles List with Filters */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                      <button
                        onClick={() => setArticleView("custom")}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                          articleView === "custom"
                            ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
                            : "text-slate-500"
                        }`}
                      >
                        Admin maqolalari ({customNews.length})
                      </button>
                      <button
                        onClick={() => setArticleView("all")}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                          articleView === "all"
                            ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
                            : "text-slate-500"
                        }`}
                      >
                        Barchasi ({allNews.length})
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        placeholder="Qidirish..."
                        className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <select
                        value={articleCatFilter}
                        onChange={(e) => setArticleCatFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none"
                      >
                        <option value="Barchasi">Barchasi</option>
                        {availableCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {displayedArticles.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">
                      Maqolalar topilmadi.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {displayedArticles.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {item.image && (
                              <img
                                src={item.image}
                                alt=""
                                className="w-14 h-10 object-cover rounded-lg shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-emerald-600">
                                {item.category} • {item.date} • 👁{" "}
                                {item.views || 0}
                              </span>
                              <h4 className="text-sm font-bold truncate">
                                {item.title}
                              </h4>
                            </div>
                          </div>

                          {item.isCustom ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditClick(item)}
                                className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 text-xs font-bold hover:bg-amber-100 transition"
                              >
                                Tahrirlash
                              </button>
                              <button
                                onClick={() => onDeleteArticle(item.id)}
                                className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 text-xs font-bold hover:bg-rose-100 transition"
                              >
                                O'chirish
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] font-semibold text-slate-400 px-2.5 py-1 rounded-full bg-slate-200/70 dark:bg-slate-700">
                              Asosiy lenta
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 3. IZOHLARNI NAZORAT QILISH */}
            {activeTab === "comments" && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">
                    Barcha izohlar ({filteredComments.length})
                  </h2>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={commentSearch}
                      onChange={(e) => setCommentSearch(e.target.value)}
                      placeholder="Izoh yoki muallif..."
                      className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {allCommentsList.length > 0 && (
                      <button
                        onClick={handleDeleteAllComments}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 text-xs font-bold hover:bg-rose-100 transition"
                      >
                        Hammasini tozalash
                      </button>
                    )}
                  </div>
                </div>

                {filteredComments.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    Izohlar topilmadi.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredComments.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-emerald-600">
                            {c.author} • {c.time} — "{c.articleTitle}"
                          </p>
                          <p className="text-sm">{c.text}</p>
                        </div>
                        <button
                          onClick={() => onDeleteComment(c.articleId, c.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 text-xs font-bold shrink-0 hover:bg-rose-100 transition"
                        >
                          O'chirish
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. FOYDALANUVCHILARNI BOSHQARISH */}
            {activeTab === "users" && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">
                    Foydalanuvchilar ({filteredUsers.length})
                  </h2>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Ism yoki login qidirish..."
                    className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {filteredUsers.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    Hozircha foydalanuvchilar yo'q.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredUsers.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center uppercase">
                            {(u.name || "U").charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold">{u.name}</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.blocked
                                    ? "bg-rose-100 text-rose-600"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {u.blocked ? "Bloklangan" : "Faol"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">@{u.login}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={u.role || "O'quvchi"}
                            onChange={(e) =>
                              handleChangeUserRole(u.id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                          >
                            {USER_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => handleToggleBlockUser(u.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              u.blocked
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-amber-50 text-amber-600 hover:bg-amber-100"
                            }`}
                          >
                            {u.blocked ? "Blokdan chiqarish" : "Bloklash"}
                          </button>

                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 text-xs font-bold hover:bg-rose-100 transition"
                          >
                            O'chirish
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. REKLAMA & E'LONLAR */}
            {activeTab === "ads" && (
              <>
                <form
                  onSubmit={handleAddAd}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4"
                >
                  <h2 className="text-lg font-bold">
                    Yangi reklama / e'lon qo'shish
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      value={adTitle}
                      onChange={(e) => setAdTitle(e.target.value)}
                      placeholder="E'lon yoki banner sarlavhasi *"
                      required
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="url"
                      value={adLink}
                      onChange={(e) => setAdLink(e.target.value)}
                      placeholder="Havola (URL, ixtiyoriy)"
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <select
                      value={adPlacement}
                      onChange={(e) => setAdPlacement(e.target.value)}
                      className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option>Bosh sahifa Banner</option>
                      <option>Maqola ichida Native</option>
                      <option>Sidebar blok</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
                  >
                    + Reklama qo'shish
                  </button>
                </form>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-lg font-bold">
                    Barcha reklamalar ({ads.length})
                  </h3>
                  {ads.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      Hozircha reklama qo'shilmagan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {ads.map((ad) => (
                        <div
                          key={ad.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold">{ad.title}</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  ad.active
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {ad.active ? "Faol" : "O'chiq"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">
                              {ad.placement} • {ad.createdAt}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleAd(ad.id)}
                              className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-600 text-xs font-bold hover:bg-sky-100 transition"
                            >
                              {ad.active ? "To'xtatish" : "Faollashtirish"}
                            </button>
                            <button
                              onClick={() => handleDeleteAd(ad.id)}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100 transition"
                            >
                              O'chirish
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 6. BOSHQARUV & ZAXIRA */}
            {activeTab === "settings" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-lg font-bold">Tizim holati</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-500">Xotira bandligi</span>
                      <span className="font-bold text-emerald-600">
                        {storageKb} KB
                      </span>
                    </div>
                    <div className="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-500">Admin sessiyasi</span>
                      <span className="font-bold text-emerald-600">
                        Himoyalangan (Active)
                      </span>
                    </div>
                    <div className="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-500">Jami kategoriyalar</span>
                      <span className="font-bold">
                        {availableCategories.length} ta
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-lg font-bold">Zaxira va xavfsiz amallar</h3>
                  <p className="text-xs text-slate-500">
                    Barcha admin maqolalari, foydalanuvchilar, izohlar va
                    reklamalarni JSON fayl sifatida yuklab olishingiz mumkin.
                  </p>
                  <button
                    onClick={handleExportBackup}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
                  >
                    ⬇ To'liq zaxira nusxa yuklash (.json)
                  </button>
                  <button
                    onClick={handleDeleteAllComments}
                    className="w-full py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-sm font-bold transition"
                  >
                    🧹 Barcha izohlarni tozalash
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Admin;

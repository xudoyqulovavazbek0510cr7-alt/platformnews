import React, { useState, useRef, useEffect } from "react";

function Navbar({
  t,
  lang,
  setLang,
  userProfile,
  onToggleSidebar,
  searchQuery,
  setSearchQuery,
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  darkMode,
  setDarkMode,
  onNavigate,
  onLogout,
}) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim()) {
      onNavigate("home");
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="Open Sidebar"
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
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        <div
          onClick={() => onNavigate("settings")}
          className="flex items-center gap-2 cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shadow-sm shadow-emerald-600/30 uppercase shrink-0">
            {(userProfile?.name || "A").charAt(0)}
          </div>
          <span className="hidden sm:inline max-w-[120px] md:max-w-[160px] xl:max-w-[220px] truncate text-xs lg:text-sm font-extrabold tracking-wide text-emerald-700 dark:text-emerald-400 uppercase">
            {t.hello}, {userProfile.name}
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-[120px] max-w-sm hidden md:block">
        <div className="relative">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-9 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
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
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="px-2 sm:px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
        >
          <option value="uz">UZ</option>
          <option value="ru">RU</option>
          <option value="en">EN</option>
        </select>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold transition-colors"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
          <span className="hidden sm:inline">{darkMode ? t.dark : t.light}</span>
        </button>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold transition-colors"
          >
            <svg
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span className="hidden lg:inline">
              {t.notifications || "Bildirishnomalar"}
            </span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t.notifications || "Bildirishnomalar"}
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                  >
                    {t.markAllRead || "Barchasini o'qish"}
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-400">
                    {t.noNotifications || "Hozircha bildirishnomalar yo'q"}
                  </p>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onMarkAsRead(item);
                        setIsNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start gap-3 ${
                        !item.read ? "bg-emerald-50/40 dark:bg-emerald-950/20" : ""
                      }`}
                    >
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                          !item.read ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-400">{item.time}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate("landing")}
          title="Qaytish"
          className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
        >
          <span>←</span>
          <span className="hidden sm:inline">Qaytish</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          title="Chiqish"
          className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-600 dark:bg-rose-900/30 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
        >
          <span>Chiqish</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;

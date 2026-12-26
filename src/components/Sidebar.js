import React from "react";

function Sidebar({
  t,
  userProfile,
  isOpen,
  activePage,
  onNavigate,
  savedCount,
}) {
  const menuItems = [
    { id: "home", label: t?.home || "Bosh sahifa", icon: "🏠" },
    { id: "categories", label: t?.categories || "Kategoriyalar", icon: "🗂️" },
    {
      id: "saved",
      label: t?.saved || "Saqlanganlar",
      icon: "🔖",
      badge: savedCount,
    },
    { id: "detail", label: t?.article || "Maqola", icon: "📄" },
    { id: "settings", label: t?.settings || "Sozlamalar", icon: "⚙️" },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col ${
        isOpen ? "w-64" : "w-20"
      }`}
    >
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
        <div
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3 cursor-pointer overflow-hidden"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-extrabold shrink-0">
            PN
          </div>
          {isOpen && (
            <span className="font-extrabold text-lg text-slate-900 dark:text-white whitespace-nowrap">
              Platform<span className="text-emerald-600">News</span>
            </span>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {userProfile?.name || "Avaz"}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {userProfile?.role || "O'quvchi"}
          </p>
        </div>
      )}

      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={!isOpen ? item.label : ""}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                isActive
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-base shrink-0">{item.icon}</span>
                {isOpen && <span className="truncate">{item.label}</span>}
              </div>

              {isOpen && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 text-xs rounded-full font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;

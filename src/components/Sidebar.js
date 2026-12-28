import React from "react";

function Sidebar({
  t,
  userProfile,
  isOpen,
  onClose,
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

  const handleItemClick = (id) => {
    onNavigate(id);
    if (window.innerWidth < 1024 && onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col w-64 ${
          isOpen
            ? "translate-x-0 lg:w-64"
            : "-translate-x-full lg:translate-x-0 lg:w-20"
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div
            onClick={() => handleItemClick("home")}
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-extrabold shrink-0">
              PN
            </div>
            <span
              className={`font-extrabold text-lg text-slate-900 dark:text-white whitespace-nowrap ${
                isOpen ? "block" : "lg:hidden"
              }`}
            >
              Platform<span className="text-emerald-600">News</span>
            </span>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 text-xl"
            aria-label="Close Sidebar"
          >
            ×
          </button>
        </div>

        <div
          className={`px-5 py-4 border-b border-slate-100 dark:border-slate-800 ${
            isOpen ? "block" : "lg:hidden"
          }`}
        >
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {userProfile?.name || "Avaz"}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {userProfile?.role || "O'quvchi"}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                title={!isOpen ? item.label : ""}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-base shrink-0">{item.icon}</span>
                  <span
                    className={`truncate ${isOpen ? "block" : "lg:hidden"}`}
                  >
                    {item.label}
                  </span>
                </div>

                {item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-bold ${
                      isOpen ? "inline-flex" : "lg:hidden"
                    } ${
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
    </>
  );
}

export default Sidebar;

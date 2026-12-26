import React, { useState } from "react";

function Settings({
  t,
  lang,
  setLang,
  darkMode,
  setDarkMode,
  fontSize,
  setFontSize,
  userProfile,
  setUserProfile,
  onClearHistory,
  onClearSaved,
  showToast,
}) {
  const [name, setName] = useState(userProfile.name);
  const [role, setRole] = useState(userProfile.role);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const trimmedName = name.trim() || "Avaz";
    const trimmedRole = role.trim() || "O'quvchi";
    setUserProfile({ name: trimmedName, role: trimmedRole });
    showToast(t.toastProfileSaved);
  };

  const languages = [
    { code: "uz", label: "O'zbekcha", short: "UZ" },
    { code: "ru", label: "Русский", short: "RU" },
    { code: "en", label: "English", short: "EN" },
  ];

  const fontSizes = [
    { id: "sm", label: t.small },
    { id: "base", label: t.medium },
    { id: "lg", label: t.large },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          {t.settings}
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
          {t.settingsTitle}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.settingsSub}
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-5"
      >
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {t.profileSection}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {t.nameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {t.roleLabel}
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/25 transition-all active:scale-95"
        >
          {t.saveProfile}
        </button>
      </form>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {t.languageSection}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {languages.map((item) => {
            const isActive = lang === item.code;
            return (
              <button
                key={item.code}
                onClick={() => setLang(item.code)}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  isActive
                    ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25"
                    : "bg-slate-50 dark:bg-slate-800/60 border-transparent hover:border-emerald-300 dark:hover:border-slate-700 text-slate-900 dark:text-white"
                }`}
              >
                <span className="text-sm font-bold">{item.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-lg text-xs font-extrabold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {item.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {t.appearanceSection}
        </h2>

        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t.themeLabel}
          </span>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-12 h-7 rounded-full transition-colors p-1 ${
              darkMode ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                darkMode ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="space-y-2.5">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t.fontSizeLabel}
          </span>
          <div className="grid grid-cols-3 gap-3">
            {fontSizes.map((item) => {
              const isActive = fontSize === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setFontSize(item.id)}
                  className={`py-2.5 rounded-2xl text-sm font-bold border transition-all ${
                    isActive
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800/60 border-transparent hover:border-emerald-300 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {t.dataSection}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onClearHistory}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 text-slate-700 dark:text-slate-300 text-sm font-semibold transition-colors"
          >
            {t.clearHistory}
          </button>
          <button
            onClick={onClearSaved}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 text-slate-700 dark:text-slate-300 text-sm font-semibold transition-colors"
          >
            {t.clearSaved}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;

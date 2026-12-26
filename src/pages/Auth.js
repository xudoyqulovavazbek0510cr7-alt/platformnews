import React, { useState, useEffect } from "react";

// Parolni SHA-256 bilan shifrlash
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function Auth({ initialMode = "login", onAuthSuccess, onBack, showToast }) {
  const [mode, setMode] = useState(initialMode); // "login" | "register"
  const [name, setName] = useState("");
  const [login, setLogin] = useState(
    () => localStorage.getItem("news_last_login") || ""
  );
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockTime, setLockTime] = useState(0);

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  useEffect(() => {
    if (lockTime <= 0) return;
    const timer = setInterval(() => {
      setLockTime((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockTime]);

  const isAdminCreds = (inputLogin, inputPassword) => {
    const envLogin = process.env.REACT_APP_ADMIN_LOGIN || "";
    const envPassword = process.env.REACT_APP_ADMIN_PASSWORD || "";
    if (!envLogin || !envPassword) return false;
    return inputLogin.trim() === envLogin && inputPassword === envPassword;
  };

  const getUsers = () => {
    const stored = localStorage.getItem("news_platform_users");
    return stored ? JSON.parse(stored) : [];
  };

  const handleFailedAttempt = (msg) => {
    const next = attempts + 1;
    setAttempts(next);
    if (next >= 5) {
      setLockTime(30);
      setAttempts(0);
      setError("Juda ko'p noto'g'ri urinish. 30 soniya kuting.");
    } else {
      setError(`${msg} (${5 - next} ta urinish qoldi)`);
    }
  };

  const handleToggleMode = () => {
    if (lockTime > 0) return;
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockTime > 0) return;
    setError("");

    const cleanLogin = login.trim();
    if (!cleanLogin || !password) {
      setError("Barcha maydonlarni to'ldiring.");
      return;
    }

    // 1. Admin login-paroli kiritilgan bo'lsa — to'g'ridan-to'g'ri Admin Panelga o'tish
    if (isAdminCreds(cleanLogin, password)) {
      sessionStorage.setItem("news_admin_auth", "true");
      onAuthSuccess({
        name: "Admin",
        login: cleanLogin,
        role: "Admin",
        isAdmin: true,
      });
      showToast("Admin sifatida muvaffaqiyatli kirdingiz!");
      return;
    }

    const users = getUsers();
    const envAdminLogin = process.env.REACT_APP_ADMIN_LOGIN || "";

    // 2. RO'YXATDAN O'TISH
    if (mode === "register") {
      if (password.length < 6) {
        setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
        return;
      }

      if (envAdminLogin && cleanLogin === envAdminLogin) {
        setError("Bu login band. Boshqa login tanlang.");
        return;
      }

      const exists = users.some((u) => u.login === cleanLogin);
      if (exists) {
        setError("Bu login allaqachon ro'yxatdan o'tgan.");
        return;
      }

      const passwordHash = await hashPassword(password);
      const newUser = {
        id: Date.now(),
        name: name.trim() || cleanLogin,
        login: cleanLogin,
        passwordHash,
        role: "O'quvchi",
      };

      localStorage.setItem(
        "news_platform_users",
        JSON.stringify([...users, newUser])
      );

      onAuthSuccess({
        name: newUser.name,
        login: newUser.login,
        role: newUser.role,
        isAdmin: false,
      });
      showToast("Ro'yxatdan muvaffaqiyatli o'tdingiz!");
      return;
    }

    // 3. KIRISH (Oddiy foydalanuvchi)
    const passwordHash = await hashPassword(password);
    const foundUser = users.find(
      (u) => u.login === cleanLogin && u.passwordHash === passwordHash
    );

    if (!foundUser) {
      handleFailedAttempt("Login yoki parol noto'g'ri!");
      return;
    }

    if (foundUser.blocked) {
      setError("Sizning hisobingiz administrator tomonidan bloklangan.");
      return;
    }

    setAttempts(0);
    if (rememberMe) {
      localStorage.setItem("news_last_login", cleanLogin);
    } else {
      localStorage.removeItem("news_last_login");
    }

    onAuthSuccess({
      name: foundUser.name,
      login: foundUser.login,
      role: foundUser.role,
      isAdmin: false,
    });
    showToast(`Xush kelibsiz, ${foundUser.name}!`);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#ebf0f5] flex items-center justify-center p-6 select-none">
      {/* Decorative soft neumorphic background circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[10%] left-[4%] w-40 h-40 sm:w-52 sm:h-52 rounded-full bg-[#ebf0f5]"
        style={{
          boxShadow: "14px 14px 28px #cfd7e3, -14px -14px 28px #ffffff",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] right-[14%] w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#ebf0f5]"
        style={{
          boxShadow: "8px 8px 18px #cfd7e3, -8px -8px 18px #ffffff",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[6%] right-[4%] w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-[#ebf0f5]"
        style={{
          boxShadow: "16px 16px 32px #cfd7e3, -16px -16px 32px #ffffff",
        }}
      />

      {/* Back button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="fixed top-6 left-6 z-20 px-4 py-2 rounded-full bg-[#ebf0f5] text-slate-600 hover:text-emerald-600 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
          style={{
            boxShadow: "6px 6px 12px #cfd7e3, -6px -6px 12px #ffffff",
          }}
        >
          <span>←</span>
          <span>Orqaga</span>
        </button>
      )}

      {/* Main Neumorphic Auth Card */}
      <div
        className="relative z-10 w-full max-w-[390px] rounded-[34px] bg-[#ebf0f5] px-8 sm:px-10 py-10 space-y-6"
        style={{
          boxShadow: "18px 18px 36px #cbd4e1, -18px -18px 36px #ffffff",
        }}
      >
        {/* Top raised lock / user-plus circle icon */}
        <div className="flex flex-col items-center space-y-4">
          <div
            className="w-20 h-20 rounded-full bg-[#ebf0f5] flex items-center justify-center text-emerald-600"
            style={{
              boxShadow: "8px 8px 18px #cbd4e1, -8px -8px 18px #ffffff",
            }}
          >
            {mode === "login" ? (
              <svg
                className="w-8 h-8"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Zm3 8.73V17a1 1 0 1 1-2 0v-1.27a1.5 1.5 0 1 1 2 0Z" />
              </svg>
            ) : (
              <svg
                className="w-8 h-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            )}
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-[26px] font-extrabold tracking-[-0.3px] text-slate-900">
              {mode === "login" ? "Xush kelibsiz" : "Ro'yxatdan o'tish"}
            </h1>
            <p className="text-[13px] font-medium text-slate-500">
              {mode === "login"
                ? "PlatformNews hisobingizga kiring"
                : "Yangi hisob yaratish uchun ma'lumotlarni kiriting"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ismingiz (admin uchun ixtiyoriy)"
              className="w-full px-5 py-3.5 rounded-2xl bg-[#ebf0f5] text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
              style={{
                boxShadow:
                  "inset 5px 5px 10px #cfd7e3, inset -5px -5px 10px #ffffff",
              }}
            />
          )}

          <input
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="Login yoki Email"
            autoComplete="username"
            disabled={lockTime > 0}
            required
            className="w-full px-5 py-3.5 rounded-2xl bg-[#ebf0f5] text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 transition"
            style={{
              boxShadow:
                "inset 5px 5px 10px #cfd7e3, inset -5px -5px 10px #ffffff",
            }}
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parol"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              disabled={lockTime > 0}
              required
              className="w-full px-5 py-3.5 pr-12 rounded-2xl bg-[#ebf0f5] text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 transition"
              style={{
                boxShadow:
                  "inset 5px 5px 10px #cfd7e3, inset -5px -5px 10px #ffffff",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rish"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-600 transition"
            >
              {showPassword ? (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {mode === "login" && (
            <div className="flex items-center justify-between px-1 pt-0.5 text-[12px]">
              <label className="flex items-center gap-2 text-slate-500 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
                />
                <span>Eslab qolish</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  showToast &&
                  showToast("Parolni tiklash uchun admin bilan bog'laning.")
                }
                className="font-semibold text-emerald-600 hover:text-emerald-700 transition"
              >
                Parolni unutdingizmi?
              </button>
            </div>
          )}

          {error && (
            <p
              className="text-xs font-semibold text-rose-600 bg-[#ebf0f5] px-4 py-3 rounded-2xl"
              style={{
                boxShadow:
                  "inset 3px 3px 7px #cfd7e3, inset -3px -3px 7px #ffffff",
              }}
            >
              {lockTime > 0
                ? `Bloklandi. ${lockTime} soniyadan keyin urinib ko'ring.`
                : error}
            </p>
          )}

          <button
            type="submit"
            disabled={lockTime > 0}
            className="w-full py-3.5 mt-2 rounded-2xl bg-[#ebf0f5] hover:bg-emerald-600 text-emerald-600 hover:text-white font-extrabold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50"
            style={{
              boxShadow: "7px 7px 14px #cbd4e1, -7px -7px 14px #ffffff",
            }}
          >
            {lockTime > 0
              ? `Kuting (${lockTime}s)`
              : mode === "login"
              ? "Kirish"
              : "Ro'yxatdan o'tish"}
          </button>
        </form>

        {/* Bottom toggle row with raised circular '+' button */}
        <div className="flex items-center justify-center gap-3.5 pt-2">
          <span className="text-[12.5px] font-medium text-slate-500">
            {mode === "login"
              ? "Hisobingiz yo'qmi?"
              : "Allaqachon hisobingiz bormi?"}
          </span>
          <button
            type="button"
            onClick={handleToggleMode}
            disabled={lockTime > 0}
            aria-label={
              mode === "login" ? "Ro'yxatdan o'tish" : "Kirishga qaytish"
            }
            title={
              mode === "login" ? "Ro'yxatdan o'tish" : "Kirishga qaytish"
            }
            className="w-10 h-10 rounded-full bg-[#ebf0f5] text-emerald-600 hover:text-white hover:bg-emerald-600 flex items-center justify-center font-bold text-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#ebf0f5] disabled:hover:text-emerald-600"
            style={{
              boxShadow: "5px 5px 10px #cbd4e1, -5px -5px 10px #ffffff",
            }}
          >
            <span
              className={`transition-transform duration-300 leading-none ${
                mode === "register" ? "rotate-45" : ""
              }`}
            >
              +
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;

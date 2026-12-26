import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const LANDING_TEXT = {
  uz: {
    login: "Kirish",
    register: "Ro'yxatdan o'tish",
    langLabel: "Tilni almashtirish",
  },
  ru: {
    login: "Войти",
    register: "Регистрация",
    langLabel: "Сменить язык",
  },
  en: {
    login: "Sign in",
    register: "Sign up",
    langLabel: "Switch language",
  },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGlow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

let activeCardRects = null;

function drawSnowMound(ctx, x, y, w, amount) {
  const pad = 10;
  const sx = x + pad;
  const ex = x + w - pad;
  const span = ex - sx;
  if (span < 40 || amount <= 0.01) return;

  const hMax = Math.min(18, (8 + span * 0.025) * amount);
  const bumps = Math.max(3, Math.floor(span / 52));

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sx, y + 3);
  for (let i = 0; i <= bumps; i++) {
    const t = i / bumps;
    const bx = sx + t * span;
    const env = Math.sin(t * Math.PI);
    const wave = (Math.sin(i * 2.3 + x * 0.05) * 0.28 + 0.72) * hMax * env;
    const by = y - wave;
    if (i === 0) {
      ctx.lineTo(bx, by);
    } else {
      const prevT = (i - 1) / bumps;
      const midX = sx + ((prevT + t) / 2) * span;
      ctx.quadraticCurveTo(midX, by - hMax * 0.28 * env, bx, by);
    }
  }
  ctx.lineTo(ex, y + 3);
  ctx.closePath();

  const grad = ctx.createLinearGradient(x, y - hMax - 4, x, y + 4);
  grad.addColorStop(0, "rgba(239, 246, 255, 0.98)");
  grad.addColorStop(0.55, "rgba(191, 219, 254, 0.92)");
  grad.addColorStop(1, "rgba(147, 197, 253, 0.72)");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = "rgba(147, 197, 253, 0.8)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tiny powdery snowball highlights on top of the mound
  const dotCount = Math.max(2, Math.floor(span / 75));
  for (let d = 0; d < dotCount; d++) {
    const dt = (d + 0.5) / dotCount;
    const dx = sx + dt * span;
    const dy = y - Math.sin(dt * Math.PI) * hMax * 0.65;
    ctx.beginPath();
    ctx.arc(dx, dy, Math.max(1.2, 2.2 * amount), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.fill();
  }
  ctx.restore();
}

function drawLightCard(ctx, x, y, w, h, borderColor = "rgba(15, 23, 42, 0.08)") {
  if (activeCardRects) {
    activeCardRects.push({ x, y, w, h });
  }

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.07)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, x, y, w, h, 22);
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.fill();
  ctx.restore();

  roundRect(ctx, x, y, w, h, 22);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function createSlideTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  const cardRects = [];
  activeCardRects = cardRects;

  // Crisp light background with subtle slate/emerald tint
  const bg = ctx.createLinearGradient(0, 0, 1280, 760);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(0.55, "#f8fafc");
  bg.addColorStop(1, "#ecfdf5");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 760);

  // Outer card border so each slide has a clean editorial frame
  ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 1278, 758);

  if (type === "hero") {
    drawGlow(ctx, 640, 690, 540, "rgba(16, 185, 129, 0.22)");
    drawGlow(ctx, 240, 180, 340, "rgba(14, 165, 233, 0.14)");

    // Mini header inside slide
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(78, 56, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Inter, sans-serif";
    ctx.fillText("PN", 69, 60);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px Inter, sans-serif";
    ctx.fillText("PlatformNews", 104, 63);

    ctx.fillStyle = "#64748b";
    ctx.font = "500 15px Inter, sans-serif";
    ctx.fillText(
      "Bosh sahifa     Kategoriyalar     Saqlanganlar     Maqolalar     Sozlamalar",
      360,
      61
    );

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 66px Inter, sans-serif";
    ctx.fillText("Axborotni", 64, 205);
    ctx.fillStyle = "#059669";
    ctx.fillText("Soddalashtiring", 64, 282);

    ctx.fillStyle = "#475569";
    ctx.font = "19px Inter, sans-serif";
    ctx.fillText("Tezkor, ishonchli va qulay yangiliklar portali.", 64, 332);

    ctx.fillStyle = "#334155";
    ctx.font = "16px Inter, sans-serif";
    ctx.fillText("O'zbekiston va jahon yangiliklarini", 760, 165);
    ctx.fillText("7 ta asosiy yo'nalishda, 3 tilda va", 760, 190);
    ctx.fillText("real vaqt rejimida kuzatib boring.", 760, 215);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 46px Inter, sans-serif";
    ctx.fillText("24/7", 760, 295);
    ctx.fillText("50K+", 950, 295);
    ctx.fillStyle = "#64748b";
    ctx.font = "15px Inter, sans-serif";
    ctx.fillText("Jonli yangilanish", 760, 322);
    ctx.fillText("Faol o'quvchilar", 950, 322);

    const arcGrad = ctx.createRadialGradient(640, 820, 180, 640, 820, 560);
    arcGrad.addColorStop(0, "rgba(16, 185, 129, 0.32)");
    arcGrad.addColorStop(0.55, "rgba(5, 150, 105, 0.14)");
    arcGrad.addColorStop(1, "rgba(5, 150, 105, 0)");
    ctx.fillStyle = arcGrad;
    ctx.beginPath();
    ctx.arc(640, 820, 500, Math.PI, 0);
    ctx.fill();

    drawLightCard(ctx, 80, 480, 330, 210, "rgba(16, 185, 129, 0.25)");
    ctx.fillStyle = "#059669";
    ctx.font = "bold 28px Inter, sans-serif";
    ctx.fillText("98.4%", 110, 532);
    ctx.fillStyle = "#64748b";
    ctx.font = "14px Inter, sans-serif";
    ctx.fillText("Manba ishonchliligi", 110, 558);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(110, 650);
    ctx.bezierCurveTo(170, 575, 240, 655, 380, 555);
    ctx.stroke();

    drawLightCard(ctx, 450, 440, 380, 250, "rgba(16, 185, 129, 0.25)");
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 40px Inter, sans-serif";
    ctx.fillText("1.2K+", 485, 505);
    ctx.fillStyle = "#64748b";
    ctx.font = "14px Inter, sans-serif";
    ctx.fillText("Haftalik maqolalar oqimi", 485, 530);
    ctx.fillStyle = "#10b981";
    for (let i = 0; i < 8; i++) {
      const bh = 36 + ((i * 29) % 80);
      roundRect(ctx, 485 + i * 38, 655 - bh, 22, bh, 6);
      ctx.fill();
    }

    drawLightCard(ctx, 870, 480, 330, 210, "rgba(16, 185, 129, 0.25)");
    ctx.fillStyle = "#64748b";
    ctx.font = "16px Inter, sans-serif";
    ctx.fillText("Asosiy bo'limlar", 900, 530);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 38px Inter, sans-serif";
    ctx.fillText("7 ta rukn", 900, 585);
    ctx.fillStyle = "#059669";
    ctx.font = "600 15px Inter, sans-serif";
    ctx.fillText("UZ • RU • EN tillarida", 900, 625);
  } else if (type === "about") {
    drawGlow(ctx, 640, 120, 450, "rgba(16, 185, 129, 0.18)");
    drawGlow(ctx, 640, 620, 400, "rgba(56, 189, 248, 0.14)");

    ctx.textAlign = "center";
    ctx.fillStyle = "#059669";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("LOYIHA HAQIDA", 640, 105);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 52px Inter, sans-serif";
    ctx.fillText("PlatformNews imkoniyatlari", 640, 170);
    ctx.fillStyle = "#475569";
    ctx.font = "17px Inter, sans-serif";
    ctx.fillText(
      "Platforma foydalanuvchilarga eng so'nggi xabarlarni tezkor o'qish, saqlash,",
      640,
      215
    );
    ctx.fillText(
      "kategoriyalar bo'yicha saralash va fikr almashish imkonini beradi.",
      640,
      242
    );
    ctx.textAlign = "left";

    const cards = [
      {
        x: 110,
        title: "Asosiy imkoniyatlar",
        bullets: [
          "• Real vaqt yangiliklar lentasi",
          "• 7 ta yo'nalish bo'yicha saralash",
          "• Maqolalarni saqlash va tarix",
          "• O'zbek, Rus va Ingliz tillari",
          "• Qulay Light & Dark o'qish rejimi",
        ],
      },
      {
        x: 660,
        title: "Foydalanuvchi rollari",
        bullets: [
          "• O'quvchi — shaxsiy lenta va saqlanganlar",
          "• Tadqiqotchi — tezkor qidiruv va tahlil",
          "• Hamjamiyat — izohlar va muhokamalar",
          "• Moderator — sifat va kontent nazorati",
        ],
      },
    ];

    cards.forEach((c) => {
      drawLightCard(ctx, c.x, 300, 510, 360);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 28px Inter, sans-serif";
      ctx.fillText(c.title, c.x + 36, 360);

      ctx.fillStyle = "#334155";
      ctx.font = "18px Inter, sans-serif";
      c.bullets.forEach((b, i) => {
        ctx.fillText(b, c.x + 36, 420 + i * 44);
      });
    });
  } else if (type === "profile") {
    drawGlow(ctx, 260, 380, 420, "rgba(16, 185, 129, 0.2)");
    drawGlow(ctx, 1020, 480, 380, "rgba(99, 102, 241, 0.14)");

    ctx.fillStyle = "#059669";
    ctx.font = "bold 22px Inter, sans-serif";
    ctx.fillText("PlatformNews", 70, 90);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 54px Inter, sans-serif";
    ctx.fillText("Shaxsiy", 70, 210);
    ctx.fillStyle = "#059669";
    ctx.fillText("profilingiz", 70, 275);

    ctx.fillStyle = "#475569";
    ctx.font = "18px Inter, sans-serif";
    ctx.fillText("Saqlangan maqolalar, o'qish tarixi va", 70, 335);
    ctx.fillText("shrift hamda til sozlamalari bir joyda.", 70, 365);

    drawLightCard(ctx, 520, 140, 680, 490);
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(600, 225, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Inter, sans-serif";
    ctx.fillText("PN", 582, 234);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px Inter, sans-serif";
    ctx.fillText("O'quvchi Profili", 660, 220);
    ctx.fillStyle = "#64748b";
    ctx.font = "16px Inter, sans-serif";
    ctx.fillText("Shaxsiy lenta • Bildirishnomalar yoqilgan", 660, 250);

    const stats = [
      { label: "Saqlanganlar", val: "24 ta", x: 560 },
      { label: "O'qilganlar", val: "148 ta", x: 775 },
      { label: "Izohlar", val: "19 ta", x: 990 },
    ];
    stats.forEach((s) => {
      drawLightCard(ctx, s.x, 310, 190, 125, "rgba(15, 23, 42, 0.08)");
      ctx.fillStyle = "#64748b";
      ctx.font = "15px Inter, sans-serif";
      ctx.fillText(s.label, s.x + 22, 350);
      ctx.fillStyle = "#059669";
      ctx.font = "bold 30px Inter, sans-serif";
      ctx.fillText(s.val, s.x + 22, 398);
    });

    drawLightCard(ctx, 560, 465, 620, 125, "rgba(15, 23, 42, 0.08)");
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px Inter, sans-serif";
    ctx.fillText("Haftalik o'qish faolligi", 590, 505);
    ctx.fillStyle = "#10b981";
    roundRect(ctx, 590, 530, 420, 18, 9);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    roundRect(ctx, 1018, 530, 130, 18, 9);
    ctx.fill();
  } else if (type === "news") {
    drawGlow(ctx, 640, 140, 480, "rgba(16, 185, 129, 0.16)");
    drawGlow(ctx, 220, 580, 360, "rgba(14, 165, 233, 0.14)");

    ctx.fillStyle = "#059669";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("KUN YANGILIKLARI", 80, 95);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 48px Inter, sans-serif";
    ctx.fillText("Eng dolzarb xabarlar", 80, 155);

    const cats = ["Barchasi", "Texnologiya", "Iqtisodiyot", "Sport", "IT & Ta'lim", "Dunyo"];
    let cx = 80;
    cats.forEach((cat, idx) => {
      const w = cat.length * 12 + 38;
      roundRect(ctx, cx, 190, w, 40, 20);
      ctx.fillStyle = idx === 0 ? "#059669" : "#e2e8f0";
      ctx.fill();
      ctx.fillStyle = idx === 0 ? "#ffffff" : "#334155";
      ctx.font = "600 15px Inter, sans-serif";
      ctx.fillText(cat, cx + 19, 215);
      cx += w + 14;
    });

    const cards = [
      {
        tag: "Texnologiya",
        title: "Sun'iy intellekt va yangi",
        sub: "axborot davri boshlanmoqda",
        meta: "10 daqiqa oldin • 4 daq",
        x: 80,
      },
      {
        tag: "Iqtisodiyot",
        title: "Yashil energetika va eko",
        sub: "loyihalarga investitsiya oshdi",
        meta: "1 soat oldin • 5 daq",
        x: 465,
      },
      {
        tag: "IT & Ta'lim",
        title: "Yosh dasturchilar uchun",
        sub: "yangi grant dasturlari e'lon qilindi",
        meta: "2 soat oldin • 3 daq",
        x: 850,
      },
    ];

    cards.forEach((item) => {
      drawLightCard(ctx, item.x, 275, 350, 390);
      roundRect(ctx, item.x + 24, 300, 302, 165, 14);
      const imgGrad = ctx.createLinearGradient(item.x + 24, 300, item.x + 326, 465);
      imgGrad.addColorStop(0, "rgba(16, 185, 129, 0.25)");
      imgGrad.addColorStop(1, "rgba(14, 165, 233, 0.22)");
      ctx.fillStyle = imgGrad;
      ctx.fill();

      ctx.fillStyle = "#059669";
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.fillText(item.tag.toUpperCase(), item.x + 24, 505);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 22px Inter, sans-serif";
      ctx.fillText(item.title, item.x + 24, 545);
      ctx.fillText(item.sub, item.x + 24, 575);

      ctx.fillStyle = "#64748b";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText(item.meta, item.x + 24, 630);
    });
  } else if (type === "categories") {
    drawGlow(ctx, 920, 220, 420, "rgba(16, 185, 129, 0.16)");
    drawGlow(ctx, 320, 560, 400, "rgba(59, 130, 246, 0.14)");

    ctx.fillStyle = "#059669";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("AQLLI QIDIRUV", 80, 95);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 48px Inter, sans-serif";
    ctx.fillText("Kategoriyalar va Tahlil", 80, 155);

    drawLightCard(ctx, 80, 200, 1120, 68, "rgba(15, 23, 42, 0.1)");
    ctx.fillStyle = "#64748b";
    ctx.font = "18px Inter, sans-serif";
    ctx.fillText("🔍   Yangiliklar, mavzular yoki kalit so'zlarni qidiring...", 112, 240);

    const topics = [
      { name: "Siyosat", pct: "84%", color: "#0284c7" },
      { name: "Texnologiya", pct: "92%", color: "#059669" },
      { name: "Iqtisodiyot", pct: "76%", color: "#7c3aed" },
      { name: "Sport", pct: "88%", color: "#d97706" },
    ];
    topics.forEach((tp, idx) => {
      const y = 315 + idx * 92;
      drawLightCard(ctx, 80, y, 640, 74);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 20px Inter, sans-serif";
      ctx.fillText(tp.name, 110, y + 44);
      ctx.fillStyle = tp.color;
      ctx.fillText(tp.pct, 635, y + 44);
    });

    drawLightCard(ctx, 760, 315, 440, 350);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px Inter, sans-serif";
    ctx.fillText("Ko'p o'qilgan mavzular", 795, 368);
    ctx.fillStyle = "#334155";
    ctx.font = "16px Inter, sans-serif";
    [
      "#1  Sun'iy intellekt yangiliklari",
      "#2  Yashil texnologiyalar",
      "#3  IT Park va grantlar",
      "#4  Jahon iqtisodiyoti",
      "#5  Sport sharhlari",
    ].forEach((line, idx) => {
      ctx.fillText(line, 795, 425 + idx * 44);
    });
  } else if (type === "inside") {
    drawGlow(ctx, 320, 220, 440, "rgba(16, 185, 129, 0.16)");
    drawGlow(ctx, 980, 560, 380, "rgba(56, 189, 248, 0.14)");

    ctx.fillStyle = "#059669";
    ctx.font = "700 17px Inter, sans-serif";
    ctx.fillText("LOYIHA ICHKI KO'RINISHI", 80, 72);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 40px Inter, sans-serif";
    ctx.fillText("PlatformNews boshqaruv paneli", 80, 118);

    // Drawn mini app window frame
    drawLightCard(ctx, 80, 148, 1120, 540, "rgba(15, 23, 42, 0.12)");

    // Window left sidebar
    roundRect(ctx, 96, 164, 215, 508, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.06)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(130, 204, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px Inter, sans-serif";
    ctx.fillText("PN", 121, 209);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 17px Inter, sans-serif";
    ctx.fillText("PlatformNews", 156, 210);

    const navItems = [
      { label: "Bosh sahifa", active: true },
      { label: "Kategoriyalar", active: false },
      { label: "Saqlanganlar (24)", active: false },
      { label: "Maqolalar", active: false },
      { label: "Sozlamalar", active: false },
      { label: "Admin Panel", active: false },
    ];
    navItems.forEach((item, i) => {
      const ny = 250 + i * 52;
      if (item.active) {
        roundRect(ctx, 110, ny, 186, 40, 10);
        ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
        ctx.fill();
      }
      ctx.fillStyle = item.active ? "#059669" : "#475569";
      ctx.font = item.active ? "700 15px Inter, sans-serif" : "500 15px Inter, sans-serif";
      ctx.fillText(item.label, 128, ny + 26);
    });

    // Top mini navbar inside window
    roundRect(ctx, 332, 164, 850, 56, 14);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.font = "15px Inter, sans-serif";
    ctx.fillText("🔍   Yangiliklarni qidirish...", 354, 198);
    roundRect(ctx, 995, 178, 72, 28, 14);
    ctx.fillStyle = "#e2e8f0";
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText("UZ | RU", 1009, 196);
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(1148, 192, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Inter, sans-serif";
    ctx.fillText("A", 1143, 196);

    // Main featured article box
    roundRect(ctx, 332, 240, 540, 220, 18);
    const featGrad = ctx.createLinearGradient(332, 240, 872, 460);
    featGrad.addColorStop(0, "#064e3b");
    featGrad.addColorStop(1, "#0f766e");
    ctx.fillStyle = featGrad;
    ctx.fill();
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText("KUN YANGILIGI", 360, 284);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Inter, sans-serif";
    ctx.fillText("Sun'iy intellekt va yangi", 360, 326);
    ctx.fillText("axborot davri boshlanmoqda", 360, 360);
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "14px Inter, sans-serif";
    ctx.fillText("24 Dekabr • 1,240 ko'rish • 4 daq o'qish", 360, 424);

    // Right sidebar mini widgets
    drawLightCard(ctx, 892, 240, 290, 220);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px Inter, sans-serif";
    ctx.fillText("Tezkor statistika", 916, 278);
    [
      { label: "Bugungi xabarlar", val: "48 ta", y: 318 },
      { label: "Saqlangan maqola", val: "24 ta", y: 368 },
      { label: "Yangi izohlar", val: "19 ta", y: 418 },
    ].forEach((st) => {
      ctx.fillStyle = "#64748b";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText(st.label, 916, st.y);
      ctx.fillStyle = "#059669";
      ctx.font = "bold 16px Inter, sans-serif";
      ctx.fillText(st.val, 1106, st.y);
    });

    // Bottom 3 mini cards inside window
    [
      { x: 332, tag: "TEXNOLOGIYA", title: "Yangi AI yordamchilar" },
      { x: 622, tag: "IQTISODIYOT", title: "Yashil energiya o'sishi" },
      { x: 912, tag: "SPORT", title: "Superliga yakunlari" },
    ].forEach((mc) => {
      drawLightCard(ctx, mc.x, 480, 270, 185, "rgba(15, 23, 42, 0.08)");
      roundRect(ctx, mc.x + 16, 496, 238, 86, 12);
      ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
      ctx.fill();
      ctx.fillStyle = "#059669";
      ctx.font = "700 11px Inter, sans-serif";
      ctx.fillText(mc.tag, mc.x + 18, 608);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px Inter, sans-serif";
      ctx.fillText(mc.title, mc.x + 18, 636);
    });
  } else if (type === "ads") {
    drawGlow(ctx, 220, 160, 420, "rgba(245, 158, 11, 0.14)");
    drawGlow(ctx, 980, 560, 420, "rgba(16, 185, 129, 0.18)");

    ctx.fillStyle = "#d97706";
    ctx.font = "700 17px Inter, sans-serif";
    ctx.fillText("REKLAMA VA HAMKORLIK", 80, 82);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 46px Inter, sans-serif";
    ctx.fillText("Brendingizni minglab", 80, 136);
    ctx.fillStyle = "#059669";
    ctx.fillText("o'quvchilarga yetkazing", 80, 188);

    // Top stats badges
    [
      { label: "Oylik ko'rishlar", val: "120K+", x: 80 },
      { label: "O'rtacha CTR", val: "4.8%", x: 340 },
      { label: "Hamkor brendlar", val: "35+", x: 600 },
    ].forEach((b) => {
      drawLightCard(ctx, b.x, 225, 235, 92, "rgba(16, 185, 129, 0.2)");
      ctx.fillStyle = "#64748b";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText(b.label, b.x + 22, 258);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 28px Inter, sans-serif";
      ctx.fillText(b.val, b.x + 22, 296);
    });

    // 3 Ad placement plans
    const plans = [
      {
        x: 80,
        title: "Bosh sahifa Banner",
        price: "Top o'rin",
        color: "#0284c7",
        items: ["• Ekranning eng yuqori qismi", "• Desktop va mobil moslashuv", "• Kunlik statistika hisoboti"],
      },
      {
        x: 465,
        title: "Native Maqola",
        price: "Eng ommabop",
        color: "#059669",
        items: ["• Lenta ichida tabiiy reklama", "• SEO va ijtimoiy tarmoqlar", "• Yuqori o'qilish ko'rsatkichi"],
      },
      {
        x: 850,
        title: "Premium Hamkor",
        price: "VIP paket",
        color: "#7c3aed",
        items: ["• Barcha bo'limlarda ko'rinish", "• Shaxsiy menejer yordami", "• Haftalik tahlil va hisobot"],
      },
    ];
    plans.forEach((p, idx) => {
      drawLightCard(
        ctx,
        p.x,
        355,
        350,
        320,
        idx === 1 ? "rgba(5, 150, 105, 0.45)" : "rgba(15, 23, 42, 0.08)"
      );
      roundRect(ctx, p.x + 24, 382, 130, 30, 15);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 13px Inter, sans-serif";
      ctx.fillText(p.price, p.x + 42, 402);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 24px Inter, sans-serif";
      ctx.fillText(p.title, p.x + 24, 456);

      ctx.fillStyle = "#334155";
      ctx.font = "16px Inter, sans-serif";
      p.items.forEach((line, i) => {
        ctx.fillText(line, p.x + 24, 510 + i * 44);
      });
    });
  } else if (type === "strategy") {
    drawGlow(ctx, 640, 120, 480, "rgba(16, 185, 129, 0.16)");
    drawGlow(ctx, 980, 560, 400, "rgba(99, 102, 241, 0.14)");

    ctx.fillStyle = "#059669";
    ctx.font = "700 17px Inter, sans-serif";
    ctx.fillText("RIVOJLANISH STRATEGIYASI", 80, 82);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 46px Inter, sans-serif";
    ctx.fillText("PlatformNews yo'l xaritasi", 80, 138);

    // 4-step timeline cards
    const steps = [
      { x: 80, num: "01", title: "Tezkor Portal", desc: "Real vaqt yangiliklar va 3 til" },
      { x: 370, num: "02", title: "AI Tavsiyalar", desc: "Qiziqishga mos aqlli lenta" },
      { x: 660, num: "03", title: "Mobil Ilova", desc: "iOS va Android bildirishnoma" },
      { x: 950, num: "04", title: "Global Media", desc: "Xalqaro hamkorlik va tahlil" },
    ];
    steps.forEach((st, idx) => {
      drawLightCard(ctx, st.x, 190, 260, 185);
      ctx.fillStyle = "#059669";
      ctx.font = "bold 30px Inter, sans-serif";
      ctx.fillText(st.num, st.x + 24, 244);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 20px Inter, sans-serif";
      ctx.fillText(st.title, st.x + 24, 288);
      ctx.fillStyle = "#475569";
      ctx.font = "15px Inter, sans-serif";
      ctx.fillText(st.desc, st.x + 24, 324);

      if (idx < steps.length - 1) {
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(st.x + 260, 282);
        ctx.lineTo(st.x + 290, 282);
        ctx.stroke();
      }
    });

    // Bottom growth chart card
    drawLightCard(ctx, 80, 415, 1130, 265);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px Inter, sans-serif";
    ctx.fillText("O'sish prognozi (2026–2027)", 116, 462);
    ctx.fillStyle = "#059669";
    ctx.font = "bold 22px Inter, sans-serif";
    ctx.fillText("+340% auditoriya o'sishi", 910, 462);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    [515, 570, 625].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(116, ly);
      ctx.lineTo(1168, ly);
      ctx.stroke();
    });

    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(120, 620);
    ctx.bezierCurveTo(360, 600, 560, 550, 780, 535);
    ctx.bezierCurveTo(960, 520, 1080, 495, 1165, 488);
    ctx.stroke();

    [
      { x: 120, y: 620, lbl: "Q1" },
      { x: 460, y: 582, lbl: "Q2" },
      { x: 800, y: 534, lbl: "Q3" },
      { x: 1165, y: 488, lbl: "Q4" },
    ].forEach((pt) => {
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.font = "600 14px Inter, sans-serif";
      ctx.fillText(pt.lbl, pt.x - 10, 656);
    });
  } else {
    drawGlow(ctx, 640, 380, 460, "rgba(16, 185, 129, 0.2)");

    ctx.textAlign = "center";
    ctx.fillStyle = "#059669";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("PLATFORMNEWS", 640, 110);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 62px Inter, sans-serif";
    ctx.fillText("Xabardorlik uchun", 640, 190);
    ctx.fillStyle = "#059669";
    ctx.fillText("to'g'ri yo'l", 640, 262);

    ctx.fillStyle = "#475569";
    ctx.font = "19px Inter, sans-serif";
    ctx.fillText(
      "Mavzularni tanlang, ishonchli xabarlarni o'qing va muhimlarini saqlang.",
      640,
      315
    );

    [105, 70, 36].forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(640, 470, r, 0, Math.PI * 2);
      ctx.strokeStyle = i === 2 ? "#059669" : "rgba(16, 185, 129, 0.45)";
      ctx.lineWidth = 8;
      ctx.stroke();
    });
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(640, 470, 13, 0, Math.PI * 2);
    ctx.fill();

    const steps = ["Mavzu tanlang", "Tezkor o'qing", "Saqlab qo'ying"];
    steps.forEach((s, idx) => {
      const sx = 290 + idx * 350;
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(sx, 635, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 20px Inter, sans-serif";
      ctx.fillText(s, sx, 685);
    });
    ctx.textAlign = "left";
  }

  activeCardRects = null;

  // Snapshot clean base slide so inner-card snow mounds can grow and be swept off smoothly
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = canvas.width;
  baseCanvas.height = canvas.height;
  const baseCtx = baseCanvas.getContext("2d");
  baseCtx.drawImage(canvas, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let currentAmount = 0;
  const redrawWithSnow = (amount) => {
    currentAmount = amount;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
    if (amount > 0.01) {
      cardRects.forEach((rect) => {
        drawSnowMound(ctx, rect.x, rect.y, rect.w, amount);
      });
    }
    texture.needsUpdate = true;
  };
  texture.userData.updateSnow = redrawWithSnow;

  if (type === "news") {
    const cardImages = [
      {
        x: 80,
        src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop",
      },
      {
        x: 465,
        src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop",
      },
      {
        x: 850,
        src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop",
      },
    ];

    cardImages.forEach(({ x, src }) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const boxX = x + 24;
        const boxY = 300;
        const boxW = 302;
        const boxH = 165;

        baseCtx.save();
        roundRect(baseCtx, boxX, boxY, boxW, boxH, 14);
        baseCtx.clip();

        // Cover-fit crop
        const imgRatio = img.width / img.height;
        const boxRatio = boxW / boxH;
        let drawW = boxW;
        let drawH = boxH;
        let drawX = boxX;
        let drawY = boxY;

        if (imgRatio > boxRatio) {
          drawW = boxH * imgRatio;
          drawX = boxX - (drawW - boxW) / 2;
        } else {
          drawH = boxW / imgRatio;
          drawY = boxY - (drawH - boxH) / 2;
        }

        baseCtx.drawImage(img, drawX, drawY, drawW, drawH);
        baseCtx.restore();
        redrawWithSnow(currentAmount);
      };
      img.src = src;
    });
  }

  return texture;
}

// Continuous arc-length conveyor belt that unfolds smoothly like a real ribbon (zero splitting/tearing)
const vertexShader = `
  uniform float uCurve;
  uniform float uBackAlpha;
  uniform float uOffsetY;
  uniform float uTotalH;
  varying vec2 vUv;
  varying float vFade;
  varying float vAlpha;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float halfTotal = uTotalH * 0.5;
    float capR = 1.50;
    float capArc = 3.14159265 * capR;
    float halfS = halfTotal * 0.5 - capArc * 0.5;

    float s = pos.y + uOffsetY;
    float absS = abs(s);
    float signS = s >= 0.0 ? 1.0 : -1.0;

    float cy;
    float cz;
    float nz;

    if (absS <= halfS) {
      // Straight front vertical face
      cy = s;
      cz = 0.0;
      nz = 1.0;
    } else if (absS <= halfS + capArc) {
      // Smoothly unfolding cap arc
      float t = (absS - halfS) / capR;
      float a = t * uCurve;
      if (uCurve > 0.001) {
        float rEff = capR / uCurve;
        cy = signS * (halfS + sin(a) * rEff);
        cz = (cos(a) - 1.0) * rEff;
      } else {
        cy = s;
        cz = 0.0;
      }
      nz = cos(a);
    } else {
      // Back flap extends tangentially from the end of the cap — never splits!
      float dist = absS - (halfS + capArc);
      float a = 3.14159265 * uCurve;
      float capEndAbsY;
      float capEndZ;
      if (uCurve > 0.001) {
        float rEff = capR / uCurve;
        capEndAbsY = halfS + sin(a) * rEff;
        capEndZ = (cos(a) - 1.0) * rEff;
      } else {
        capEndAbsY = halfS + capArc;
        capEndZ = 0.0;
      }
      cy = signS * (capEndAbsY + dist * cos(a));
      cz = capEndZ - dist * sin(a);
      nz = cos(a);
    }

    vec3 finalPos = vec3(pos.x, cy - uOffsetY, pos.z + cz + capR * uCurve);

    float beltFade = mix(0.66, 1.0, smoothstep(-0.8, 0.7, nz));
    vFade = mix(1.0, beltFade, uCurve);

    // 2-stage transition: back fades out cleanly BEFORE uCurve ever drops below 1.0
    float isBackHalf = smoothstep(0.15, -0.25, nz);
    vAlpha = mix(1.0, uBackAlpha, isBackHalf);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform float uSnowAmount;
  varying vec2 vUv;
  varying float vFade;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    vec3 color = texture2D(uTexture, vUv).rgb;

    // Powdery icy-blue snow slowly accumulates on top edge of every card (starts clean at 0.0)
    if (uSnowAmount > 0.005) {
      float wave =
        sin(vUv.x * 16.0) * 0.009 +
        sin(vUv.x * 37.0 + 1.3) * 0.005 +
        sin(vUv.x * 7.0 + 2.1) * 0.006;
      float maxThick = 0.045 * uSnowAmount;
      float edgeY = 1.0 - (maxThick + wave * uSnowAmount);
      float snowMask = smoothstep(edgeY - 0.014, edgeY + 0.006, vUv.y);
      // Soft icy powdery blue-white tint so snow stands out cleanly on white cards
      vec3 snowColor = mix(vec3(0.75, 0.86, 0.99), vec3(0.95, 0.98, 1.0), smoothstep(edgeY, 1.0, vUv.y));
      color = mix(color, snowColor, snowMask * 0.9);
    }

    color *= vFade;
    gl_FragColor = vec4(color, vAlpha);
  }
`;

function Landing({ onOpenAuth, onEnterSite, lang = "uz", setLang }) {
  const bgCanvasRef = useRef(null);
  const threeContainerRef = useRef(null);
  const snowCanvasRef = useRef(null);
  const langMenuRef = useRef(null);
  const cardSnowRef = useRef(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [collectedSnow, setCollectedSnow] = useState(0);

  const ui = LANDING_TEXT[lang] || LANDING_TEXT.uz;

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [langMenuOpen]);

  // Falling and accumulating winter snow effect (Claude Snow Day style: tiny powdery flakes + navbar & bottom drifts)
  useEffect(() => {
    const snowCanvas = snowCanvasRef.current;
    if (!snowCanvas) return;
    const ctx = snowCanvas.getContext("2d");

    let width = (snowCanvas.width = window.innerWidth);
    let height = (snowCanvas.height = window.innerHeight);

    const colWidth = 4;
    let cols = Math.ceil(width / colWidth) + 1;
    let pile = new Float32Array(cols);
    let navPile = new Float32Array(cols);
    const maxPileHeight = 28;
    const maxNavPileHeight = 16;

    const getNavBounds = () => {
      const margin = width < 640 ? 12 : 16;
      const navW = Math.min(1440, width - margin * 2);
      const navLeft = (width - navW) / 2;
      return {
        left: navLeft + 22,
        right: navLeft + navW - 22,
        top: 16,
      };
    };

    const flakeCount = Math.min(180, Math.floor(width / 7.5));
    const createFlake = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -8 - Math.random() * 35,
      r: Math.random() * 1.4 + 1.05,
      vy: Math.random() * 0.7 + 0.45,
      vx: (Math.random() - 0.5) * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.018 + 0.008,
      opacity: Math.random() * 0.3 + 0.52,
      isBlue: Math.random() > 0.3,
    });

    const flakes = Array.from({ length: flakeCount }, () => createFlake(true));
    const puffs = [];
    const snowballs = [];
    let collectedAccum = 0;
    let lastReported = 0;
    let lastMx = null;

    const addOrGrowSnowball = (x, onNav, amount, pushVx, startY = null) => {
      const target = snowballs.find(
        (b) =>
          !b.falling &&
          b.onNav === onNav &&
          Math.abs(b.x - x) < Math.max(48, b.r * 2.4)
      );
      const nav = getNavBounds();
      if (target) {
        target.r = Math.min(26, target.r + amount * 0.42);
        target.vx = target.vx * 0.4 + pushVx * 0.6;
        if (!onNav) {
          target.x = Math.max(target.r, Math.min(width - target.r, target.x + pushVx * 0.35));
        } else {
          target.x = target.x + pushVx * 0.35;
        }
      } else if (snowballs.length < 8) {
        const c = Math.max(0, Math.min(cols - 1, Math.floor(x / colWidth)));
        const r = Math.min(18, Math.max(6, 4.5 + amount * 0.5));
        const y =
          startY !== null
            ? startY
            : onNav
            ? nav.top - navPile[c] - r * 0.72
            : height - pile[c] - r * 0.72;
        snowballs.push({
          x,
          y,
          r,
          vx: pushVx * 0.5,
          vy: 0,
          onNav,
          falling: startY !== null,
          angle: 0,
        });
      }
    };

    const spawnPuff = (px, py, count = 3) => {
      for (let p = 0; p < count; p++) {
        if (puffs.length < 70) {
          puffs.push({
            x: px + (Math.random() - 0.5) * 14,
            y: py + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 2.6,
            vy: -Math.random() * 2.1 - 0.6,
            r: Math.random() * 1.9 + 1.0,
            life: 1.0,
          });
        }
      }
    };

    const sweepAt = (mx, my) => {
      const nav = getNavBounds();
      let swept = 0;
      const radiusCols = 5;
      const pushVx =
        lastMx === null ? 0 : Math.max(-6, Math.min(6, (mx - lastMx) * 0.45));
      lastMx = mx;

      // Sweep navbar snowdrift into a round rolling snowball
      if (my >= nav.top - maxNavPileHeight - 20 && my <= nav.top + 18 && mx >= nav.left && mx <= nav.right) {
        let navSwept = 0;
        const centerCol = Math.floor(mx / colWidth);
        for (let c = centerCol - radiusCols; c <= centerCol + radiusCols; c++) {
          if (c >= 0 && c < cols && navPile[c] > 0.3) {
            const removed = navPile[c] * 0.5;
            navPile[c] = Math.max(0, navPile[c] - removed);
            navSwept += removed;
          }
        }
        if (navSwept > 0.5) {
          addOrGrowSnowball(mx, true, navSwept, pushVx);
          swept += navSwept;
        }
      }

      // Sweep bottom snowdrift into a round rolling snowball
      if (my >= height - maxPileHeight - 28) {
        let bottomSwept = 0;
        const centerCol = Math.floor(mx / colWidth);
        for (let c = centerCol - radiusCols; c <= centerCol + radiusCols; c++) {
          if (c >= 0 && c < cols && pile[c] > 0.3) {
            const removed = pile[c] * 0.5;
            pile[c] = Math.max(0, pile[c] - removed);
            bottomSwept += removed;
          }
        }
        if (bottomSwept > 0.5) {
          addOrGrowSnowball(mx, false, bottomSwept, pushVx);
          swept += bottomSwept;
        }
      }

      // Gently roll/push existing snowballs — pushing a navbar ball downward or off the edge drops it!
      for (let b = 0; b < snowballs.length; b++) {
        const sb = snowballs[b];
        if (Math.hypot(mx - sb.x, my - sb.y) < sb.r + 20) {
          sb.vx = sb.vx * 0.35 + pushVx * 1.05;
          if (sb.onNav && my > nav.top + 8) {
            sb.onNav = false;
            sb.falling = true;
            sb.vy = Math.max(sb.vy, 1.8);
          }
        }
      }

      // Brush snow off cards — occasionally forms a falling snowball that lands on the ground
      if (cardSnowRef.current > 0.05 && my > nav.top + 40 && my < height - 50) {
        cardSnowRef.current = Math.max(0, cardSnowRef.current - 0.006);
        swept += 0.35;
        if (cardSnowRef.current > 0.12 && Math.random() < 0.045 && snowballs.length < 8) {
          addOrGrowSnowball(mx, false, 4, pushVx, my);
        }
      }

      if (swept > 0.2) {
        collectedAccum += swept;
        const nextCount = Math.floor(collectedAccum / 2);
        if (nextCount > lastReported) {
          lastReported = nextCount;
          setCollectedSnow(nextCount);
        }
        spawnPuff(mx, my, 3);
      }
    };

    const handlePointerMove = (e) => {
      sweepAt(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", handlePointerMove);

    const handleResize = () => {
      width = snowCanvas.width = window.innerWidth;
      height = snowCanvas.height = window.innerHeight;
      const nextCols = Math.ceil(width / colWidth) + 1;
      const nextPile = new Float32Array(nextCols);
      const nextNavPile = new Float32Array(nextCols);
      for (let i = 0; i < Math.min(cols, nextCols); i++) {
        nextPile[i] = pile[i];
        nextNavPile[i] = navPile[i];
      }
      cols = nextCols;
      pile = nextPile;
      navPile = nextNavPile;
    };
    window.addEventListener("resize", handleResize);

    const drawDriftPath = (arr, startCol, endCol, baseY) => {
      ctx.beginPath();
      ctx.moveTo(startCol * colWidth, baseY + 2);
      for (let c = startCol; c <= endCol; c++) {
        ctx.lineTo(c * colWidth, baseY - arr[c]);
      }
      ctx.lineTo(endCol * colWidth, baseY + 2);
      ctx.closePath();
    };

    const drawDriftOutline = (arr, startCol, endCol, baseY) => {
      ctx.beginPath();
      for (let c = startCol; c <= endCol; c++) {
        const x = c * colWidth;
        const y = baseY - arr[c];
        if (c === startCol) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(186, 214, 248, 0.72)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    let snowAnimId;
    let tick = 0;
    const drawSnow = () => {
      snowAnimId = requestAnimationFrame(drawSnow);
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const nav = getNavBounds();
      const navStartCol = Math.max(0, Math.floor(nav.left / colWidth));
      const navEndCol = Math.min(cols - 1, Math.ceil(nav.right / colWidth));

      // Start clean on entry, then accumulate snow on cards gently (~33s to full)
      const canAccumulate = tick > 150;
      if (canAccumulate && cardSnowRef.current < 1.0) {
        cardSnowRef.current = Math.min(1.0, cardSnowRef.current + 0.0005);
      }

      // Update & draw tiny powdery falling snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick * f.swaySpeed + f.swayOffset) * 0.28;

        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        const col = Math.max(0, Math.min(cols - 1, Math.floor(f.x / colWidth)));

        // Gentle accumulation on top of the floating navbar
        if (
          canAccumulate &&
          f.x >= nav.left &&
          f.x <= nav.right &&
          f.y + f.r >= nav.top - navPile[col] &&
          f.y - f.r <= nav.top + 4 &&
          Math.random() < 0.2
        ) {
          const edgeRatio =
            Math.min(f.x - nav.left, nav.right - f.x) /
            ((nav.right - nav.left) * 0.12);
          const localMax = maxNavPileHeight * Math.min(1, Math.max(0.25, edgeRatio));
          if (navPile[col] < localMax) {
            const add = f.r * 0.24;
            navPile[col] = Math.min(localMax, navPile[col] + add);
            if (col > navStartCol)
              navPile[col - 1] = Math.min(localMax, navPile[col - 1] + add * 0.6);
            if (col < navEndCol)
              navPile[col + 1] = Math.min(localMax, navPile[col + 1] + add * 0.6);
          }
          flakes[i] = createFlake(false);
          continue;
        }

        // Gentle accumulation along the bottom edge
        const groundY = height - pile[col];
        if (f.y + f.r >= groundY) {
          if (canAccumulate && pile[col] < maxPileHeight) {
            const add = f.r * 0.2;
            pile[col] = Math.min(maxPileHeight, pile[col] + add);
            if (col > 0) pile[col - 1] = Math.min(maxPileHeight, pile[col - 1] + add * 0.6);
            if (col < cols - 1)
              pile[col + 1] = Math.min(maxPileHeight, pile[col + 1] + add * 0.6);
          }
          flakes[i] = createFlake(false);
          continue;
        }

        // Crisp icy sky-blue powdery snowflake (clearly visible on both sides and white slides)
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.isBlue
          ? `rgba(96, 165, 250, ${f.opacity})`
          : `rgba(147, 197, 253, ${Math.min(0.92, f.opacity + 0.12)})`;
        ctx.fill();
      }

      // Smooth both snowdrifts gently every few frames
      if (tick % 6 === 0) {
        for (let c = 1; c < cols - 1; c++) {
          pile[c] = (pile[c - 1] + pile[c] * 2 + pile[c + 1]) * 0.25;
        }
        for (let c = navStartCol + 1; c < navEndCol; c++) {
          navPile[c] = (navPile[c - 1] + navPile[c] * 2 + navPile[c + 1]) * 0.25;
        }
      }

      // Draw powdery icy-blue snow cap on top of floating navbar
      ctx.save();
      drawDriftPath(navPile, navStartCol, navEndCol, nav.top + 1);
      const navGrad = ctx.createLinearGradient(0, nav.top - maxNavPileHeight, 0, nav.top + 2);
      navGrad.addColorStop(0, "rgba(239, 246, 255, 0.98)");
      navGrad.addColorStop(0.6, "rgba(191, 219, 254, 0.92)");
      navGrad.addColorStop(1, "rgba(147, 197, 253, 0.8)");
      ctx.fillStyle = navGrad;
      ctx.fill();
      drawDriftOutline(navPile, navStartCol, navEndCol, nav.top + 1);
      ctx.restore();

      // Draw powdery icy-blue accumulated snowdrift along the bottom edge
      ctx.save();
      drawDriftPath(pile, 0, cols - 1, height);
      const driftGrad = ctx.createLinearGradient(0, height - maxPileHeight, 0, height);
      driftGrad.addColorStop(0, "rgba(239, 246, 255, 0.98)");
      driftGrad.addColorStop(0.55, "rgba(191, 219, 254, 0.92)");
      driftGrad.addColorStop(1, "rgba(147, 197, 253, 0.88)");
      ctx.fillStyle = driftGrad;
      ctx.fill();
      drawDriftOutline(pile, 0, cols - 1, height);
      ctx.restore();

      // Update & draw interactive round snowballs (fall right off bottom of screen and disappear)
      for (let b = snowballs.length - 1; b >= 0; b--) {
        const sb = snowballs[b];
        sb.x += sb.vx;
        sb.angle += sb.vx / Math.max(4, sb.r);

        if (sb.onNav) {
          sb.vx *= 0.93;
          if (Math.abs(sb.vx) < 0.03) sb.vx = 0;

          // If pushed off either edge of the navbar, roll off and fall away past bottom edge
          if (sb.x < nav.left - sb.r * 0.2 || sb.x > nav.right + sb.r * 0.2) {
            sb.onNav = false;
            sb.falling = true;
            sb.vy = 0.6;
          } else {
            const c = Math.max(0, Math.min(cols - 1, Math.floor(sb.x / colWidth)));
            if (Math.abs(sb.vx) > 0.25 && navPile[c] > 0.6 && sb.r < 26) {
              navPile[c] = Math.max(0, navPile[c] - 0.14);
              sb.r = Math.min(26, sb.r + 0.06);
            }
            sb.y = nav.top - navPile[c] - sb.r * 0.72;
          }
        } else {
          // Free-fall straight off the bottom of the screen and remove cleanly
          sb.vy += 0.45;
          sb.y += sb.vy;
          sb.vx *= 0.99;

          if (sb.y - sb.r > height + 40) {
            snowballs.splice(b, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(sb.x, sb.y);
        ctx.shadowColor = "rgba(148, 163, 184, 0.35)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;

        const ballGrad = ctx.createRadialGradient(
          -sb.r * 0.32,
          -sb.r * 0.32,
          sb.r * 0.1,
          0,
          0,
          sb.r
        );
        ballGrad.addColorStop(0, "rgba(255, 255, 255, 0.99)");
        ballGrad.addColorStop(0.68, "rgba(232, 242, 255, 0.96)");
        ballGrad.addColorStop(1, "rgba(191, 219, 254, 0.92)");

        ctx.beginPath();
        ctx.arc(0, 0, sb.r, 0, Math.PI * 2);
        ctx.fillStyle = ballGrad;
        ctx.fill();

        ctx.strokeStyle = "rgba(186, 214, 248, 0.75)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw sparkling snow puff particles kicked up when sweeping snow
      for (let p = puffs.length - 1; p >= 0; p--) {
        const pt = puffs[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.06;
        pt.life -= 0.032;
        if (pt.life <= 0) {
          puffs.splice(p, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * pt.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96, 165, 250, ${pt.life * 0.85})`;
        ctx.fill();
      }
    };

    drawSnow();
    return () => {
      cancelAnimationFrame(snowAnimId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Light-mode constellation / particle network background
  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    if (!bgCanvas) return;
    const ctx = bgCanvas.getContext("2d");

    let width = (bgCanvas.width = window.innerWidth);
    let height = (bgCanvas.height = window.innerHeight);

    const nodeCount = Math.min(60, Math.floor((width * height) / 24000));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.7 + 0.9,
    }));

    const handleResize = () => {
      width = bgCanvas.width = window.innerWidth;
      height = bgCanvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let bgAnimId;
    const drawBg = () => {
      bgAnimId = requestAnimationFrame(drawBg);
      ctx.clearRect(0, 0, width, height);

      // Soft radial emerald/sky glow on light canvas
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        30,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.55
      );
      glow.addColorStop(0, "rgba(16, 185, 129, 0.08)");
      glow.addColorStop(0.55, "rgba(241, 245, 249, 0.25)");
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 175) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - dist / 175) * 0.16})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }
    };

    drawBg();
    return () => {
      cancelAnimationFrame(bgAnimId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Three.js 3D curved showcase ribbon
  useEffect(() => {
    const container = threeContainerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      return;
    }

    const canvas = renderer.domElement;
    canvas.className = "w-full h-full block cursor-grab active:cursor-grabbing";
    container.innerHTML = "";
    container.appendChild(canvas);

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 9.2);

    const slideTypes = [
      "hero",
      "inside",
      "news",
      "profile",
      "ads",
      "strategy",
      "categories",
      "goals",
    ];
    const group = new THREE.Group();
    scene.add(group);

    const planeWidth = 4.35;
    const planeHeight = 2.60;
    const step = 2.58;
    const totalHeight = slideTypes.length * step;

    const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight, 44, 44);
    const meshes = [];
    const textures = [];
    const materials = [];

    slideTypes.forEach((type) => {
      const texture = createSlideTexture(type);
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures.push(texture);

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTexture: { value: texture },
          uSnowAmount: { value: 0.0 },
          uCurve: { value: 1.0 },
          uBackAlpha: { value: 1.0 },
          uOffsetY: { value: 0.0 },
          uTotalH: { value: totalHeight },
        },
      });
      materials.push(material);

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      group.add(mesh);
      meshes.push(mesh);
    });

    let isFlatMode = false;
    let modeMix = 0.0;
    let targetScroll = 0;
    let currentScroll = 0;
    let flatScroll = 0;
    let isDragging = false;
    let startY = 0;
    let pointerMoved = false;

    const UNFOLD_DISTANCE = 6.0;

    const handleWheel = (e) => {
      const delta = e.deltaY * 0.004;
      targetScroll += delta;

      flatScroll = THREE.MathUtils.clamp(flatScroll + delta, 0, UNFOLD_DISTANCE);
      isFlatMode = flatScroll > 0.02;
    };

    const handlePointerDown = (e) => {
      isDragging = true;
      pointerMoved = false;
      startY = e.clientY;
    };

    const handlePointerMove = (e) => {
      if (!isDragging) return;
      const dy = e.clientY - startY;
      if (Math.abs(dy) > 4) pointerMoved = true;
      startY = e.clientY;

      const delta = -dy * 0.0095;
      targetScroll += delta;

      if (pointerMoved) {
        flatScroll = THREE.MathUtils.clamp(
          flatScroll + delta,
          0,
          UNFOLD_DISTANCE
        );
        isFlatMode = flatScroll > 0.02;
      }
    };

    const handlePointerUp = () => {
      if (isDragging && !pointerMoved) {
        isFlatMode = !isFlatMode;
        flatScroll = isFlatMode ? UNFOLD_DISTANCE : 0;
      }
      isDragging = false;
    };

    const handleDblClick = () => {
      isFlatMode = !isFlatMode;
      flatScroll = isFlatMode ? UNFOLD_DISTANCE : 0;
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        isFlatMode = false;
        flatScroll = 0;
      }
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("dblclick", handleDblClick);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    let animId;
    let lastCardSnow = -1;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (!isFlatMode && !isDragging) {
        targetScroll += 0.014;
      }

      currentScroll += (targetScroll - currentScroll) * 0.085;

      const targetMix = THREE.MathUtils.clamp(
        flatScroll / UNFOLD_DISTANCE,
        0.0,
        1.0
      );
      modeMix += (targetMix - modeMix) * 0.085;
      if (Math.abs(targetMix - modeMix) < 0.002) modeMix = targetMix;

      const isMobile = window.innerWidth < 640;
      camera.position.z = THREE.MathUtils.lerp(
        isMobile ? 16.2 : 13.4,
        isMobile ? 8.2 : 6.15,
        modeMix
      );
      group.position.x = THREE.MathUtils.lerp(-0.08, 0.0, modeMix);
      group.position.y = THREE.MathUtils.lerp(1.05, 0.0, modeMix);
      group.rotation.y = THREE.MathUtils.lerp(-0.44, 0.0, modeMix);
      group.rotation.x = THREE.MathUtils.lerp(0.14, 0.0, modeMix);
      group.rotation.z = THREE.MathUtils.lerp(-0.14, 0.0, modeMix);

      // Smoothly glide clip line from below navbar (74px) upward to 0px as belt expands flat
      const maskTop = Math.max(0, (1.0 - modeMix) * 74);
      if (maskTop < 1) {
        container.style.maskImage = "none";
        container.style.webkitMaskImage = "none";
      } else {
        const maskVal = `linear-gradient(to bottom, transparent 0px, transparent ${maskTop.toFixed(
          1
        )}px, black ${(maskTop + 8).toFixed(1)}px, black 100%)`;
        container.style.maskImage = maskVal;
        container.style.webkitMaskImage = maskVal;
      }

      // Keep back side fully visible during early scroll; fade gently only past 15%->50%
      const backAlpha =
        1.0 - THREE.MathUtils.smoothstep(modeMix, 0.15, 0.5);
      const unfold = THREE.MathUtils.smoothstep(modeMix, 0.4, 1.0);
      const curveVal = 1.0 - unfold;

      const snowVal = cardSnowRef.current;
      if (Math.abs(snowVal - lastCardSnow) > 0.035) {
        lastCardSnow = snowVal;
        textures.forEach((tex) => {
          if (tex.userData.updateSnow) tex.userData.updateSnow(snowVal);
        });
      }

      meshes.forEach((mesh, i) => {
        let y =
          (((i * step - currentScroll) % totalHeight) + totalHeight) %
          totalHeight;
        y -= totalHeight / 2;

        mesh.position.y = y;
        // Tiny alternating depth offset prevents z-fighting on overlapping slide edges
        mesh.position.z = (i % 2) * 0.004;
        mesh.material.uniforms.uOffsetY.value = y;
        mesh.material.uniforms.uCurve.value = curveVal;
        mesh.material.uniforms.uBackAlpha.value = backAlpha;
        mesh.material.uniforms.uSnowAmount.value = cardSnowRef.current;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("dblclick", handleDblClick);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const handleLangSelect = (nextLang) => {
    if (setLang) setLang(nextLang);
    setLangMenuOpen(false);
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-gradient-to-br from-slate-50 via-white to-emerald-50/70 text-slate-900 select-none">
      {/* Light-mode constellation network */}
      <canvas
        ref={bgCanvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* 3D curved showcase ribbon (mask controlled dynamically in animation loop) */}
      <div
        ref={threeContainerRef}
        className="fixed inset-0 w-full h-full z-10"
      />

      {/* Falling & accumulating winter snow (above 3D ribbon & navbar edge, never blocks clicks) */}
      <canvas
        ref={snowCanvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-40"
      />

      {/* Top floating light glass pill navbar */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-[1440px] h-14 px-3.5 sm:px-6 rounded-full bg-white/70 backdrop-blur-xl border border-slate-200/80 flex items-center justify-between z-30 shadow-[0_8px_32px_rgba(15,23,42,0.08)]">
        <button
          onClick={onEnterSite}
          className="group flex items-center gap-2.5 text-[15px] sm:text-[16px] font-extrabold tracking-[-0.2px] text-slate-900 transition"
        >
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white grid place-items-center font-extrabold text-[12px] shadow-sm shadow-emerald-600/30 ring-2 ring-emerald-500/15 group-hover:scale-105 transition-transform">
            PN
          </span>
          <span>
            Platform<span className="text-emerald-600">News</span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-3 relative">
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={ui.langLabel}
              title={ui.langLabel}
              className="text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-full hover:bg-slate-100/90 transition flex items-center gap-1.5 text-[12px] font-bold uppercase"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 8 6 6" />
                <path d="m4 14 6-6 2-3" />
                <path d="M2 5h12" />
                <path d="M7 2h1" />
                <path d="m22 22-5-10-5 10" />
                <path d="M14 18h6" />
              </svg>
              <span className="hidden sm:inline">{lang}</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-32 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-xl py-1.5 z-50">
                {[
                  { code: "uz", label: "O'zbek" },
                  { code: "ru", label: "Русский" },
                  { code: "en", label: "English" },
                ].map((item) => (
                  <button
                    key={item.code}
                    onClick={() => handleLangSelect(item.code)}
                    className={`w-full text-left px-3.5 py-1.5 text-xs font-semibold transition ${
                      lang === item.code
                        ? "text-emerald-600 bg-emerald-50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onOpenAuth("login")}
            className="text-slate-700 hover:text-slate-950 text-[13px] sm:text-[13.5px] font-semibold px-2.5 py-1.5 rounded-full hover:bg-slate-100/90 transition"
          >
            {ui.login}
          </button>

          <button
            onClick={() => onOpenAuth("register")}
            className="bg-slate-900 hover:bg-emerald-600 text-white px-3.5 sm:px-[18px] py-2 rounded-full text-[12.5px] sm:text-[13px] font-semibold shadow-sm hover:shadow-emerald-600/25 transition-all active:scale-95"
          >
            {ui.register}
          </button>
        </div>
      </header>

      {/* Social links below the pill navbar (right) */}
      <div className="fixed top-[82px] right-6 sm:right-8 z-20 text-[13px] text-slate-400 flex gap-2 tracking-[0.2px] font-medium">
        <a
          href="https://github.com/xudoyqulovavazbek0510cr7-alt"
          target="_blank"
          rel="noreferrer"
          className="text-slate-500 hover:text-emerald-600 transition"
        >
          github
        </a>
        <span>/</span>
        <a
          href="https://instagram.com/xudoyqulov_avazbek?exln=MmdxYXRoenVoMGho"
          target="_blank"
          rel="noreferrer"
          className="text-slate-500 hover:text-emerald-600 transition"
        >
          instagram
        </a>
        <span>/</span>
        <a
          href="https://www.youtube.com/@Xudoyqulov-Dev"
          target="_blank"
          rel="noreferrer"
          className="text-slate-500 hover:text-emerald-600 transition"
        >
          youtube
        </a>
      </div>
      {/* Minimal collected snow counter (appears only after user sweeps snow) */}
      {collectedSnow > 0 && (
        <div className="fixed bottom-5 left-5 z-50 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-sky-200 shadow-sm text-xs font-bold text-sky-700 flex items-center gap-1.5 pointer-events-none">
          <span>❄</span>
          <span>{collectedSnow}</span>
        </div>
      )}
    </div>
  );
}

export default Landing;

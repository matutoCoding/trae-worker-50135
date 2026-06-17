/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      // 深海蓝主题色板
      colors: {
        primary: {
          DEFAULT: "#0A2463",
          50: "#E6EBF5",
          100: "#C7D2EA",
          200: "#94A8D4",
          300: "#617EBE",
          400: "#36549A",
          500: "#0A2463",
          600: "#081E52",
          700: "#061841",
          800: "#041231",
          900: "#020C20",
          950: "#010610",
        },
        secondary: {
          DEFAULT: "#3E92CC",
          50: "#E9F3FA",
          100: "#CDE4F3",
          200: "#9CC9E7",
          300: "#6AAEDA",
          400: "#4FA0D3",
          500: "#3E92CC",
          600: "#337AB0",
          700: "#286294",
          800: "#1D4A78",
          900: "#11325C",
          950: "#09192E",
        },
        success: {
          DEFAULT: "#2EC4B6",
          50: "#E8F9F7",
          100: "#C6F0EC",
          200: "#8DE1D9",
          300: "#54D2C6",
          400: "#3FCBBE",
          500: "#2EC4B6",
          600: "#27A599",
          700: "#1F867C",
          800: "#18685F",
          900: "#104942",
          950: "#082521",
        },
        warning: {
          DEFAULT: "#FFB703",
          50: "#FFF8E6",
          100: "#FFEFCC",
          200: "#FFDF99",
          300: "#FFCF66",
          400: "#FFC33D",
          500: "#FFB703",
          600: "#E6A500",
          700: "#B38100",
          800: "#805C00",
          900: "#4C3700",
          950: "#261C00",
        },
        danger: {
          DEFAULT: "#E63946",
          50: "#FDE9EB",
          100: "#FAD0D4",
          200: "#F4A1AA",
          300: "#EE727F",
          400: "#EA4A5A",
          500: "#E63946",
          600: "#C82A36",
          700: "#AA202A",
          800: "#8C1921",
          900: "#6E1218",
          950: "#37090C",
        },
        // 海洋主题辅助色
        ocean: {
          deep: "#011627",
          navy: "#023047",
          teal: "#219EBC",
          sky: "#8ECAE6",
          wave: "#0077B6",
          foam: "#CAF0F8",
        },
      },
      // 自定义字体
      fontFamily: {
        sans: [
          "Inter",
          "PingFang SC",
          "Microsoft YaHei",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Poppins",
          "Inter",
          "PingFang SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "Consolas",
          "Monaco",
          "monospace",
        ],
      },
      // 自定义动画
      animation: {
        // 数字滚动动画
        "count-up": "countUp 1.5s ease-out forwards",
        // 卡片悬浮动画
        "card-hover": "cardHover 0.3s ease-in-out",
        // 波浪动画
        wave: "wave 3s ease-in-out infinite",
        // 浮动动画
        float: "float 4s ease-in-out infinite",
        // 脉冲光晕
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        // 淡入上移
        "fade-in-up": "fadeInUp 0.6s ease-out forwards",
        // 淡入左移
        "fade-in-left": "fadeInLeft 0.6s ease-out forwards",
        // 淡入右移
        "fade-in-right": "fadeInRight 0.6s ease-out forwards",
        // 旋转缓慢
        "spin-slow": "spin 8s linear infinite",
        // 进度条动画
        "progress-bar": "progressBar 1.5s ease-out forwards",
        // 闪烁提示
        "blink-dot": "blinkDot 1.5s ease-in-out infinite",
      },
      // 自定义关键帧
      keyframes: {
        countUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        cardHover: {
          "0%": { transform: "translateY(0)", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
          "100%": { transform: "translateY(-4px)", boxShadow: "0 12px 24px rgba(10,36,99,0.15)" },
        },
        wave: {
          "0%, 100%": { transform: "translateX(0) translateZ(0) scaleY(1)" },
          "50%": { transform: "translateX(-25%) translateZ(0) scaleY(0.8)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px rgba(62,146,204,0.5)" },
          "50%": { boxShadow: "0 0 20px rgba(62,146,204,0.8)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInLeft: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        fadeInRight: {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        progressBar: {
          "0%": { width: "0%" },
          "100%": { width: "var(--progress-width)" },
        },
        blinkDot: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
      },
      // 自定义阴影
      boxShadow: {
        "ocean-sm": "0 2px 8px rgba(2,48,71,0.08)",
        "ocean-md": "0 4px 16px rgba(2,48,71,0.12)",
        "ocean-lg": "0 8px 32px rgba(2,48,71,0.16)",
        "ocean-xl": "0 16px 48px rgba(2,48,71,0.2)",
        "primary-glow": "0 0 24px rgba(10,36,99,0.25)",
        "success-glow": "0 0 24px rgba(46,196,182,0.25)",
        "warning-glow": "0 0 24px rgba(255,183,3,0.25)",
        "danger-glow": "0 0 24px rgba(230,57,70,0.25)",
      },
      // 自定义渐变
      backgroundImage: {
        "ocean-gradient": "linear-gradient(135deg, #011627 0%, #023047 50%, #0A2463 100%)",
        "sky-gradient": "linear-gradient(135deg, #8ECAE6 0%, #219EBC 50%, #3E92CC 100%)",
        "sunset-gradient": "linear-gradient(135deg, #FFB703 0%, #FB8500 100%)",
        "hero-gradient": "linear-gradient(180deg, rgba(10,36,99,0.02) 0%, rgba(62,146,204,0.08) 100%)",
      },
    },
  },
  plugins: [],
};

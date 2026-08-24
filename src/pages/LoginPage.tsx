// src/pages/LoginPage.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* ── Complete Zoor SVG logo ──────────────────────────────── */
function ZoorLogo() {
  return (
    <svg width="180" height="59" viewBox="0 0 217 71" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Z */}
      <mask id="lm0" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="0" y="0" width="75" height="71">
        <path d="M74.4962 0H0V70.7244H74.4962V0Z" fill="white"/>
      </mask>
      <g mask="url(#lm0)">
        <path d="M35.7693 51.2878V54.9125H3.26562V52.0245L29.5367 18.902H3.66345V15.2773H35.0916V18.1653L8.86463 51.2878H35.7693Z" fill="black"/>
        <path d="M55.3647 55.192C52.4952 55.192 49.9057 54.5437 47.5998 53.2471C45.3013 51.9431 43.4889 50.1382 42.1629 47.8397C40.8442 45.5337 40.1885 42.9258 40.1885 40.0158C40.1885 37.1094 40.8442 34.5052 42.1629 32.2066C43.4889 29.9081 45.3013 28.1179 47.5998 26.8286C49.9057 25.5431 52.4952 24.8984 55.3647 24.8984C58.2305 24.8984 60.8164 25.5431 63.1149 26.8286C65.4208 28.1179 67.2258 29.9081 68.5224 32.2066C69.8264 34.5052 70.482 37.1094 70.482 40.0158C70.482 42.9258 69.8264 45.5337 68.5224 47.8397C67.2258 50.1382 65.4208 51.9431 63.1149 53.2471C60.8164 54.5437 58.2305 55.192 55.3647 55.192ZM55.3647 51.6264C57.4754 51.6264 59.3724 51.1475 61.0521 50.1824C62.7318 49.221 64.0432 47.8544 64.9862 46.0863C65.9292 44.3108 66.4007 42.2848 66.4007 40.0158C66.4007 37.7577 65.9292 35.7392 64.9862 33.96C64.0432 32.1845 62.7318 30.8142 61.0521 29.8491C59.3724 28.8877 57.4754 28.4052 55.3647 28.4052C53.243 28.4052 51.3423 28.8877 49.6626 29.8491C47.9829 30.8142 46.6605 32.1845 45.6991 33.96C44.734 35.7392 44.2551 37.7577 44.2551 40.0158C44.2551 42.2848 44.734 44.3108 45.6991 46.0863C46.6605 47.8544 47.9829 49.221 49.6626 50.1824C51.3423 51.1475 53.243 51.6264 55.3647 51.6264Z" fill="black"/>
      </g>

      {/* R */}
      <path d="M212.175 55.2951L203.128 42.5647C202.104 42.6826 201.051 42.7415 199.96 42.7415H189.322V55.2951H185.138V15.6895H199.96C205.007 15.6895 208.967 16.8977 211.836 19.3141C214.702 21.7305 216.139 25.0531 216.139 29.2744C216.139 32.3612 215.35 34.9692 213.781 37.0983C212.219 39.2311 209.987 40.7671 207.092 41.7101L216.757 55.2951H212.175ZM199.842 39.1758C203.769 39.1758 206.771 38.3065 208.845 36.5679C210.915 34.8292 211.954 32.3981 211.954 29.2744C211.954 26.0624 210.915 23.6017 208.845 21.8926C206.771 20.176 203.769 19.3141 199.842 19.3141H189.322V39.1758H199.842Z" fill="black"/>

      {/* Oval border around middle icon */}
      <mask id="lm1" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="74" y="22" width="107" height="31">
        <path d="M89.2833 22.75H165.57C173.719 22.75 180.324 29.3548 180.324 37.5043C180.324 45.6537 173.719 52.2622 165.57 52.2622H89.2833C81.1339 52.2622 74.5254 45.6537 74.5254 37.5043C74.5254 29.3548 81.1339 22.75 89.2833 22.75Z" fill="white"/>
      </mask>
      <g mask="url(#lm1)">
        <path d="M89.2833 22.75H165.57C173.719 22.75 180.324 29.3548 180.324 37.5043C180.324 45.6537 173.719 52.2622 165.57 52.2622H89.2833C81.1339 52.2622 74.5254 45.6537 74.5254 37.5043C74.5254 29.3548 81.1339 22.75 89.2833 22.75Z" stroke="black" strokeWidth="5"/>
      </g>

      {/* ── Flame / pyramid icon ── */}
      <path d="M133.31 28.9688C133.31 31.7968 126.978 33.2788 126.978 37.5227C126.978 38.9385 127.676 40.4169 128.379 40.4169H138.223C138.926 40.4169 139.636 38.9385 139.636 37.5227C139.636 33.2788 133.31 31.7968 133.31 28.9688Z" fill="#F4900C"/>

      <mask id="lm2" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="125" y="38" width="17" height="12">
        <path d="M125.22 38.8574H141.037V49.5737H125.22V38.8574Z" fill="white"/>
      </mask>
      <g mask="url(#lm2)">
        <path d="M141.037 48.0753C141.037 48.855 140.849 49.4875 139.628 49.4875H126.97C125.753 49.4875 125.584 48.855 125.584 48.0753V40.9998C125.584 40.2165 125.753 39.7715 126.974 39.7715H139.628C140.849 39.7715 141.037 40.2165 141.037 40.9998V48.0753Z" fill="#FFD983"/>
      </g>

      <mask id="lm3" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="119" y="45" width="15" height="5">
        <path d="M119.148 45.4512H133.693V49.5774H119.148V45.4512Z" fill="white"/>
      </mask>
      <g mask="url(#lm3)">
        <path d="M133.311 48.1937C133.311 48.9108 132.733 49.4882 132.023 49.4882H120.436C119.722 49.4882 119.148 48.9108 119.148 48.1937V47.5464C119.148 46.8293 119.722 46.252 120.436 46.252H132.023C132.733 46.252 133.311 46.8293 133.311 47.5464V48.1937Z" fill="#FFD983"/>
      </g>

      {/* ── Tall pillar left ── */}
      <mask id="lm4" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="119" y="29" width="7" height="21">
        <path d="M119.571 29.4453H125.22V49.5761H119.571V29.4453Z" fill="white"/>
      </mask>
      <g mask="url(#lm4)">
        <path d="M124.298 48.1923C124.298 48.9094 123.721 49.4868 123.011 49.4868H121.724C121.014 49.4868 120.437 48.9094 120.437 48.1923V31.3492C120.437 30.6357 121.014 30.0547 121.724 30.0547H123.011C123.721 30.0547 124.298 30.6357 124.298 31.3492V48.1923Z" fill="#FFD983"/>
      </g>
      <path d="M124.942 33.9411C124.942 34.2978 124.655 34.5883 124.298 34.5883H120.437C120.08 34.5883 119.793 34.2978 119.793 33.9411C119.793 33.5844 120.08 33.2938 120.437 33.2938H124.298C124.655 33.2938 124.942 33.5844 124.942 33.9411ZM124.942 31.3484C124.942 31.7051 124.655 31.9957 124.298 31.9957H120.437C120.08 31.9957 119.793 31.7051 119.793 31.3484C119.793 30.9917 120.08 30.7012 120.437 30.7012H124.298C124.655 30.7012 124.942 30.9917 124.942 31.3484Z" fill="#FFAC33"/>

      {/* ── Short pillar top left (cross / flag) ── */}
      <mask id="lm5" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="112" y="30" width="5" height="7">
        <path d="M112.039 30.0547H116.746V36.0344H112.039V30.0547Z" fill="white"/>
      </mask>
      <g mask="url(#lm5)">
        <path d="M115.392 31.2024H114.877V30.6802C114.877 30.3897 114.649 30.1543 114.366 30.1543C114.083 30.1543 113.855 30.3897 113.855 30.6802V31.2024H113.34C113.057 31.2024 112.829 31.4378 112.829 31.7283C112.829 32.0151 113.057 32.2505 113.34 32.2505H113.855V35.3948C113.855 35.6853 114.083 35.917 114.366 35.917C114.649 35.917 114.877 35.6853 114.877 35.3948V32.2505H115.392C115.676 32.2505 115.904 32.0151 115.904 31.7283C115.904 31.4378 115.676 31.2024 115.392 31.2024Z" fill="#BCBEC0"/>
      </g>

      {/* ── House / temple shape ── */}
      <path d="M114.368 34.8691L111.731 36.9653H111.805V41.6836H116.931V36.9653H117.005L114.368 34.8691Z" fill="#FFD983"/>
      <path d="M115.394 38.0129C115.394 37.4356 114.934 36.9648 114.368 36.9648C113.801 36.9648 113.342 37.4356 113.342 38.0129V41.6831H115.394V38.0129Z" fill="#662113"/>

      {/* ── Large pyramid triangles ── */}
      <mask id="lm6" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="145" y="32" width="24" height="19">
        <path d="M145.932 32.4883H168.526V50.1404H145.932V32.4883Z" fill="white"/>
      </mask>
      <g mask="url(#lm6)">
        <path d="M146.348 50.1404L151.57 32.4883L168.155 50.1404H146.348Z" fill="#F1BB59"/>
      </g>
      <mask id="lm7" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="157" y="37" width="16" height="14">
        <path d="M157.229 37.918H172.138V50.1421H157.229V37.918Z" fill="white"/>
      </mask>
      <g mask="url(#lm7)">
        <path d="M158.143 50.1213L161.489 38.7871L172.139 50.1213" fill="#F1BB59"/>
      </g>
      <mask id="lm8" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="135" y="32" width="17" height="19">
        <path d="M135.421 32.4883H151.58V50.1404H135.421V32.4883Z" fill="white"/>
      </mask>
      <g mask="url(#lm8)">
        <path d="M151.569 32.4883L135.421 50.1404H146.347L151.569 32.4883Z" fill="#CB9A4B"/>
      </g>
      <mask id="lm9" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="150" y="37" width="12" height="14">
        <path d="M150.639 37.918H161.936V50.1421H150.639V37.918Z" fill="white"/>
      </mask>
      <g mask="url(#lm9)">
        <path d="M158.141 50.1213L161.487 38.7871L151.124 50.1213" fill="#CB9A4B"/>
      </g>

      {/* ── Palm tree / plant ── */}
      <mask id="lm10" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="162" y="30" width="11" height="17">
        <path d="M162.93 30.7949H172.109V46.3288H162.93V46.3288Z" fill="white"/>
      </mask>
      <g mask="url(#lm10)">
        <path d="M171.855 37.4756L167.836 38.3876C168.806 37.2917 169.685 35.9163 169.858 34.4379C170.06 32.8051 168.806 30.7972 166.975 31.2164C165.441 31.4812 164.721 33.2391 164.952 34.6476C165.114 36.0377 166.151 37.2108 166.85 38.3619C165.699 38.075 164.095 37.7257 162.93 37.4756V40.2742L166.765 39.3438L165.879 46.6216H168.88L168.038 39.3033L171.848 40.2742V37.4756H171.855ZM165.986 33.8937C166.125 33.0147 166.655 32.4925 167.361 32.4852C168.071 32.4778 168.622 32.9927 168.77 33.8606C169.02 35.2838 168.288 36.3355 167.368 37.4866C166.482 36.365 165.761 35.3095 165.986 33.8937Z" fill="#F4900C"/>
      </g>

      {/* ── Camel / bus (bottom strip) ── */}
      <mask id="lm11" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="80" y="33" width="31" height="18">
        <path d="M80.832 33.2129H110.488V50.1259H80.832V50.1259Z" fill="white"/>
      </mask>
      <g mask="url(#lm11)">
        <path d="M110.08 48.4842C110.091 48.4842 110.102 48.4842 110.124 48.4842C110.146 48.4842 110.168 48.4732 110.197 48.4658C110.208 48.4548 110.219 48.4548 110.23 48.4437L110.241 48.4327C110.252 48.4217 110.252 48.4106 110.252 48.3996C110.252 48.3886 110.263 48.3665 110.263 48.3591C110.263 48.304 110.263 48.2525 110.263 48.2084C110.263 48.1753 110.285 48.1348 110.308 48.1128C110.315 48.1017 110.315 48.1017 110.326 48.1017L108.097 37.7568C108.086 37.6833 108.013 37.6318 107.939 37.6318H103.739C103.651 37.6318 103.578 37.7053 103.578 37.7899V37.8635L103.309 37.9076C103.258 37.9186 103.214 37.9517 103.192 38.0032L103.118 38.1724H102.732L102.57 37.6097C102.548 37.5435 102.496 37.492 102.419 37.492L98.8962 37.3118L98.5321 36.9919C98.499 36.9698 98.4659 36.9478 98.4254 36.9478H97.4398C97.3516 36.9478 97.278 37.0213 97.278 37.1096V39.8346L97.0758 40.6327C97.0758 40.6437 97.0758 40.6547 97.0758 40.6768V41.8279L96.0976 43.3614L95.6158 43.7769C95.5864 43.81 95.5643 43.8505 95.5643 43.8946V48.2525H94.781V43.0304C94.781 42.9789 94.7479 42.9238 94.7074 42.8943L94.3323 42.67L94.2441 41.3387C94.2367 41.2505 94.1705 41.188 94.0859 41.188H93.8065L93.4865 37.1096C93.4755 37.0213 93.4093 36.9588 93.3247 36.9588H92.7878L92.7142 34.7854C92.7142 34.7743 92.7142 34.7523 92.7032 34.7449L92.2435 33.3254C92.2214 33.2629 92.1552 33.2188 92.0927 33.2188C92.0265 33.2188 91.964 33.2629 91.9419 33.3254L91.4823 34.7449C91.4823 34.7523 91.4712 34.7743 91.4712 34.7854L91.3977 36.9588H91.1917C91.1402 36.9588 91.0961 36.9809 91.063 37.0213L90.732 37.4295H86.8008C86.7677 37.4295 86.7346 37.4369 86.7125 37.4589L86.33 37.7164H83.4983C83.4248 37.7164 83.3623 37.7679 83.3402 37.8451L81.6669 45.9062H81.3801C81.3029 45.9062 81.2293 45.9614 81.2183 46.046L80.8652 48.2599L82.9541 48.5798V48.6019C82.9541 48.6681 83.0056 48.7195 83.0718 48.7195H84.4545C84.517 48.7195 84.5722 48.6681 84.5722 48.6019V48.5798H87.893V48.6019C87.893 48.6681 87.9445 48.7195 88.0107 48.7195H89.3934C89.4559 48.7195 89.5111 48.6681 89.5111 48.6019V48.5798H91.0005L90.9895 49.0285H90.8497C90.7651 49.0285 90.6879 49.102 90.6879 49.1903V49.9331C90.6879 50.0177 90.7651 50.0949 90.8497 50.0949H93.3137C93.3982 50.0949 93.4755 50.0177 93.4755 49.9331V49.1903C93.4755 49.102 93.3982 49.0285 93.3137 49.0285H93.1739L93.1629 48.7195H94.1816C94.2478 48.7195 94.2992 48.6681 94.2992 48.6019V48.5798H97.0647V48.6019C97.0647 48.6681 97.1162 48.7195 97.1824 48.7195H99.5508C99.6133 48.7195 99.6684 48.6681 99.6684 48.6019V48.5798H101.176V48.6019C101.176 48.6681 101.231 48.7195 101.294 48.7195H102.677C102.743 48.7195 102.794 48.6681 102.794 48.6019V48.5798H106.428V48.6019C106.428 48.6681 106.479 48.7195 106.545 48.7195H107.928C107.991 48.7195 108.046 48.6681 108.046 48.6019V48.5798H109.94C109.973 48.5173 110.028 48.4842 110.08 48.4842Z" fill="#FFB037"/>
      </g>

      {/* ── House/temple big ── */}
      <mask id="lm12" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="106" y="34" width="17" height="16">
        <path d="M106.626 34.1523H122.16V50.1404H106.626V50.1404Z" fill="white"/>
      </mask>
      <g mask="url(#lm12)">
        <path d="M114.367 39.5859L107.188 43.7783V48.4929C107.188 48.7834 107.42 49.0188 107.703 49.0188H121.031C121.314 49.0188 121.546 48.7834 121.546 48.4929V43.7783L114.367 39.5859Z" fill="#FFD983"/>
        <path d="M121.542 44.2999C121.458 44.2999 121.37 44.2778 121.289 44.2337L114.368 40.1884L107.443 44.2337C107.2 44.3771 106.884 44.2888 106.744 44.0388C106.604 43.785 106.689 43.4651 106.935 43.3216L114.114 39.1293C114.272 39.0373 114.463 39.0373 114.621 39.1293L121.8 43.3216C122.046 43.4651 122.131 43.785 121.991 44.0388C121.895 44.2079 121.723 44.2999 121.542 44.2999ZM116.931 37.4891C116.817 37.4891 116.706 37.4523 116.611 37.3751L114.368 35.54L112.124 37.3751C111.904 37.5553 111.58 37.5185 111.403 37.2942C111.227 37.0662 111.264 36.7352 111.484 36.555L114.048 34.4588C114.235 34.308 114.5 34.308 114.688 34.4588L117.251 36.555C117.471 36.7352 117.508 37.0662 117.332 37.2905C117.229 37.4229 117.082 37.4891 116.931 37.4891Z" fill="#DD2E44"/>
      </g>
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

function Spinner() {
  return <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />;
}

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [emailErr, setEmailErr] = useState(false);
  const [passErr, setPassErr]   = useState(false);
  const [fadeIn, setFadeIn]     = useState(false);

  useEffect(() => { if (user) navigate("/", { replace: true }); }, [user, navigate]);
  useEffect(() => { const t = setTimeout(() => setFadeIn(true), 50); return () => clearTimeout(t); }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setEmailErr(false); setPassErr(false);
    if (!email.trim()) { setEmailErr(true); setError("Email is required."); return; }
    if (!password)     { setPassErr(true);  setError("Password is required."); return; }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) { navigate("/", { replace: true }); }
    else { setError(result.error ?? "Login failed."); setEmailErr(true); setPassErr(true); }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" style={{ backgroundColor: "#F5EFE6" }}>

      {/* Egyptian hieroglyphic background */}
      <div
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          backgroundImage: "url('/images/egyptian-pattern.png')",
          backgroundRepeat: "repeat",
          backgroundSize: "920px",
          backgroundPosition: "center",
          mixBlendMode: "multiply",
          opacity: 1,
        }}
      />

      {/* Login card */}
      <div
        style={{
          opacity: fadeIn ? 1 : 0,
          transform: fadeIn ? "translateY(0)" : "translateY(16px)",
          transition: "opacity 0.5s ease, transform 0.5s ease",
        }}
        className="relative z-10 w-full max-w-[420px] mx-5"
      >
        <div
          className="bg-white rounded-[24px] px-9 py-9 shadow-[0_8px_48px_rgba(197,137,64,0.18),0_2px_12px_rgba(0,0,0,0.07)]"
          style={{ borderTop: "3px solid #C58940" }}
        >

          {/* Logo — centered, same size as Figma */}
          <div className="flex justify-center mb-5">
            <ZoorLogo />
          </div>

          {/* Heading — no subtitle, matches Figma */}
          <h1 className="text-[28px] font-bold text-[#111827] text-center mb-6">Log in</h1>

          <form onSubmit={handleLogin} className="space-y-4" noValidate>

            {/* Email */}
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailErr(false); setError(""); }}
                placeholder="Zoor@gmail.com"
                className={`h-[48px] w-full rounded-[10px] border px-4 text-[14px] outline-none transition-all duration-200 placeholder:text-[#C9C9C9] bg-white ${
                  emailErr
                    ? "border-red-400 focus:ring-2 focus:ring-red-200"
                    : "border-[#D6B07A] focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/15"
                }`}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPassErr(false); setError(""); }}
                  placeholder="••••••••••••"
                  className={`h-[48px] w-full rounded-[10px] border px-4 pr-12 text-[14px] outline-none transition-all duration-200 placeholder:text-[#C9C9C9] bg-white ${
                    passErr
                      ? "border-red-400 focus:ring-2 focus:ring-red-200"
                      : "border-[#D6B07A] focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/15"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#C58940] transition-colors"
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 rounded-[8px] bg-red-50 border border-red-200 px-3 py-2.5 text-[13px] text-red-600" style={{ animation: "shake 0.3s ease" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="flex-shrink-0">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {/* Remember me — small checkbox, matches Figma */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none w-fit pt-1">
              <div
                onClick={() => setRemember(!remember)}
                className={`w-[18px] h-[18px] rounded-[4px] border-2 flex items-center justify-center flex-shrink-0 transition-all duration-150 ${
                  remember ? "bg-[#C58940] border-[#C58940]" : "border-[#D6B07A] bg-white"
                }`}
              >
                {remember && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                )}
              </div>
              <span className="text-[13px] text-[#6B7280]">Remember me</span>
            </label>

            {/* Login button — full width, gold, matches Figma */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-[48px] rounded-[10px] bg-[#C58940] text-white text-[15px] font-semibold hover:bg-[#B07A38] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-80 disabled:cursor-not-allowed mt-1"
            >
              {loading ? <><Spinner /> Logging in…</> : "Log in"}
            </button>

          </form>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%      { transform: translateX(-5px); }
          40%      { transform: translateX(5px); }
          60%      { transform: translateX(-3px); }
          80%      { transform: translateX(3px); }
        }
      `}</style>
    </div>
  );
}
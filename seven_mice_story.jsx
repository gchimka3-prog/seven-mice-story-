import { useState, useRef, useEffect } from "react";

const PARAGRAPHS = [
  "Эрт урьд цагт долоон бор хулгана ахан дүүс байжээ. Тэд маш эвтэй найртай, үргэлж бие биедээ тусалдаг байв.",
  "Нэгэн өдөр долоон бор хулгана хамтдаа хоол эрж явтал замд нь том шар бяслаг хэвтэж байв. Хулганууд маш их баярлав.",
  "Хамгийн том ах хулгана нь: «За, дүү нар минь! Цөмөөрөө энэ бяслагийг тэгш хувааж идье» гэв.",
  "Гэтэл гэнэт хажуунаас нь нэгэн зальжин улаан муур гарч ирэв. Муур хулганууд руу харан шүлсээ гоожуулж: «Та нарыг цөмийг чинь нэг үмхээд л идчихье дээ!» гэж архирлаа.",
  "Долоон бор хулгана огт айсангүй. Тэд бие бие рүүгээ харан толгой дохиод, муурын өөдөөс зэрэг дайрлаа. Нэг нь муурын сүүлнээс зууж, нөгөөдөх нь чихнээс нь хазаж, бусад нь хөлийг нь гижигдэв.",
  "Муур айсандаа «Мяу, мяу!» гэж орилоод, бяслагийг ч орхин хар эрчээрээ зугтааж оджээ.",
  "Долоон бор хулгана аюултай муурыг хөөж явуулаад, амттан бяслагаа дундаа хуваан, баяр хөөртэй цаджээ.",
];

const VOCAB = [
  { word: "эвтэй найртай", meaning: "Маш сайн найрамддаг, дотно" },
  { word: "зальжин", meaning: "Хуурамч, хоёр нүүртэй" },
  { word: "архирах", meaning: "Чанга дуугаар заналхийлэх" },
  { word: "гижигдэх", meaning: "Тоглох мэт зуурах, жиргэх" },
  { word: "хар эрчээрээ", meaning: "Маш хурдан, чадах чинээгээрээ" },
  { word: "цадах", meaning: "Хоол хүнсийг идэж дуусах" },
];

const EXERCISES = [
  { q: "Долоон бор хулгана ахан _____ байжээ.", a: "дүүс", opts: ["дүүс", "найз", "дайсан", "хөрш"] },
  { q: "Замд нь том шар _____ хэвтэж байв.", a: "бяслаг", opts: ["талх", "бяслаг", "мах", "алим"] },
  { q: "Хулганууд муурын өөдөөс ямар байдлаар дайрав?", a: "зэрэг дайрлаа", opts: ["нэг нэгээрээ", "зугтсан", "зэрэг дайрлаа", "айж чичирсэн"] },
  { q: "Муур юу хийгээд зугтсан бэ?", a: "Мяу мяу гэж орилоод", opts: ["чимээгүй зугтсан", "Мяу мяу гэж орилоод", "хулгананд хүлцэл гуйсан", "бяслагаа идсэн"] },
];

const TF = [
  { s: "Хулганууд нэг нэгээрээ дайрсан.", a: false },
  { s: "Муур бяслагийг орхиод зугтсан.", a: true },
  { s: "Хулганууд бяслагаа муурт өгсөн.", a: false },
  { s: "Долоон хулгана хамтдаа муурыг дийлсэн.", a: true },
];

const SUGGESTIONS = [
  "Үлгэрийн гол сургамж юу вэ?",
  "Хулганууд яагаад айсангүй вэ?",
  "Зальжин муур яагаад ялагдсан бэ?",
  "Хамтын ажиллагаа чухал уу?",
  "Энэ үлгэрийн баатар хэн бэ?",
];

// ─── SVG Primitives ──────────────────────────────────────────────────────────

const Mouse = ({ x, y, dir = 1, happy = true, size = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${dir * size},${size})`}>
    <path d="M-14,2 Q-26,-4 -21,-17" stroke="#6B4535" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <ellipse cx="0" cy="0" rx="14" ry="9" fill="#8B6555" />
    <circle cx="13" cy="-3" r="8" fill="#8B6555" />
    <circle cx="9" cy="-10" r="4.2" fill="#8B6555" />
    <circle cx="9" cy="-10" r="2.6" fill="#D4907A" />
    <circle cx="17" cy="-10" r="4.2" fill="#8B6555" />
    <circle cx="17" cy="-10" r="2.6" fill="#D4907A" />
    <circle cx="19" cy="-4" r="2.1" fill="#1A1A1A" />
    <circle cx="20" cy="-5" r="0.7" fill="white" />
    <ellipse cx="22" cy="-0.5" rx="1.8" ry="1.5" fill="#D4907A" />
    {[[-2.5, -2.5], [-0.5, -0.5], [1.5, 1.5]].map(([dy1, dy2], i) => (
      <line key={i} x1="22" y1="-0.5" x2="29" y2={dy2} stroke="#555" strokeWidth="0.5" />
    ))}
    {happy
      ? <path d="M19,1 Q22,3.5 25,1" stroke="#6B4535" strokeWidth="0.8" fill="none" />
      : <path d="M19,2.5 Q22,0.5 25,2.5" stroke="#6B4535" strokeWidth="0.8" fill="none" />}
  </g>
);

const Cheese = ({ x, y, size = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${size})`}>
    <polygon points="0,22 62,22 31,-28" fill="#F5C842" stroke="#D4A017" strokeWidth="1.5" />
    <polygon points="2,22 62,22 31,-26" fill="#FFD83A" opacity="0.35" />
    <circle cx="22" cy="8" r="6" fill="#D4A017" opacity="0.4" />
    <circle cx="40" cy="13" r="4.2" fill="#D4A017" opacity="0.4" />
    <circle cx="14" cy="17" r="3" fill="#D4A017" opacity="0.4" />
    <circle cx="32" cy="1" r="3.5" fill="#D4A017" opacity="0.4" />
  </g>
);

const Cat = ({ x, y, flipX = false, scared = false }) => {
  const cc = "#C4442A", cd = "#922213", ce = "#E8887A";
  return (
    <g transform={`translate(${x},${y})${flipX ? " scale(-1,1)" : ""}`}>
      <ellipse cx="0" cy="0" rx="26" ry="17" fill={cc} />
      <line x1="-10" y1="-15" x2="-6" y2="14" stroke={cd} strokeWidth="2" opacity="0.35" />
      <line x1="6" y1="-15" x2="10" y2="14" stroke={cd} strokeWidth="2" opacity="0.35" />
      {scared
        ? <path d="M24,5 Q52,-15 46,-38" stroke={cc} strokeWidth="5" fill="none" strokeLinecap="round" />
        : <path d="M24,5 Q55,12 58,-6" stroke={cc} strokeWidth="5" fill="none" strokeLinecap="round" />}
      <circle cx="-20" cy="-13" r="16" fill={cc} />
      <polygon points="-33,-27 -26,-10 -16,-27" fill={cc} />
      <polygon points="-32,-26 -26,-13 -17,-26" fill={ce} />
      <polygon points="-8,-27 -15,-10 -3,-27" fill={cc} />
      <polygon points="-9,-26 -15,-13 -4,-26" fill={ce} />
      {scared ? (
        <>
          <ellipse cx="-26" cy="-14" rx="5" ry="6" fill="#FFD700" />
          <ellipse cx="-26" cy="-14" rx="1.2" ry="5" fill="#1A1A1A" />
          <ellipse cx="-14" cy="-14" rx="5" ry="6" fill="#FFD700" />
          <ellipse cx="-14" cy="-14" rx="1.2" ry="5" fill="#1A1A1A" />
        </>
      ) : (
        <>
          <ellipse cx="-26" cy="-14" rx="5" ry="3.5" fill="#FFD700" />
          <ellipse cx="-26" cy="-14" rx="3" ry="3" fill="#1A1A1A" />
          <ellipse cx="-14" cy="-14" rx="5" ry="3.5" fill="#FFD700" />
          <ellipse cx="-14" cy="-14" rx="3" ry="3" fill="#1A1A1A" />
          <path d="M-31,-21 Q-26,-24 -20,-21" stroke={cd} strokeWidth="1.5" fill="none" />
          <path d="M-19,-21 Q-14,-24 -8,-21" stroke={cd} strokeWidth="1.5" fill="none" />
        </>
      )}
      <polygon points="-20,-8 -17,-6 -14,-8" fill="#FF9999" />
      {scared
        ? <path d="M-20,-5 Q-17,-3 -14,-5" stroke="#555" strokeWidth="1" fill="none" />
        : <path d="M-26,-5 Q-20,-2 -14,-5" stroke="#555" strokeWidth="1.2" fill="none" />}
      <line x1="-20" y1="-7" x2="-40" y2="-10" stroke="#444" strokeWidth="0.9" />
      <line x1="-20" y1="-7" x2="-40" y2="-7" stroke="#444" strokeWidth="0.9" />
      <line x1="-14" y1="-7" x2="0" y2="-10" stroke="#444" strokeWidth="0.9" />
      <line x1="-14" y1="-7" x2="0" y2="-7" stroke="#444" strokeWidth="0.9" />
    </g>
  );
};

// ─── Scene Illustrations ────────────────────────────────────────────────────

const SkyBg = ({ color = "#DAF0FF" }) => (
  <>
    <rect width="500" height="200" fill={color} />
    <ellipse cx="75" cy="32" rx="42" ry="18" fill="white" opacity="0.9" />
    <ellipse cx="106" cy="24" rx="30" ry="20" fill="white" opacity="0.9" />
    <ellipse cx="360" cy="38" rx="38" ry="16" fill="white" opacity="0.9" />
    <ellipse cx="388" cy="28" rx="26" ry="18" fill="white" opacity="0.9" />
    <circle cx="455" cy="32" r="22" fill="#FFE066" opacity="0.85" />
  </>
);

const Ground = ({ y = 148, w = 500 }) => (
  <>
    <rect x="0" y={y} width={w} height={200 - y + 40} fill="#7CB87C" />
    <rect x="0" y={y - 6} width={w} height="10" fill="#93D48B" />
  </>
);

const Tree = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x="-5" y="0" width="10" height="36" fill="#8B6040" />
    <circle cx="0" cy="-22" r="24" fill="#5B8B5A" />
    <circle cx="-14" cy="-10" r="17" fill="#6B9B6A" />
    <circle cx="14" cy="-10" r="17" fill="#6B9B6A" />
  </g>
);

function Scene0() {
  const xs = [42, 90, 140, 195, 252, 310, 368];
  return (
    <svg viewBox="0 0 450 195" style={{ width: "100%", borderRadius: 14 }}>
      <SkyBg color="#DAF0FF" />
      <Tree x={20} y={118} s={0.8} />
      <Tree x={415} y={108} s={0.9} />
      <Ground y={150} w={450} />
      <ellipse cx="220" cy="158" rx="200" ry="10" fill="#D4C4A0" opacity="0.45" />
      {xs.map((x, i) => <Mouse key={i} x={x} y={148} dir={1} happy size={0.88} />)}
      <text x="225" y="55" textAnchor="middle" fontSize="13" fill="#FF8C42" opacity="0.7">✨ эвтэй найртай ✨</text>
    </svg>
  );
}

function Scene1() {
  return (
    <svg viewBox="0 0 450 195" style={{ width: "100%", borderRadius: 14 }}>
      <rect width="450" height="195" fill="#FFF5DC" />
      <Ground y={150} w={450} />
      <Cheese x={163} y={112} size={1.5} />
      {[135, 90, 52].map((x, i) => <Mouse key={i} x={x} y={148} dir={1} happy size={0.85} />)}
      {[292, 332, 378].map((x, i) => <Mouse key={i} x={x} y={148} dir={-1} happy size={0.85} />)}
      <Mouse x={225} y={155} dir={1} happy size={0.8} />
      <text x="194" y="96" textAnchor="middle" fontSize="22" opacity="0.8">⭐</text>
      <text x="255" y="92" textAnchor="middle" fontSize="16" opacity="0.8">⭐</text>
      <text x="165" y="103" textAnchor="middle" fontSize="14" opacity="0.7">✦</text>
    </svg>
  );
}

function Scene2() {
  return (
    <svg viewBox="0 0 450 195" style={{ width: "100%", borderRadius: 14 }}>
      <rect width="450" height="195" fill="#FFE8DC" />
      <rect width="450" height="195" fill="#FF3300" opacity="0.04" />
      <Ground y={150} w={450} />
      <Cheese x={172} y={118} size={1.0} />
      <Cat x={90} y={138} scared={false} />
      {[265, 300, 335, 370, 405, 240].map((x, i) => <Mouse key={i} x={x} y={148} dir={-1} happy={false} size={0.82} />)}
      <rect x="108" y="50" width="148" height="46" rx="10" fill="white" stroke="#C4442A" strokeWidth="1.5" />
      <polygon points="118,96 130,96 112,112" fill="white" />
      <polygon points="118,96 130,96 112,112" fill="white" stroke="#C4442A" strokeWidth="1.5" strokeLinejoin="round" />
      <text x="182" y="70" textAnchor="middle" fontSize="9.5" fill="#C4442A" fontWeight="bold">Та нарыг цөмийг чинь</text>
      <text x="182" y="86" textAnchor="middle" fontSize="9.5" fill="#C4442A" fontWeight="bold">нэг үмхээд идчихье дээ!</text>
    </svg>
  );
}

function Scene3() {
  return (
    <svg viewBox="0 0 450 195" style={{ width: "100%", borderRadius: 14 }}>
      <rect width="450" height="195" fill="#FFF0DC" />
      <Ground y={150} w={450} />
      {[0, 51, 103, 154, 205, 257, 308].map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const cx = 225, cy = 128;
        return <line key={i} x1={cx + 62 * Math.cos(rad)} y1={cy + 38 * Math.sin(rad)} x2={cx + 95 * Math.cos(rad)} y2={cy + 58 * Math.sin(rad)} stroke="#FFB347" strokeWidth="2.5" opacity="0.45" />;
      })}
      <Cat x={225} y={132} scared />
      <Mouse x={128} y={125} dir={1} happy={false} size={0.8} />
      <Mouse x={158} y={148} dir={1} happy={false} size={0.8} />
      <Mouse x={148} y={162} dir={1} happy={false} size={0.78} />
      <Mouse x={318} y={125} dir={-1} happy={false} size={0.8} />
      <Mouse x={296} y={148} dir={-1} happy={false} size={0.8} />
      <Mouse x={308} y={162} dir={-1} happy={false} size={0.78} />
      <Mouse x={225} y={168} dir={1} happy={false} size={0.75} />
      <text x="196" y="84" fontSize="18" opacity="0.75">💥</text>
      <text x="246" y="82" fontSize="16" opacity="0.75">⚡</text>
      <text x="224" y="76" fontSize="14" opacity="0.65">✦</text>
    </svg>
  );
}

function Scene4() {
  return (
    <svg viewBox="0 0 450 195" style={{ width: "100%", borderRadius: 14 }}>
      <rect width="450" height="195" fill="#EAFFD8" />
      <Ground y={150} w={450} />
      <g transform="translate(415,134) scale(0.5)"><Cat x={0} y={0} scared flipX /></g>
      <Cheese x={152} y={110} size={1.3} />
      {[65, 108, 148, 238, 282, 325, 368].map((x, i) => (
        <Mouse key={i} x={x} y={148} dir={i < 3 ? 1 : -1} happy size={0.85} />
      ))}
      <text x="200" y="68" fontSize="20" opacity="0.85">🎉</text>
      <text x="92" y="84" fontSize="14" opacity="0.7">⭐</text>
      <text x="310" y="82" fontSize="14" opacity="0.7">⭐</text>
      <text x="250" y="74" fontSize="13" opacity="0.7">✨</text>
    </svg>
  );
}

const SCENES = [Scene0, Scene1, Scene2, Scene3, Scene4];
const SCENE_META = [
  { title: "Долоон найз", sub: "Ахан дүүс хамт явна" },
  { title: "Аз олдлоо!", sub: "Том шар бяслаг олдлоо" },
  { title: "Аюул занал", sub: "Зальжин муур ирлээ" },
  { title: "Хамтын тэмцэл", sub: "Зэрэг дайрлаа!" },
  { title: "Ялалт!", sub: "Баяр хөөртэй цаджээ" },
];
const SCENE_EXCERPTS = [
  "Эрт урьд цагт долоон бор хулгана ахан дүүс байжээ. Тэд маш эвтэй найртай, үргэлж бие биедээ тусалдаг байв.",
  "Нэгэн өдөр хамтдаа хоол эрж явтал замд нь том шар бяслаг хэвтэж байв. Хулганууд маш их баярлаж, бяслагийг тэгш хувааж идэхийг зөвшөөрлөө.",
  "Гэтэл гэнэт хажуунаас нь нэгэн зальжин улаан муур гарч ирэв. «Та нарыг цөмийг чинь нэг үмхээд идчихье дээ!» гэж архирлаа.",
  "Долоон бор хулгана огт айсангүй. Зэрэг дайрч, нэг нь муурын сүүлнээс зуув, нөгөө нь чихнээс хазав, бусад нь хөлийг гижигдэв!",
  "Муур айсандаа «Мяу мяу!» гэж орилоод хар эрчээрээ зугтааж оджээ. Долоон хулгана амттан бяслагаа дундаа хуваан баяр хөөртэй цаджээ.",
];

// ─── CSS ─────────────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{background:#FFF8F0;font-family:'Nunito',sans-serif}
.wrap{max-width:660px;margin:0 auto;padding:16px;font-family:'Nunito',sans-serif}
.hdr{text-align:center;padding:18px 0 14px}
.hdr-title{font-size:28px;font-weight:900;color:#8B4513;letter-spacing:-0.5px}
.hdr-sub{font-size:13px;color:#B08060;margin-top:4px}
.tabs{display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap}
.tab{flex:1;min-width:130px;padding:10px 6px;border:2.5px solid #E0D0C0;border-radius:12px;
  cursor:pointer;font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;
  background:white;color:#8B6555;transition:all .18s;text-align:center}
.tab:hover{transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,.08)}
.t-scene.on{background:#FF8C42;color:white;border-color:#FF8C42;box-shadow:0 4px 14px rgba(255,140,66,.3)}
.t-story.on{background:#5B8B5A;color:white;border-color:#5B8B5A;box-shadow:0 4px 14px rgba(91,139,90,.3)}
.t-read.on{background:#4A7CC0;color:white;border-color:#4A7CC0;box-shadow:0 4px 14px rgba(74,124,192,.3)}
.t-qa.on{background:#A8456E;color:white;border-color:#A8456E;box-shadow:0 4px 14px rgba(168,69,110,.3)}
.card{background:white;border-radius:18px;padding:20px;margin-bottom:16px;
  box-shadow:0 2px 12px rgba(0,0,0,.06);border:1px solid rgba(0,0,0,.04)}
.sec{font-size:15px;font-weight:900;color:#8B4513;margin-bottom:12px}
.scene-nav{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
.nbtn{padding:9px 18px;background:#FF8C42;color:white;border:none;border-radius:10px;
  cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:13px;transition:all .15s}
.nbtn:hover{background:#E07030;transform:translateY(-1px)}
.nbtn:disabled{background:#DDD;cursor:not-allowed;transform:none}
.dots{display:flex;gap:7px;align-items:center}
.dot{width:10px;height:10px;border-radius:50%;background:#E0D0C0;cursor:pointer;transition:all .2s}
.dot.on{background:#FF8C42;transform:scale(1.2)}
.scene-info{text-align:center;margin-bottom:10px}
.scene-title{font-size:19px;font-weight:900;color:#8B4513}
.scene-sub{font-size:12px;color:#AA8866;margin-top:2px}
.scene-excerpt{font-size:13.5px;color:#5A4030;line-height:1.75;padding:10px 0 0}
.para{padding:11px 14px;border-radius:12px;line-height:1.75;font-size:14.5px;
  color:#4A3020;margin-bottom:7px;cursor:pointer;transition:background .25s;border-left:3px solid transparent}
.para:hover{background:#FFF8F0}
.para.lit{background:#FFF0D0;border-left-color:#FF8C42}
.para-num{font-size:11px;color:#CCC;margin-right:8px}
.para.lit .para-num{color:#FF8C42}
.sbtn{display:inline-flex;align-items:center;gap:9px;padding:11px 22px;border-radius:12px;
  border:none;cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:14px;
  background:#5B8B5A;color:white;margin-bottom:16px;transition:all .2s}
.sbtn:hover{background:#487044}
.sbtn.stop{background:#C0392B}
.sbtn.stop:hover{background:#A02828}
.tip{font-size:11.5px;color:#AAA;text-align:center;margin-top:10px}
.vocab{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid #F5EDE5;align-items:flex-start}
.vw{font-weight:800;color:#FF8C42;min-width:130px;font-size:13.5px;flex-shrink:0}
.vm{color:#6B5040;font-size:13px;line-height:1.5}
.qrow{margin-bottom:18px}
.ql{font-weight:800;color:#4A3020;font-size:14px;margin-bottom:8px}
.qopt{display:block;width:100%;text-align:left;padding:10px 14px;margin:5px 0;
  border:2px solid #E0D0C0;border-radius:10px;cursor:pointer;
  font-family:'Nunito',sans-serif;font-size:13.5px;background:white;color:#4A3020;
  transition:all .15s}
.qopt:hover:not(:disabled){border-color:#4A7CC0;background:#F0F5FF}
.qopt.sel{border-color:#4A7CC0;background:#EBF2FF}
.qopt.ok{border-color:#5B8B5A!important;background:#EAFADF!important;color:#2A6020!important;font-weight:700}
.qopt.ng{border-color:#C0392B!important;background:#FFE8E5!important;color:#8B1A1A!important}
.cbtn{padding:10px 24px;background:#4A7CC0;color:white;border:none;border-radius:10px;
  cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:13.5px;
  transition:all .15s;margin-top:10px}
.cbtn:hover{background:#3A6BAF}
.cbtn:disabled{background:#CCC;cursor:not-allowed}
.rbtn{padding:10px 24px;background:white;color:#4A7CC0;border:2px solid #4A7CC0;border-radius:10px;
  cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:13.5px;margin:10px 0 0 8px}
.rbtn:hover{background:#F0F5FF}
.tfrow{margin-bottom:14px}
.tfl{font-size:13.5px;color:#4A3020;margin-bottom:7px}
.tfb{padding:8px 18px;border-radius:9px;border:2px solid #E0D0C0;cursor:pointer;
  font-family:'Nunito',sans-serif;font-weight:800;font-size:13px;
  background:white;color:#4A3020;margin-right:7px;transition:all .15s}
.tfb:hover:not(:disabled){transform:translateY(-1px)}
.tfb.st{border-color:#5B8B5A;background:#EAFADF;color:#2A6020}
.tfb.sf{border-color:#C0392B;background:#FFE8E5;color:#8B1A1A}
.tfb.ct{border-color:#5B8B5A;background:#5B8B5A;color:white}
.tfb.cf{border-color:#C0392B;background:#C0392B;color:white}
.score{display:inline-block;padding:3px 12px;border-radius:20px;font-size:12.5px;font-weight:800;margin-left:8px}
.chat-area{height:280px;overflow-y:auto;padding:12px;background:#FFF5F0;border-radius:12px;margin-bottom:12px;scroll-behavior:smooth}
.msg{margin-bottom:10px}
.msg-u{text-align:right}
.bub{display:inline-block;padding:10px 14px;border-radius:14px;max-width:82%;font-size:13.5px;line-height:1.55}
.msg-u .bub{background:#A8456E;color:white;border-bottom-right-radius:4px}
.msg-a .bub{background:white;color:#4A3020;border:1px solid #F0DDD5;border-bottom-left-radius:4px}
.cinput-row{display:flex;gap:8px}
.cinput{flex:1;padding:10px 14px;border:2px solid #E0D0C0;border-radius:10px;
  font-family:'Nunito',sans-serif;font-size:14px;outline:none;transition:border .15s}
.cinput:focus{border-color:#A8456E}
.csend{padding:10px 18px;background:#A8456E;color:white;border:none;border-radius:10px;
  cursor:pointer;font-weight:900;font-size:18px;transition:all .15s}
.csend:hover{background:#8A3558}
.csend:disabled{background:#CCC;cursor:not-allowed}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px}
.chip{padding:6px 13px;background:white;border:1.5px solid #F0B0CC;border-radius:20px;
  cursor:pointer;font-family:'Nunito',sans-serif;font-size:12px;color:#A8456E;font-weight:700;
  transition:all .15s}
.chip:hover{background:#FFF0F5;border-color:#A8456E;transform:translateY(-1px)}
.loading::after{content:'…';animation:ell 1.2s infinite}
@keyframes ell{0%,100%{content:'…'}33%{content:'……'}66%{content:'………'}}
.footer{text-align:center;padding:14px 0 6px;color:#CCC;font-size:12px}
`;

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("scene");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activePara, setActivePara] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const [exAns, setExAns] = useState({});
  const [exChecked, setExChecked] = useState(false);
  const [tfAns, setTfAns] = useState({});
  const [tfChecked, setTfChecked] = useState(false);
  const [msgs, setMsgs] = useState([
    { role: "assistant", content: "Сайн байна уу! 🐭 Би «Долоон бор хулгана» үлгэрийн талаар таны асуултад хариулах бэлэн байна. Доорх товчнуудаас сонгох буюу өөрийн асуулт бичээрэй!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  function stopSpeech() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setActivePara(-1);
  }

  function readParagraph(text, onEnd) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "mn-MN";
    u.rate = 0.82;
    u.pitch = 1.05;
    u.onend = onEnd || null;
    u.onerror = onEnd || null;
    window.speechSynthesis.speak(u);
  }

  function speakAll() {
    if (speaking) { stopSpeech(); return; }
    setSpeaking(true);
    let i = 0;
    function next() {
      if (i >= PARAGRAPHS.length) { setSpeaking(false); setActivePara(-1); return; }
      setActivePara(i);
      readParagraph(PARAGRAPHS[i], () => { i++; next(); });
    }
    next();
  }

  function speakOne(text) {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    readParagraph(text);
  }

  async function sendChat(text) {
    const msg = text || chatInput.trim();
    if (!msg || chatLoading) return;
    setChatInput("");
    const history = [...msgs, { role: "user", content: msg }];
    setMsgs(history);
    setChatLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 600,
          system: `Та "Долоон бор хулгана" Монгол хүүхдийн үлгэрийн талаар хүүхдэд тусалдаг ухаалаг, хөгжилтэй туслах юм. Үлгэрийн агуулга: Долоон бор хулгана ахан дүүс хамтдаа хоол эрж явтал том шар бяслаг олов. Хамгийн том ах нь тэгш хуваахыг санал болгов. Гэтэл зальжин улаан муур ирж «Та нарыг цөмийг чинь идчихье!» гэж заналхийллаа. Хулганууд огт айсангүй, зэрэг дайрч муурыг зугтааллаа. Дараа нь бяслагаа хуваан баяртайгаар цаджээ. Гол сургамж: Нэгдэл хүч, хамтын ажиллагаа ялалтад хүргэнэ. Богино (3-5 өгүүлбэр), тод, хөгжилтэй, хүүхдэд тохирсон Монгол хэлээр хариулна уу. Хэрэгтэй бол emoji ашиглаж болно.`,
          messages: history.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c => c.text || "").join("") || "Уучлаарай, алдаа гарлаа. Дахин оролдоно уу.";
      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: "assistant", content: "⚠️ Сүлжээний алдаа гарлаа. Дахин оролдоно уу." }]);
    }
    setChatLoading(false);
  }

  const SceneComp = SCENES[sceneIdx];
  const exScore = exChecked ? EXERCISES.filter((e, i) => exAns[i] === e.a).length : null;
  const tfScore = tfChecked ? TF.filter((t, i) => (tfAns[i] === true) === t.a).length : null;

  return (
    <div className="wrap">
      <style>{CSS}</style>

      <div className="hdr">
        <div className="hdr-title">🐭 Долоон бор хулгана</div>
        <div className="hdr-sub">Монгол хүүхдийн үлгэр · Интерактив сурах орчин</div>
      </div>

      <div className="tabs">
        {[
          { id: "scene", cls: "t-scene", label: "👁 Дүрслэл" },
          { id: "story", cls: "t-story", label: "🎵 Яриа" },
          { id: "read",  cls: "t-read",  label: "📝 Унших, бичих" },
          { id: "qa",    cls: "t-qa",    label: "🤸 Асуулт хариулт" },
        ].map(t => (
          <button key={t.id} className={`tab ${t.cls}${tab === t.id ? " on" : ""}`}
                  onClick={() => { if (speaking) stopSpeech(); setTab(t.id); }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: SCENE ── */}
      {tab === "scene" && (
        <>
          <div className="card">
            <div className="scene-info">
              <div className="scene-title">{SCENE_META[sceneIdx].title}</div>
              <div className="scene-sub">{SCENE_META[sceneIdx].sub}</div>
            </div>
            <SceneComp />
            <p className="scene-excerpt">{SCENE_EXCERPTS[sceneIdx]}</p>
            <div className="scene-nav">
              <button className="nbtn" onClick={() => setSceneIdx(i => i - 1)} disabled={sceneIdx === 0}>← Өмнөх</button>
              <div className="dots">
                {SCENES.map((_, i) => (
                  <div key={i} className={`dot${i === sceneIdx ? " on" : ""}`} onClick={() => setSceneIdx(i)} />
                ))}
              </div>
              <button className="nbtn" onClick={() => setSceneIdx(i => i + 1)} disabled={sceneIdx === SCENES.length - 1}>Дараах →</button>
            </div>
          </div>
        </>
      )}

      {/* ── TAB: STORY / TTS ── */}
      {tab === "story" && (
        <div className="card">
          <div className="sec">🎵 Дуугаар уншуулах</div>
          <button className={`sbtn${speaking ? " stop" : ""}`} onClick={speakAll}>
            {speaking ? "⏹ Зогсоох" : "▶ Бүгдийг уншуулах"}
            <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.85 }}>
              {speaking ? "— уншиж байна…" : "— бүх үлгэрийг уншина"}
            </span>
          </button>
          <div>
            {PARAGRAPHS.map((p, i) => (
              <div key={i} className={`para${activePara === i ? " lit" : ""}`}
                   onClick={() => speakOne(p)}>
                <span className="para-num">{activePara === i ? "🔊" : `${i + 1}.`}</span>
                {p}
              </div>
            ))}
          </div>
          <p className="tip">💡 Хэсэг дээр дарж тус тусад нь уншуулна уу</p>
        </div>
      )}

      {/* ── TAB: READ & WRITE ── */}
      {tab === "read" && (
        <>
          {/* Vocabulary */}
          <div className="card">
            <div className="sec">📚 Шинэ үгийн сан</div>
            {VOCAB.map((v, i) => (
              <div key={i} className="vocab" style={i === VOCAB.length - 1 ? { borderBottom: "none" } : {}}>
                <span className="vw">{v.word}</span>
                <span className="vm">{v.meaning}</span>
              </div>
            ))}
          </div>

          {/* Multiple choice */}
          <div className="card">
            <div className="sec">
              ✏️ Зөв хариултыг сонго
              {exScore !== null && (
                <span className="score" style={{
                  background: exScore >= 3 ? "#E8F8E0" : "#FFE8E5",
                  color: exScore >= 3 ? "#2A6020" : "#8B1A1A"
                }}>
                  {exScore}/{EXERCISES.length} ✓
                </span>
              )}
            </div>
            {EXERCISES.map((ex, i) => (
              <div key={i} className="qrow">
                <div className="ql">{i + 1}. {ex.q}</div>
                {ex.opts.map(opt => {
                  let cls = "qopt";
                  if (!exChecked && exAns[i] === opt) cls += " sel";
                  if (exChecked && opt === ex.a) cls += " ok";
                  else if (exChecked && exAns[i] === opt && opt !== ex.a) cls += " ng";
                  return (
                    <button key={opt} className={cls} disabled={exChecked}
                            onClick={() => setExAns(p => ({ ...p, [i]: opt }))}>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ))}
            {!exChecked
              ? <button className="cbtn" disabled={Object.keys(exAns).length < EXERCISES.length} onClick={() => setExChecked(true)}>Шалгах ✓</button>
              : <button className="rbtn" onClick={() => { setExChecked(false); setExAns({}); }}>Дахин ↺</button>}
          </div>

          {/* True / False */}
          <div className="card">
            <div className="sec">
              ✅ Зөв үү, буруу юу?
              {tfScore !== null && (
                <span className="score" style={{
                  background: tfScore >= 3 ? "#E8F8E0" : "#FFE8E5",
                  color: tfScore >= 3 ? "#2A6020" : "#8B1A1A"
                }}>
                  {tfScore}/{TF.length} ✓
                </span>
              )}
            </div>
            {TF.map((item, i) => {
              const ua = tfAns[i];
              return (
                <div key={i} className="tfrow">
                  <div className="tfl">{i + 1}. {item.s}</div>
                  {[true, false].map(v => {
                    let cls = "tfb";
                    if (!tfChecked && ua === v) cls += v ? " st" : " sf";
                    if (tfChecked) {
                      const correct = v === item.a;
                      const chosen = ua === v;
                      if (chosen && correct) cls += " ct";
                      else if (chosen && !correct) cls += " cf";
                      else if (!chosen && correct) cls += " ct";
                    }
                    return (
                      <button key={String(v)} className={cls} disabled={tfChecked}
                              onClick={() => setTfAns(p => ({ ...p, [i]: v }))}>
                        {v ? "✅ Зөв" : "❌ Буруу"}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {!tfChecked
              ? <button className="cbtn" disabled={Object.keys(tfAns).length < TF.length} onClick={() => setTfChecked(true)}>Шалгах ✓</button>
              : <button className="rbtn" onClick={() => { setTfChecked(false); setTfAns({}); }}>Дахин ↺</button>}
          </div>
        </>
      )}

      {/* ── TAB: Q&A ── */}
      {tab === "qa" && (
        <div className="card">
          <div className="sec">🤸 Бүтээлч асуулт хариулт</div>
          <p style={{ fontSize: 13, color: "#AA8866", marginBottom: 12 }}>
            Үлгэрийн талаар дурын асуулт асуугаарай!
          </p>
          <div className="chips">
            {SUGGESTIONS.map((q, i) => (
              <button key={i} className="chip" onClick={() => sendChat(q)} disabled={chatLoading}>{q}</button>
            ))}
          </div>
          <div className="chat-area">
            {msgs.map((m, i) => (
              <div key={i} className={`msg msg-${m.role === "user" ? "u" : "a"}`}>
                <div className="bub" style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
              </div>
            ))}
            {chatLoading && (
              <div className="msg msg-a">
                <div className="bub"><span className="loading">Бодож байна</span></div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="cinput-row">
            <input className="cinput" value={chatInput} placeholder="Асуулт бичнэ үү…"
                   onChange={e => setChatInput(e.target.value)}
                   onKeyDown={e => e.key === "Enter" && sendChat()} />
            <button className="csend" disabled={chatLoading || !chatInput.trim()} onClick={() => sendChat()}>➤</button>
          </div>
        </div>
      )}

      <div className="footer">🐭 Долоон бор хулгана · Монгол хүүхдийн үлгэр</div>
    </div>
  );
}

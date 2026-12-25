// ===== සංවිධායක සැකසුම් — Deploy කිරීමට පෙර පුරවන්න =====
const CONFIG = {
  organizer: "",   // සංවිධායකගේ නම
  whatsapp: "",    // උදා: "947XXXXXXXX"
  endDate: "",     // උදා: "2027-04-20"
  tokenInfo: ""    // ටෝකන් වල වටිනාකම සහ භාවිතය
};
const PRIZES = [10000, 20000, 30000, 40000];
const KEY = "avurudu2027";
const $ = id => document.getElementById(id);

let state = {phone:"", done:0, prize:null, page:1};
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch(e){}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){} };

const ready = CONFIG.organizer && CONFIG.whatsapp && CONFIG.endDate && CONFIG.tokenInfo;
const ended = () => CONFIG.endDate && new Date() > new Date(CONFIG.endDate + "T23:59:59+05:30");
const fmt = n => n.toLocaleString("en-US") + " ටෝකන්";

document.querySelectorAll(".terms").forEach(el => {
  const lines = [
    "සංවිධායක: " + (CONFIG.organizer || "තවම ප්‍රකාශ කර නැත"),
    "අවසන් දිනය: " + (CONFIG.endDate || "තවම ප්‍රකාශ කර නැත"),
    "ටෝකන් විස්තර: " + (CONFIG.tokenInfo || "තවම ප්‍රකාශ කර නැත"),
    "රෝදයේ ප්‍රතිඵලය ත්‍යාගයක් ලැබීමේ සහතිකයක් නොවේ.",
    "සංවිධායක විසින් සුදුසුකම් පරීක්ෂා කර තහවුරු කළ පසු පමණක් ටෝකන් නිකුත් වේ.",
    "එක් දුරකථන අංකයකට එක් ඉල්ලීමක් පමණි."
  ];
  lines.forEach(t => el.appendChild(document.createElement("p")).textContent = t);
});

function show(n){
  state.page = n; save();
  for (let i=1;i<=5;i++) $("s"+i).hidden = i !== n;
  document.querySelectorAll(".prize").forEach(e => e.textContent = state.prize ? fmt(state.prize) : "");
  $("myphone").textContent = state.phone;
  if (n === 2) renderSteps();
  if (n === 4) confetti();
  scrollTo(0,0);
}

$("go1").onclick = () => {
  const p = $("phone").value.replace(/[\s-]/g,"");
  if (!/^(?:0|\+?94)7[0-8]\d{7}$/.test(p)) {
    $("err").textContent = "වලංගු ජංගම අංකයක් ඇතුළත් කරන්න. උදා: 0771234567";
    return;
  }
  $("err").textContent = "";
  state.phone = p; show(2);
};

function renderSteps(){
  const names = ["1️⃣ පළමු","2️⃣ දෙවන","3️⃣ තෙවන"];
  const list = $("steps");
  list.innerHTML = "";
  names.forEach((name,i) => {
    const li = list.appendChild(document.createElement("li"));
    const share = li.appendChild(document.createElement("button"));
    share.className = "wa";
    share.textContent = name + " Group එකට Share කරන්න";
    share.disabled = i > state.done;
    const label = li.appendChild(document.createElement("label"));
    label.className = "chk";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = i < state.done;
    box.disabled = true;
    if (state.opened === i) box.disabled = false;
    label.append(box, " මම මෙය යැවුවා (තහවුරු කර නැත)");
    share.onclick = () => {
      const msg = "🌺 2027 අලුත් අවුරුදු ටෝකන් තරගය! කොන්දේසි කියවා සහභාගී වන්න: " + location.origin + location.pathname;
      open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
      if (i === state.done) { state.opened = i; save(); box.disabled = false; }
    };
    box.onchange = () => { state.done = i+1; state.opened = null; renderSteps(); save(); };
  });
  $("bar").value = state.done;
  $("count").textContent = "ඔබ දැන්වූ පියවර: " + state.done + " / 3";
  $("go2").disabled = state.done < 3;
}
$("go2").onclick = () => show(state.prize ? 4 : 3);

PRIZES.forEach((v,i) => {
  const s = $("wheel").appendChild(document.createElement("span"));
  s.textContent = v.toLocaleString("en-US");
  s.style.transform = `rotate(${i*90+45}deg)`;
});

let audio;
function beep(freq, when){
  if (!audio || !$("sound").checked) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + when;
  o.frequency.value = freq;
  g.gain.setValueAtTime(.12, t);
  g.gain.exponentialRampToValueAtTime(.001, t + .08);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + .09);
}

$("spin").onclick = () => {
  if (state.prize) return show(4);
  $("spin").disabled = true;
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){}
  const r = new Uint32Array(1);
  crypto.getRandomValues(r);
  const i = r[0] % 4;            // 2^32, 4 න් බෙදේ: පක්ෂග්‍රාහී නොවේ
  state.prize = PRIZES[i]; save();
  $("wheel").style.transform = `rotate(${360*7 - (i*90+45)}deg)`;
  for (let k=0;k<30;k++) beep(700, 4.6 * (k/30) ** 2);
  setTimeout(() => { [523,659,784].forEach((f,k) => beep(f,k*.12)); setTimeout(() => show(4), 700); }, 5100);
};

$("go4").onclick = () => show(5);

const claim = $("claim");
if (!ready || ended()) {
  claim.disabled = true;
  claim.textContent = ended() ? "තරගය අවසන් වී ඇත" : "ත්‍යාග ඉල්ලීම් තවම විවෘත කර නැත";
}
claim.onclick = () => {
  const msg = `අවුරුදු ටෝකන් ඉල්ලීම\nඅංකය: ${state.phone}\nප්‍රතිඵලය: ${fmt(state.prize)}`;
  open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
};

function piece(cls){
  const e = $("fx").appendChild(document.createElement("i"));
  e.className = cls;
  e.style.left = Math.random()*100 + "vw";
  return e;
}
["🌺","🌼","🪘","🌸","✨","🌺","🌼","🪘"].forEach(c => {
  const e = piece("");
  e.textContent = c;
  e.style.animationDuration = 9 + Math.random()*8 + "s";
  e.style.animationDelay = -Math.random()*12 + "s";
});
function confetti(){
  for (let k=0;k<70;k++){
    const e = piece("c");
    e.style.background = ["#ffc93c","#f47b20","#12704a","#fff","#d81b60"][k%5];
    e.style.animationDuration = 2 + Math.random()*3 + "s";
    setTimeout(() => e.remove(), 5000);
  }
}

// නැවත පැමිණෙන විට නතර වූ තැනින් ආරම්භ කරන්න
let start = state.phone ? state.page : 1;
if (state.prize && start === 3) start = 4;
if (state.prize) $("wheel").style.transform = `rotate(${-(PRIZES.indexOf(state.prize)*90+45)}deg)`;
show(start);

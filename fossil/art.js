// 화면에 쓰는 그림들 (굵은 선 스티커 그림). art('dino') 처럼 불러요
const ART={
dino:['0 0 230 172',`<path fill="#7cc95a" d="M6 146C30 128 34 72 92 66c26-3 34 6 42-4 8-12 2-30 8-42 10-20 52-20 62 2 8 20-10 32-30 32 0 34 0 62-18 78v34h-26v-24H86v24H58v-30c-16 0-34 4-52 10z"/><path fill="#fff3b8" stroke="none" d="M96 138c-2-18 40-20 44-60 12 22 12 52-2 60z"/><path fill="#c98a4b" d="M144 14C146-12 192-14 200 12z"/><path d="M134 15h80"/><circle cx="182" cy="27" r="5" fill="#3a2417" stroke="none"/><circle cx="168" cy="38" r="6" fill="#ff9aa8" stroke="none"/><path d="M184 42q8 3 12-4M62 88h.1M82 80h.1M104 84h.1M76 102h.1" stroke-width="7"/>`],
ammonite:['0 0 100 100',`<circle cx="50" cy="50" r="44" fill="#fff0cf"/><path fill="none" d="M94 50C94 20 62 10 40 20 14 34 18 76 48 80c26 2 36-32 16-46-18-10-36 8-26 24 8 10 22 2 18-8M50 6v12M20 18l9 9M6 50h13M20 82l10-10M52 94V80M82 80l-10-9"/>`],
trilobite:['0 0 80 110',`<path fill="#fff0cf" d="M40 4C10 4 4 30 8 44c-4 30 10 62 32 62s36-32 32-62C76 30 70 4 40 4z"/><path fill="none" d="M8 42c20-10 44-10 64 0M28 38c-4 26 0 50 12 66 12-16 16-40 12-66M8 58h20M52 58h20M12 74h17M51 74h17M20 90h14M46 90h14"/><circle cx="24" cy="26" r="4" fill="#3a2417"/><circle cx="56" cy="26" r="4" fill="#3a2417"/>`],
check:['0 0 60 50',`<path fill="none" d="M8 26l16 16L52 8" stroke-width="11"/>`],
bone:['0 0 130 60',`<path fill="#fff0cf" d="M30 22C28 2 4 4 8 22c-10 8-2 26 10 20 4 16 22 14 20-4h54c-2 18 16 20 20 4 12 6 20-12 10-20 4-18-20-20-22 0z"/>`],
leaf:['0 0 110 90',`<path fill="none" d="M8 84C40 70 80 40 100 8M30 74L16 52M46 64L30 36M62 52L48 22M78 38L68 12M34 72l28 8M50 61l30 6M66 48l28 2M80 34l24-6" stroke-width="8"/>`],
foot:['0 0 80 90',`<path fill="#fff0cf" d="M40 86C16 84 24 60 22 52 10 42 2 26 10 20c8-4 14 10 20 20C30 24 30 4 40 4s10 20 10 36c6-10 12-24 20-20 8 6 0 22-12 32-2 8 6 32-18 34z"/>`]};
const art=(n,w,s='')=>`<svg class="art" aria-hidden="true" viewBox="${ART[n][0]}" width="${w}" style="${s}" fill="none" stroke="#3a2417" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${ART[n][1]}</svg>`;
// 구불구불한 층 경계
const wave=(c,k=0)=>`<svg class="wave" aria-hidden="true" viewBox="0 0 1200 26" preserveAspectRatio="none"><path d="${['M-9 15C140-6 260 28 420 14S700 2 860 16s240 4 360-6V40H-9z','M-9 9c180 20 300-8 480 4s260 12 420-2 220 8 330 6V40H-9z'][k%2]}" fill="${c}" stroke="#3a2417" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`;
document.querySelectorAll('[data-art]').forEach(e=>e.innerHTML=art(e.dataset.art,e.dataset.w));

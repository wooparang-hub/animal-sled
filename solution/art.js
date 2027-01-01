// 화면에 쓰는 그림들 (굵은 선 스티커 그림). art('beaker') 처럼 불러요
const ART={
beaker:['0 0 190 180',`<path fill="#fff" d="M14 12h150c8 0 10 8 4 12l-12 10v118c0 12-8 20-20 20H46c-12 0-20-8-20-20V34z"/><path fill="#8fd6fb" d="M26 74c22-12 42 10 66 0s42-8 64 0v78c0 12-8 20-20 20H46c-12 0-20-8-20-20z"/><path d="M134 46h20M140 62h14"/><circle cx="68" cy="112" r="6" fill="#1f3354" stroke="none"/><circle cx="114" cy="112" r="6" fill="#1f3354" stroke="none"/><path d="M82 120q9 10 18 0"/><path d="M52 126h.1M130 126h.1" stroke="#ff8fa8" stroke-width="12"/><circle cx="52" cy="92" r="4" fill="#fff" stroke="none"/><circle cx="130" cy="150" r="5" fill="#fff" stroke="none"/><circle cx="62" cy="154" r="4" fill="#fff" stroke="none"/>`],
cylinder:['0 0 70 120',`<path fill="#fff" d="M14 8h44l-6 8v86H20V16z"/><path fill="#ffa3ba" d="M20 54q16 8 32 0v48H20z"/><path fill="#fff" d="M8 102h56v12H8z"/><path d="M40 28h12M44 42h8M40 70h12M44 84h8"/>`],
sugar:['0 0 100 90',`<path fill="#fff" d="M6 50l24-10 24 10v26L30 86 6 76zM50 50l22-10 22 10v26l-22 10-22-10zM28 16L50 6l22 10v24L50 50 28 40z"/><path d="M28 16l22 10 22-10M50 26v24M6 50l24 10 24-10M30 60v26M54 52l18 8 22-10M72 60v26"/>`],
tomato:['0 0 90 90',`<circle cx="45" cy="52" r="34" fill="#ff7466"/><path fill="#6cc24a" d="M45 24c-8-10-18-8-24-4 4 8 12 10 18 8 0 6 2 10 6 14 4-4 6-8 6-14 6 2 14 0 18-8-6-4-16-6-24 4z"/><path d="M45 24V6"/><path d="M24 54q2-8 8-12" stroke="#fff"/>`],
thermo:['0 0 50 120',`<path fill="#fff" d="M14 18a11 11 0 0122 0v58a20 20 0 11-22 0z"/><circle cx="25" cy="93" r="10" fill="#ff7466" stroke="none"/><path d="M25 90V44" stroke="#ff7466" stroke-width="8"/>`],
check:['0 0 60 50',`<path fill="none" d="M8 26l16 16L52 8" stroke-width="11"/>`]};
const art=(n,w,s='')=>`<svg class="art" aria-hidden="true" viewBox="${ART[n][0]}" width="${w}" style="${s}" fill="none" stroke="#1f3354" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${ART[n][1]}</svg>`;
// 출렁이는 용액 경계
const wave=(c,k=0)=>`<svg class="wave" aria-hidden="true" viewBox="0 0 1200 26" preserveAspectRatio="none"><path d="${['M-9 15C140-6 260 28 420 14S700 2 860 16s240 4 360-6V40H-9z','M-9 9c180 20 300-8 480 4s260 12 420-2 220 8 330 6V40H-9z'][k%2]}" fill="${c}" stroke="#1f3354" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`;
document.querySelectorAll('[data-art]').forEach(e=>e.innerHTML=art(e.dataset.art,e.dataset.w));

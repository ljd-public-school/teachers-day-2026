const teachers = [
  {name:'Adarsh Sir', image:'teacher-01.png'},
  {name:'Anushree Kayal', image:'teacher-02.png'},
  {name:'Anushree Ghosh', image:'teacher-03.png'},
  {name:"Bidipta Ma'am", image:'teacher-04.png'},
  {name:"Bidisha Ma'am", image:'teacher-05.png'},
  {name:"Debadrita Ma'am", image:'teacher-06.png'},
  {name:"Debjani Ma'am", image:'teacher-07.png'},
  {name:"Debosmita Ma'am", image:'teacher-08.png'},
  {name:"Kajori Ma'am", image:'teacher-09.png'},
  {name:"Kalpana Ma'am", image:'teacher-10.png'},
  {name:"Manisha Ma'am", image:'teacher-11.png'},
  {name:"Nazz Ma'am", image:'teacher-12.png'},
  {name:"Nisha Ma'am", image:'teacher-13.png'},
  {name:'Prithodipto Sir', image:'teacher-14.png'},
  {name:"Priya Ma'am", image:'teacher-15.png'},
  {name:"Purba Ma'am", image:'teacher-16.png'},
  {name:"Rajsubhra Ma'am", image:'teacher-17.png'},
  {name:'Samik Sir', image:'teacher-18.png'},
  {name:"Shamima Ma'am", image:'teacher-19.png'},
  {name:"Shilpa Ma'am", image:'teacher-20.png'},
  {name:"Sneha Ma'am", image:'teacher-21.png'},
  {name:"Soma Ma'am", image:'teacher-22.png'},
  {name:"Sreeparna Ma'am", image:'teacher-23.png'},
  {name:'Subhodeep Sir', image:'teacher-24.png'},
  {name:'Sunny Sir', image:'teacher-25.png'},
  {name:"Suparna Ma'am", image:'teacher-26.png'},
  {name:"Seema Ma'am", image:null, pending:true}
];

const principal = {name:'Sanchita Das', image:'principal-sanchita-das.jpg'};
const grid = document.getElementById('teacherGrid');
const home = document.getElementById('home');
const viewer = document.getElementById('viewer');
const img = document.getElementById('teacherImage');
const fallback = document.getElementById('viewerFallback');
const fallbackTitle = document.getElementById('fallbackTitle');
const backBtn = document.getElementById('backBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shareBtn = document.getElementById('shareBtn');
const viewerTitle = document.getElementById('viewerTitle');
const counter = document.getElementById('counter');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const emptyState = document.getElementById('emptyState');
const countText = document.getElementById('countText');
const principalShortcut = document.getElementById('principalShortcut');
const toast = document.getElementById('toast');

let filteredIndexes = teachers.map((_, i) => i);
let currentKind = null;
let currentIndex = -1;
let touchStartX = 0;
let touchStartY = 0;

countText.textContent = `${teachers.filter(t => !t.pending).length} tribute images included · ${teachers.length} teacher entries`;

function showToast(message){
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 1800);
}

function makeCard(t, index){
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'teacher-card' + (t.pending ? ' pending' : '');
  b.dataset.name = t.name.toLowerCase();
  const number = String(index + 1).padStart(2, '0');
  b.innerHTML = `
    <span class="teacher-number">${number}</span>
    <span class="teacher-name">${escapeHtml(t.name)}</span>
    <span class="teacher-caption">${t.pending ? 'Image pending' : 'Open tribute'}</span>`;
  b.addEventListener('click', () => openTeacher(index));
  return b;
}

function renderGrid(){
  grid.replaceChildren();
  filteredIndexes.forEach(index => grid.appendChild(makeCard(teachers[index], index)));
  emptyState.hidden = filteredIndexes.length !== 0;
}

function escapeHtml(value){
  return value.replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
}

function updateSearch(){
  const q = searchInput.value.trim().toLowerCase();
  filteredIndexes = teachers.map((t, i) => ({t, i}))
    .filter(({t}) => t.name.toLowerCase().includes(q))
    .map(({i}) => i);
  clearSearch.hidden = !q;
  renderGrid();
}

function showViewer(title, image, countTextValue){
  viewerTitle.textContent = title;
  counter.textContent = countTextValue;
  fallbackTitle.textContent = title;
  fallback.hidden = true;
  img.hidden = false;
  img.removeAttribute('src');
  img.alt = `${title} — Teacher's Day tribute`;
  if(image){
    img.onload = () => { img.hidden = false; fallback.hidden = true; };
    img.onerror = () => {
      img.hidden = true;
      fallback.hidden = false;
    };
    img.src = image;
  } else {
    img.hidden = true;
    fallback.hidden = false;
  }
  home.style.display = 'none';
  viewer.classList.add('active');
  viewer.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}

function openTeacher(index){
  currentKind = 'teacher';
  currentIndex = index;
  const t = teachers[index];
  showViewer(t.name, t.image, `${index + 1} / ${teachers.length}`);
  if(history.replaceState) history.replaceState({page:`teacher-${index+1}`},'',`#teacher-${index+1}`);
}

function openPrincipal(){
  currentKind = 'principal';
  currentIndex = -1;
  showViewer(`${principal.name} · Principal`, principal.image, 'PRINCIPAL');
  if(history.replaceState) history.replaceState({page:'principal'},'','#principal');
}

function closeViewer(updateHistory = true){
  viewer.classList.remove('active');
  viewer.setAttribute('aria-hidden','true');
  img.removeAttribute('src');
  img.hidden = false;
  fallback.hidden = true;
  home.style.display = '';
  document.body.style.overflow = '';
  currentKind = null;
  currentIndex = -1;
  if(updateHistory && location.hash) history.pushState(null,'',location.pathname + location.search);
}

function openRelative(direction){
  if(currentKind !== 'teacher') return;
  const pos = filteredIndexes.indexOf(currentIndex);
  if(pos === -1) return;
  const nextPos = (pos + direction + filteredIndexes.length) % filteredIndexes.length;
  openTeacher(filteredIndexes[nextPos]);
}

async function shareCurrent(){
  const url = location.href;
  const title = currentKind === 'principal' ? 'Sanchita Das — Teacher\'s Day' : `${teachers[currentIndex]?.name || 'Teacher'} — Teacher's Day`;
  if(navigator.share){
    try{
      await navigator.share({title,text:`${title} · LJD PUBLIC SCHOOL`,url});
      return;
    }catch(e){ return; }
  }
  try{
    await navigator.clipboard.writeText(url);
    showToast('Link copied');
  }catch(e){
    showToast('Share is not available here');
  }
}

searchInput.addEventListener('input', updateSearch);
clearSearch.addEventListener('click', () => { searchInput.value=''; updateSearch(); searchInput.focus(); });
principalShortcut.addEventListener('click', openPrincipal);
backBtn.addEventListener('click', () => closeViewer());
prevBtn.addEventListener('click', () => openRelative(-1));
nextBtn.addEventListener('click', () => openRelative(1));
shareBtn.addEventListener('click', shareCurrent);

viewer.addEventListener('touchstart', e => {
  const t = e.changedTouches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
},{passive:true});
viewer.addEventListener('touchend', e => {
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if(Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.15) openRelative(dx < 0 ? 1 : -1);
},{passive:true});

document.addEventListener('keydown', e => {
  if(!viewer.classList.contains('active')) return;
  if(e.key === 'Escape') closeViewer();
  if(e.key === 'ArrowLeft') openRelative(-1);
  if(e.key === 'ArrowRight') openRelative(1);
});

window.addEventListener('popstate', () => {
  const hash = location.hash;
  const teacherMatch = hash.match(/^#teacher-(\d+)$/);
  if(teacherMatch){
    const n = Number(teacherMatch[1]);
    if(n >= 1 && n <= teachers.length) openTeacher(n - 1);
    return;
  }
  if(hash === '#principal'){ openPrincipal(); return; }
  if(viewer.classList.contains('active')) closeViewer(false);
});

function openFromHash(){
  const hash = location.hash;
  const teacherMatch = hash.match(/^#teacher-(\d+)$/);
  if(teacherMatch){
    const n = Number(teacherMatch[1]);
    if(n >= 1 && n <= teachers.length) openTeacher(n - 1);
  } else if(hash === '#principal') openPrincipal();
}

renderGrid();
openFromHash();

const viewer = document.getElementById('viewer');
document.querySelectorAll('.plate').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const name = link.querySelector('img').alt;
    document.getElementById('viewer-title').textContent = name;
    document.getElementById('original').href = link.href;
    const image = viewer.querySelector('img');
    image.src = link.href;
    image.alt = name;
    viewer.showModal();
  });
});
viewer.querySelector('button').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
});

const stage = document.querySelector('.cast-stage');
const portraits = [...stage.querySelectorAll('img')];
const caption = stage.parentElement.querySelector('figcaption');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let currentPortrait = 0;
let advanceTimer;
let inView = false;
let switching = false;

function schedulePortrait() {
  clearTimeout(advanceTimer);
  if (inView && !switching && !document.hidden && !viewer.open && !reducedMotion.matches) {
    advanceTimer = setTimeout(advancePortrait, 8000);
  }
}

async function advancePortrait() {
  if (switching) return;
  switching = true;
  clearTimeout(advanceTimer);
  const outgoing = portraits[currentPortrait];
  currentPortrait = (currentPortrait + 1) % portraits.length;
  const incoming = portraits[currentPortrait];
  incoming.hidden = false;
  caption.textContent = incoming.dataset.name;
  if (!reducedMotion.matches) {
    const timing = {duration: 680, easing: 'cubic-bezier(.3,0,.2,1)'};
    const exit = outgoing.animate([{transform:'translateX(0)', opacity:1}, {transform:'translateX(-19%)', opacity:0}], timing);
    const enter = incoming.animate([{transform:'translateX(19%)', opacity:0}, {transform:'translateX(0)', opacity:1}], timing);
    await Promise.allSettled([exit.finished, enter.finished]);
  }
  outgoing.hidden = true;
  switching = false;
  schedulePortrait();
}

stage.querySelector('.cast-switch').addEventListener('click', advancePortrait);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  schedulePortrait();
}).observe(stage);
document.addEventListener('visibilitychange', schedulePortrait);
reducedMotion.addEventListener('change', schedulePortrait);
new MutationObserver(schedulePortrait).observe(viewer, {attributes:true, attributeFilter:['open']});

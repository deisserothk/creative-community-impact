"use strict";
const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const email = "hudsondeisseroth@gmail.com";
const menu = find("#menu");
const toggle = find(".menu-toggle");

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  menu.classList.toggle("visible", open);
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("visible")));
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("visible")) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia("(min-width:831px)").addEventListener("change", () => setMenu(false));
find("#year").textContent = new Date().getFullYear();

const photos=all("#gallery .slide");
const gallery=find("#gallery");
let current=0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  photos.forEach((photo,i) => { photo.hidden = i !== current; });
  find("#counter").textContent = (current+1)+" / "+photos.length;
}
find(".next").addEventListener("click", () => showPhoto(current+1));
find(".prev").addEventListener("click", () => showPhoto(current-1));
gallery.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(current+(event.key === "ArrowLeft" ? -1 : 1));
  }
});
let start;
gallery.addEventListener("touchstart", event => {start=event.touches[0];}, {passive:true});
gallery.addEventListener("touchend", event => {
  if(!start) return;
  const end=event.changedTouches[0], dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) showPhoto(current+(dx<0 ? 1 : -1));
  start=null;
},{passive:true});
find("#see-photos").addEventListener("click", () => {
  showPhoto(0);
  gallery.scrollIntoView({block:"center"});
  find(".next").focus({preventScroll:true});
});

const form=find("#signup");
const review=find("#review");
const draft=find("#draft");
const compose=find("#compose");
function reviewMode(on){
  form.hidden=on;
  review.hidden=!on;
  find("#join-title").textContent=on?"Review your message":"Introduce yourself";
  find("#join").scrollTop=0;
}
all("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    const previous=button.closest("dialog");
    if(previous) previous.close();
    const dialog=document.getElementById(button.dataset.open);
    dialog.showModal();
    dialog.scrollTop=0;
  });
});
all("dialog").forEach(dialog => {
  find(".close",dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target===dialog) {
      const bounds=dialog.getBoundingClientRect();
      if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    all(".note",dialog).forEach(note => note.textContent="");
    if (dialog.id==="join"){
      form.reset();
      reviewMode(false);
      draft.textContent="";
      compose.href="mailto:"+email;
      find("details",form).open=false;
    }
  });
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const get = key => String(data.get(key)||"").trim();
  const lines = [
    "Hi Hudson,", "",
    "I’d like to get involved with Creative Community Impact.", "",
    "Name: "+get("name"),
    "Email: "+get("email"),
    "Interest: "+get("interest")
  ];
  for (const [key, label] of [["talent","Talent or interest"],["when","Availability"],["phone","Phone"],["referral","How I heard about CCI"]]) {
    if (get(key)) lines.push(label+": "+get(key));
  }
  if (get("idea")) lines.push("",get("idea"));
  draft.textContent=lines.join("\n");
  const subject="Get involved with CCI — "+get("interest");
  compose.href="mailto:"+email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(draft.textContent.replace(/\r?\n/g,"\r\n"));
  reviewMode(true);
  compose.focus({preventScroll:true});
});
find("#edit").addEventListener("click", () => {
  reviewMode(false);
  find("input",form).focus({preventScroll:true});
});

all("[data-copy]").forEach(button => {
  button.addEventListener("click", async () => {
    const message=button.dataset.copy==="message";
    const target = message ? draft : find("a",button.parentElement);
    const status = find(".note",button.parentElement);
    try {
      await navigator.clipboard.writeText(target.textContent);
      status.textContent=message?"Message copied":"Email copied";
    } catch {
      const range=document.createRange();
      range.selectNodeContents(target);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent="Selected for copying";
    }
    window.setTimeout(() => {status.textContent="";},3500);
  });
});

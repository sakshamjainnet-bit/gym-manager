const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const STORAGE_KEY = "gym-manager-members-v1";
let members = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";
const PRICING_KEY = "gym-manager-default-prices-v1";
const DEFAULT_PRICES = {Monthly:1000, Quarterly:2700, "Half-yearly":5000, Yearly:9000};
let defaultPrices = {...DEFAULT_PRICES, ...JSON.parse(localStorage.getItem(PRICING_KEY) || "{}")} ;

const todayISO = () => {
  const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,10);
};
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const parseDate = s => new Date(s + "T00:00:00");
const daysUntil = s => Math.ceil((parseDate(s)-parseDate(todayISO()))/86400000);
const niceDate = s => parseDate(s).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function expiryFor(start, plan) {
  const d = parseDate(start);
  const months = {"Monthly":1,"Quarterly":3,"Half-yearly":6,"Yearly":12}[plan] || 1;
  d.setMonth(d.getMonth()+months);
  d.setDate(d.getDate()-1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function statusOf(m) {
  const left=daysUntil(m.expiry);
  if(left<0) return "expired";
  if(left<=3) return "soon";
  return "active";
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(members));render();}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function initials(name){return name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function render(){
  const active=members.filter(m=>statusOf(m)==="active").length;
  const soon=members.filter(m=>statusOf(m)==="soon").length;
  const dues=members.reduce((sum,m)=>sum+Math.max(0,Number(m.fee)-Number(m.paid)),0);
  $("#total-count").textContent=members.length;
  $("#active-count").textContent=active;
  $("#expiring-count").textContent=soon;
  $("#dues-total").textContent=money(dues);
  $("#payment-dues").textContent=money(dues);
  const upcoming=members.filter(m=>daysUntil(m.expiry)>=0&&daysUntil(m.expiry)<=7).sort((a,b)=>a.expiry.localeCompare(b.expiry));
  $("#upcoming-list").innerHTML=upcoming.length?upcoming.map(m=>`<div class="expiry-item"><div class="expiry-date">${daysUntil(m.expiry)===0?"TODAY":daysUntil(m.expiry)+" DAY"}</div><div class="expiry-copy"><strong>${escapeHTML(m.name)}</strong><small>Expires ${niceDate(m.expiry)}</small></div><span class="status-tag soon">DUE SOON</span></div>`).join(""):'<div class="empty-state">No upcoming expiries yet.</div>';
  renderMembers();
  const withDues=members.filter(m=>Number(m.fee)>Number(m.paid));
  $("#payment-list").innerHTML=withDues.length?withDues.map(m=>`<div class="list-row"><div><strong>${escapeHTML(m.name)}</strong><small>${money(m.paid)} paid of ${money(m.fee)}</small></div><span class="amount">${money(m.fee-m.paid)}</span></div>`).join(""):'<div class="empty-state">No pending payments. Nice work!</div>';
}
function renderMembers(){
  const q=$("#member-search").value.toLowerCase().trim();
  let list=members.filter(m=>(m.name.toLowerCase().includes(q)||m.phone.includes(q)));
  if(currentFilter==="active")list=list.filter(m=>statusOf(m)==="active");
  if(currentFilter==="expiring")list=list.filter(m=>statusOf(m)==="soon");
  if(currentFilter==="expired")list=list.filter(m=>statusOf(m)==="expired");
  list.sort((a,b)=>a.name.localeCompare(b.name));
  $("#member-list").innerHTML=list.length?list.map(m=>{
    const st=statusOf(m), label=st==="soon"?"EXPIRING":st.toUpperCase();
    return `<button class="member-card" data-member="${m.id}" style="width:100%;text-align:left;color:inherit"><span class="member-avatar">${escapeHTML(initials(m.name))}</span><span class="member-info"><strong>${escapeHTML(m.name)}</strong><small>${escapeHTML(m.plan)} · ${escapeHTML(m.phone)}</small></span><span class="member-side"><strong>${money(m.fee)}</strong><small>${niceDate(m.expiry)}</small><span class="status-tag ${st}">${label}</span></span></button>`;
  }).join(""):'<div class="panel empty-state">No members found. Add your first member.</div>';
}
function openAdd(){
  const form=$("#member-form");form.reset();form.elements.start.value=todayISO();form.elements.paid.value="0";
  form.elements.fee.value=defaultPrices[form.elements.plan.value] ?? 0;
  $("#member-dialog").showModal();
}
function openDetail(id){
  const m=members.find(x=>x.id===id);if(!m)return;
  const due=Math.max(0,m.fee-m.paid),st=statusOf(m);
  $("#detail-content").innerHTML=`<div class="modal-head"><div><p class="eyebrow">MEMBER PROFILE</p><h2>${escapeHTML(m.name)}</h2></div><button class="close-button" id="detail-close">×</button></div>
  <p class="muted small">${escapeHTML(m.phone)}</p>
  <div class="list-row"><div><strong>Membership plan</strong><small>${escapeHTML(m.plan)}</small></div><span class="status-tag ${st}">${st==="soon"?"EXPIRING":st.toUpperCase()}</span></div>
  <div class="list-row"><div><strong>Start date</strong></div><span>${niceDate(m.start)}</span></div>
  <div class="list-row"><div><strong>Expiry date</strong></div><span>${niceDate(m.expiry)}</span></div>
  <div class="list-row"><div><strong>Total fee</strong></div><span>${money(m.fee)}</span></div>
  <div class="list-row"><div><strong>Paid</strong></div><span>${money(m.paid)}</span></div>
  <div class="list-row"><div><strong>Balance due</strong></div><span class="amount">${money(due)}</span></div>
  <div class="detail-actions"><button class="primary-button" id="record-payment" ${due===0?"disabled":""}>Record payment</button><button class="danger-button" id="delete-member" style="margin:0;flex:0 0 auto;padding:12px">Delete</button></div>`;
  $("#detail-dialog").showModal();
  $("#detail-close").onclick=()=>$("#detail-dialog").close();
  $("#record-payment").onclick=()=>{
    const raw=prompt(`Balance due: ${money(due)}\nEnter amount received:`);
    if(raw===null)return;const amount=Number(raw);
    if(!Number.isFinite(amount)||amount<=0||amount>due){toast("Enter a valid amount");return;}
    m.paid=Number(m.paid)+amount;save();$("#detail-dialog").close();toast("Payment updated");
  };
  $("#delete-member").onclick=()=>{if(confirm(`Delete ${m.name} from this device?`)){members=members.filter(x=>x.id!==id);save();$("#detail-dialog").close();toast("Member deleted");}};
}
function showPage(page){
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===`${page}-page`));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$("#quick-add").onclick=openAdd;$("#add-member-action").onclick=openAdd;$("#members-add").onclick=openAdd;
$("#close-dialog").onclick=()=>$("#member-dialog").close();
$("#member-search").addEventListener("input",renderMembers);
$("#member-form").elements.plan.addEventListener("change",e=>{
  $("#member-form").elements.fee.value=defaultPrices[e.target.value] ?? 0;
});
function renderPricing(){
  const form=$("#pricing-form");
  Object.entries({monthly:"Monthly",quarterly:"Quarterly",halfyearly:"Half-yearly",yearly:"Yearly"}).forEach(([field,plan])=>{form.elements[field].value=defaultPrices[plan];});
}
$("#pricing-form").addEventListener("submit",e=>{
  e.preventDefault();const f=e.currentTarget;
  defaultPrices={Monthly:Number(f.elements.monthly.value),Quarterly:Number(f.elements.quarterly.value),"Half-yearly":Number(f.elements.halfyearly.value),Yearly:Number(f.elements.yearly.value)};
  localStorage.setItem(PRICING_KEY,JSON.stringify(defaultPrices));toast("Default membership fees saved");
});
$$(".filter-chip").forEach(b=>b.addEventListener("click",()=>{currentFilter=b.dataset.filter;$$(".filter-chip").forEach(x=>x.classList.toggle("selected",x===b));renderMembers();}));
$("#member-list").addEventListener("click",e=>{const card=e.target.closest("[data-member]");if(card)openDetail(card.dataset.member);});
$("#member-form").addEventListener("submit",e=>{
  e.preventDefault();const f=e.currentTarget;
  const fee=Number(f.elements.fee.value),paid=Number(f.elements.paid.value);
  if(paid>fee){toast("Paid amount cannot exceed the plan fee");return;}
  const start=f.elements.start.value;
  members.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:f.elements.name.value.trim(),phone:f.elements.phone.value.trim(),plan:f.elements.plan.value,fee,paid,start,expiry:expiryFor(start,f.elements.plan.value)});
  save();$("#member-dialog").close();toast("Member added successfully");
});
$("#clear-data").onclick=()=>{if(confirm("Permanently clear all member data stored in this browser?")){members=[];save();toast("Local data cleared");}};
$("#today-label").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
renderPricing();
render();

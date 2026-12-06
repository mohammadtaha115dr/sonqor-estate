const starterProperties = [
  {id:1,title:"آپارتمان دوخوابه نورگیر",type:"خرید",kind:"آپارتمان",area:105,rooms:2,price:2850000000,location:"سنقر، محدوده مرکز شهر",image:"https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",description:"نمونه نمایشی فایل ملک. اطلاعات دقیق، امکانات و شرایط معامله باید توسط مدیر بنگاه تکمیل شود."},
  {id:2,title:"خانه حیاط‌دار",type:"خرید",kind:"خانه",area:180,rooms:3,price:4200000000,location:"سنقر، محله مسکونی",image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",description:"نمونه نمایشی فایل ملک. برای درج جزئیات واقعی با دفتر تماس بگیرید."},
  {id:3,title:"واحد آپارتمانی مرتب",type:"اجاره",kind:"آپارتمان",area:85,rooms:2,price:8500000,location:"سنقر، موقعیت مناسب",image:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",description:"نمونه نمایشی فایل اجاره. مبلغ و شرایط در این نمونه صرفاً نمایشی است."}
];
const storeKey="sonqor-estate-listings";
let properties=JSON.parse(localStorage.getItem(storeKey)||"null")||starterProperties;
const $=id=>document.getElementById(id);
const toman=n=>Number(n).toLocaleString("fa-IR")+" تومان";
function save(){localStorage.setItem(storeKey,JSON.stringify(properties));render();}
function render(){
 const type=$("typeFilter").value,kind=$("kindFilter").value,max=Number($("priceFilter").value)||Infinity;
 const list=properties.filter(p=>(type==="all"||p.type===type)&&(kind==="all"||p.kind===kind)&&p.price<=max);
 $("resultsCount").textContent=list.length.toLocaleString("fa-IR")+" فایل";
 $("emptyState").hidden=list.length>0;
 $("propertyGrid").innerHTML=list.map(p=>`<article class="property-card" data-id="${p.id}"><div class="property-image" style="background-image:url('${escapeAttr(p.image)}')"><span class="property-tag">${escapeHtml(p.type)}</span></div><div class="property-info"><h3>${escapeHtml(p.title)}</h3><div class="property-location">⌖ ${escapeHtml(p.location)}</div><div class="property-meta"><span>▧ ${Number(p.area).toLocaleString("fa-IR")} متر</span><span>◫ ${Number(p.rooms).toLocaleString("fa-IR")} اتاق</span><span>${escapeHtml(p.kind)}</span></div><div class="property-price">${toman(p.price)}</div></div></article>`).join("");
 document.querySelectorAll(".property-card").forEach(card=>card.addEventListener("click",()=>showDetails(Number(card.dataset.id))));
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s=""){return escapeHtml(s).replace(/\`/g,"&#96;");}
function showDetails(id){const p=properties.find(x=>x.id===id);if(!p)return;$("propertyDetails").innerHTML=`<img class="detail-image" src="${escapeAttr(p.image)}" alt=""><span class="eyebrow">${escapeHtml(p.type)} · ${escapeHtml(p.kind)}</span><h2>${escapeHtml(p.title)}</h2><p class="property-location">${escapeHtml(p.location)}</p><p class="detail-price">${toman(p.price)}</p><p>متراژ: ${Number(p.area).toLocaleString("fa-IR")} متر · اتاق: ${Number(p.rooms).toLocaleString("fa-IR")}</p><p class="detail-copy">${escapeHtml(p.description||"برای دریافت اطلاعات بیشتر با مشاور تماس بگیرید.")}</p>`;$("propertyDialog").showModal();}
function admin(){
 $("adminContent").innerHTML=`<span class="eyebrow">مدیریت فایل‌ها</span><h2>پنل مدیریت اولیه</h2><p class="detail-copy">این نسخه برای پیش‌نمایش است. اطلاعات در همین مرورگر ذخیره می‌شود و هنوز ورود امن و پایگاه داده آنلاین به آن متصل نشده است.</p><form class="admin-form" id="propertyForm"><label>عنوان ملک<input name="title" required placeholder="مثلاً آپارتمان دوخوابه"></label><label>نوع معامله<select name="type"><option>خرید</option><option>اجاره</option></select></label><label>نوع ملک<select name="kind"><option>آپارتمان</option><option>خانه</option><option>زمین</option><option>مغازه</option></select></label><label>موقعیت<input name="location" required placeholder="سنقر، ..."></label><label>قیمت به تومان<input name="price" type="number" min="0" required></label><label>متراژ<input name="area" type="number" min="1" required></label><label>تعداد اتاق<input name="rooms" type="number" min="0" value="2"></label><label>لینک تصویر<input name="image" type="url" placeholder="https://..."></label><label>توضیحات<textarea name="description" rows="3"></textarea></label><button class="gold-button" type="submit">افزودن فایل</button></form><div class="admin-list"><h3>فایل‌های ثبت‌شده</h3>${properties.map(p=>`<div class="admin-row"><span>${escapeHtml(p.title)}</span><button data-delete="${p.id}">حذف</button></div>`).join("")}</div>`;
 $("propertyForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);properties.unshift({id:Date.now(),title:f.get("title"),type:f.get("type"),kind:f.get("kind"),location:f.get("location"),price:Number(f.get("price")),area:Number(f.get("area")),rooms:Number(f.get("rooms")),image:f.get("image")||"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",description:f.get("description")});save();admin();});
 document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{properties=properties.filter(p=>p.id!==Number(b.dataset.delete));save();admin();}));
 $("adminDialog").showModal();
}
$("searchButton").addEventListener("click",render);
$("openAdmin").addEventListener("click",admin);
$("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("open"));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$ (b.dataset.close).close()));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("open")));
$("year").textContent=new Date().getFullYear().toLocaleString("fa-IR");
render();
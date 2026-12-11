"use client";

import { useMemo, useState } from "react";

type Product = { id:number; name:string; category:string; brand:string; price:number; oldPrice?:number; stock:string; badge?:string; icon:string; description:string };
const initialProducts:Product[] = [
 {id:1,name:"دریل چکشی ۱۳ میلی‌متری",category:"ابزار برقی",brand:"نمونه",price:2850000,oldPrice:3400000,stock:"موجود",badge:"فروش ویژه",icon:"🔩",description:"مناسب کارهای عمومی و نصب"},
 {id:2,name:"مینی فرز ۷۵۰ وات",category:"ابزار برقی",brand:"نمونه",price:1980000,oldPrice:2250000,stock:"موجود",badge:"تخفیف ویژه",icon:"⚙️",description:"طراحی جمع‌وجور برای برش و ساب"},
 {id:3,name:"مجموعه پیچ‌گوشتی",category:"ابزار دستی",brand:"نمونه",price:690000,stock:"موجود",icon:"🪛",description:"مجموعه ابزار دستی"},
 {id:4,name:"انبردست صنعتی",category:"ابزار دستی",brand:"نمونه",price:420000,stock:"موجود",icon:"🔧",description:"ابزار کاربردی کارگاهی"},
 {id:5,name:"کابل برق",category:"لوازم برق",brand:"نمونه",price:125000,stock:"استعلام موجودی",icon:"🔌",description:"قیمت نمونه به ازای واحد فرضی"},
 {id:6,name:"مجموعه آچار",category:"ابزار دستی",brand:"نمونه",price:1150000,oldPrice:1290000,stock:"موجود",badge:"پیشنهاد ویژه",icon:"🧰",description:"مجموعه آچار چندسایز"}
];
const categories=["همه کالاها","ابزار برقی","ابزار دستی","لوازم برق","لوازم ساختمانی","تأسیسات و اتصالات"];
const money=(n:number)=>new Intl.NumberFormat("fa-IR").format(n)+" تومان";

export default function Home(){
 const [products]=useState(initialProducts);
 const [category,setCategory]=useState("همه کالاها");
 const [query,setQuery]=useState("");
 const [cart,setCart]=useState<Record<number,number>>({});
 const [showCart,setShowCart]=useState(false);
 const [reviewProduct,setReviewProduct]=useState<Product|null>(null);
 const [review,setReview]=useState("");
 const [sentReview,setSentReview]=useState<string[]>([]);
 const filtered=useMemo(()=>products.filter(p=>(category==="همه کالاها"||p.category===category)&&p.name.includes(query.trim())),[products,category,query]);
 const cartItems=products.filter(p=>cart[p.id]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const total=cartItems.reduce((s,p)=>s+p.price*cart[p.id],0);
 const add=(id:number)=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
 const change=(id:number,delta:number)=>setCart(c=>{const n=(c[id]||0)+delta;const next={...c};if(n<=0)delete next[id];else next[id]=n;return next;});
 return <main className="shop" dir="rtl">
  <div className="topline">ارسال سفارش از بازرگانی مولایی · پاسخ‌گویی به مشتریان در ساعات کاری</div>
  <header className="header wrap">
   <a className="logo" href="#"><span className="logoMark">م</span><span>بازرگانی مولایی<small>فروشگاه تخصصی ابزار و تجهیزات</small></span></a>
   <nav><a href="#categories">دسته‌بندی‌ها</a><a href="#products">همه محصولات</a><a href="#special">فروش ویژه</a><a href="#about">تماس با ما</a></nav>
   <button className="cartBtn" onClick={()=>setShowCart(true)}>سبد خرید <b>{count}</b></button>
  </header>
  <section className="hero wrap">
   <div className="heroText"><span className="pill">فروش مستقیم از بازرگانی مولایی</span><h1>ابزار مورد نیازت را<br/><em>مطمئن و آسان</em> تهیه کن</h1><p>محصولات منتخب ابزار، برق و تجهیزات ساختمانی را ببین، به سبد خرید اضافه کن و سفارش خود را ثبت کن.</p>
    <div className="heroActions"><a className="primary" href="#products">مشاهده محصولات</a><a className="secondary" href="#special">تخفیف‌های ویژه</a></div>
   </div>
   <div className="heroArt"><div className="artCircle">🛠️</div><div className="artTag">کیفیت و تنوع کالا</div><div className="artTag second">خرید آسان</div></div>
  </section>
  <section className="benefits wrap"><div>🚚 <span><b>ارسال سفارش</b><small>هماهنگی پس از ثبت سفارش</small></span></div><div>💳 <span><b>پرداخت آنلاین</b><small>پس از اتصال درگاه بانکی</small></span></div><div>☎️ <span><b>پشتیبانی فروش</b><small>پاسخ‌گویی به مشتریان</small></span></div><div>⭐ <span><b>نظرات خریداران</b><small>بررسی تجربه مشتریان</small></span></div></section>
  <section className="wrap categorySection" id="categories"><div className="sectionTitle"><div><small>دسته‌بندی محصولات</small><h2>از دسته مورد نظرت شروع کن</h2></div></div><div className="categoryGrid">{categories.slice(1).map((c,i)=><button key={c} className={"categoryCard "+(category===c?"selected":"")} onClick={()=>{setCategory(c);document.getElementById("products")?.scrollIntoView({behavior:"smooth"});}}><span>{["🛠️","🔧","🔌","🏗️","🚰"][i]}</span><b>{c}</b><small>مشاهده کالاها ←</small></button>)}</div></section>
  <section className="wrap productsSection" id="products"><div className="sectionTitle"><div><small>ویترین فروشگاه</small><h2>محصولات بازرگانی مولایی</h2></div><div className="searchBox"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جست‌وجوی نام کالا..."/></div></div>
   <div className="filters">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
   <div className="productGrid">{filtered.map(p=><article className="productCard" key={p.id}><div className="productVisual">{p.badge&&<span className="saleBadge">{p.badge}</span>}<span>{p.icon}</span></div><div className="productBody"><small>{p.category} · {p.brand}</small><h3>{p.name}</h3><p>{p.description}</p><div className="stock">{p.stock==="موجود"?"● موجود":"● "+p.stock}</div><div className="priceLine"><div>{p.oldPrice&&<del>{money(p.oldPrice)}</del>}<strong>{money(p.price)}</strong></div><button className="addBtn" onClick={()=>add(p.id)}>＋ افزودن</button></div><button className="reviewLink" onClick={()=>setReviewProduct(p)}>ثبت نظر درباره کالا</button></div></article>)}</div>
   {filtered.length===0&&<div className="empty">کالایی با این مشخصات پیدا نشد.</div>}
  </section>
  <section className="special wrap" id="special"><div><small>فرصت خرید بهتر</small><h2>فروش ویژه بازرگانی مولایی</h2><p>تخفیف‌های منتخب را در این بخش دنبال کن.</p></div><a href="#products">مشاهده تخفیف‌ها ←</a></section>
  <footer className="footer" id="about"><div className="wrap footerInner"><div><b>بازرگانی مولایی</b><p>فروش تخصصی ابزار، برق و تجهیزات ساختمانی</p></div><div><b>ارتباط با فروشگاه</b><p>شماره تماس و نشانی فروشگاه از پنل مدیریت تکمیل می‌شود.</p></div><small>© تمامی حقوق برای بازرگانی مولایی محفوظ است.</small></div></footer>
  {showCart&&<div className="overlay" onClick={()=>setShowCart(false)}><aside className="cartPanel" onClick={e=>e.stopPropagation()}><div className="panelHead"><h2>سبد خرید شما</h2><button onClick={()=>setShowCart(false)}>✕</button></div>{cartItems.length===0?<p className="empty">سبد خرید خالی است.</p>:<>{cartItems.map(p=><div className="cartItem" key={p.id}><div><b>{p.name}</b><small>{money(p.price)}</small></div><div className="qty"><button onClick={()=>change(p.id,-1)}>−</button><b>{cart[p.id]}</b><button onClick={()=>change(p.id,1)}>＋</button></div></div>)}<div className="total"><span>جمع کالاها</span><b>{money(total)}</b></div><button className="checkout" onClick={()=>alert("برای فعال‌سازی پرداخت واقعی، ابتدا درگاه بانکی و بخش ثبت سفارش امن باید متصل شود.")}>ادامه ثبت سفارش</button><small className="notice">پرداخت واقعی پس از اتصال درگاه بانکی فعال می‌شود.</small></>}</aside></div>}
  {reviewProduct&&<div className="overlay" onClick={()=>setReviewProduct(null)}><div className="reviewModal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setReviewProduct(null)}>✕</button><h3>نظر درباره {reviewProduct.name}</h3><textarea value={review} onChange={e=>setReview(e.target.value)} placeholder="تجربه‌ات از این کالا را بنویس..."/><button className="primary full" onClick={()=>{if(review.trim()){setSentReview(a=>[...a,review.trim()]);setReview("");setReviewProduct(null);alert("نظر در این پیش‌نمایش ثبت شد؛ برای انتشار عمومی باید سامانه نظرات و تأیید مدیر فعال شود.");}}}>ثبت نظر</button></div></div>}
 </main>
}

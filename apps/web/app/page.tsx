const demoOffers = [
  { name: 'دریل برقی ۱۳ میلی‌متری', store: 'ابزار نمونه الف', price: '۲٬۷۵۰٬۰۰۰', stock: '۱۲ عدد' },
  { name: 'دریل برقی ۱۳ میلی‌متری', store: 'ابزار نمونه ب', price: '۲٬۸۲۰٬۰۰۰', stock: '۴ عدد' },
  { name: 'دریل برقی ۱۳ میلی‌متری', store: 'پخش نمونه ج', price: '۲٬۹۰۰٬۰۰۰', stock: 'موجود' }
];

export default function Home() {
  return (
    <main className="container">
      <header className="topbar">
        <div className="brand">بازار ابزار مولایی</div>
        <nav><a href="#catalog">کالاها</a><a href="#seller">ثبت فروشگاه</a><a href="#about">درباره ما</a></nav>
        <button className="outline">ورود / ثبت‌نام</button>
      </header>

      <section className="hero">
        <p className="eyebrow">بازار تخصصی ابزار، برق و تأسیسات</p>
        <h1>کالا را پیدا کن،<br /><span>قیمت‌ها را مقایسه کن.</span></h1>
        <p className="sub">قیمت و موجودی فروشگاه‌ها و شرکت‌های پخش را در یک جا ببین.</p>
        <div className="search">
          <input placeholder="مثلاً دریل، کابل، لوله پنج‌لایه..." />
          <button>جست‌وجوی کالا</button>
        </div>
        <div className="chips"><span>ابزار برقی</span><span>برق صنعتی</span><span>لوله و اتصالات</span><span>یراق‌آلات</span></div>
      </section>

      <section id="catalog" className="section">
        <div className="sectionHead"><div><p className="eyebrow">مقایسه فروشندگان</p><h2>پیشنهادهای نمونه</h2></div><span className="muted">داده آزمایشی</span></div>
        <div className="product">
          <div className="productIcon">⚙️</div>
          <div className="productInfo"><h3>دریل برقی ۱۳ میلی‌متری</h3><p>نمونه نمایشی برای مقایسه قیمت</p></div>
        </div>
        <div className="offers">
          {demoOffers.map((o, i) => <article className="offer" key={i}>
            <div><b>{o.store}</b><p>{o.stock} موجودی ثبت‌شده</p></div>
            <strong>{o.price} تومان</strong>
          </article>)}
        </div>
      </section>

      <section id="seller" className="seller">
        <div><p className="eyebrow">ویژه فروشندگان</p><h2>فروشگاهت را به بازار وصل کن</h2><p>محصول، قیمت و موجودی را ثبت کن و سفارش‌های مشتریانت را مدیریت کن.</p></div>
        <button>ثبت فروشگاه (به‌زودی)</button>
      </section>
      <footer id="about">بازار ابزار مولایی — نسخه اولیه نمایشی · قیمت‌ها و فروشگاه‌ها واقعی نیستند.</footer>
    </main>
  );
}

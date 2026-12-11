# انتشار وب‌سایت بازار ابزار مولایی روی Cloudflare Workers

این تنظیمات فقط نسخه وبِ فعلی (صفحه نمایشی Next.js با خروجی استاتیک) را منتشر می‌کند. API، پایگاه داده، ورود پیامکی، ثبت فروشگاه و سفارش واقعی هنوز به سرویس‌های اجرایی متصل نشده‌اند.

## تنظیمات اتصال GitHub به Cloudflare Workers Builds

- Repository: مخزن bazar_abzar_molaei
- Root directory: /
- Build command: npm install && npm run build
- Deploy command: npm run deploy

فایل wrangler.jsonc در ریشه مخزن قرار دارد و خروجی استاتیک Next.js را از apps/web/out سرو می‌کند.

## اجرای محلی

در ریشه مخزن:
```bash
npm install
npm run build
npm run deploy
```

برای انتشار، ابتدا باید Build موفق شود. بعد از آن Wrangler پوشه apps/web/out را به عنوان Static Assets منتشر می‌کند.

## محدودیت‌های نسخه فعلی

- محصولات و قیمت‌ها نمونه نمایشی هستند.
- فرم جست‌وجو هنوز به API یا پایگاه داده وصل نیست.
- ثبت‌نام/ورود، پنل فروشنده، سبد خرید و ثبت سفارش هنوز پیاده‌سازی نشده‌اند.
- API و PostgreSQL باید جداگانه میزبانی و امن‌سازی شوند؛ این تنظیمات آن‌ها را روی Cloudflare Workers منتشر نمی‌کند.

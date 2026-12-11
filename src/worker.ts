export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD_HASH?: string;
  SESSION_SECRET?: string;
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const cors = (response: Response) => {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET,POST,PUT,DELETE,OPTIONS");
  headers.set("access-control-allow-headers", "content-type,authorization");
  return new Response(response.body, { status: response.status, headers });
};
const slugify = (s: string) => s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 90);
const randomCode = () => crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}
async function sign(payload: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
async function isAdmin(request: Request, env: Env) {
  if (!env.SESSION_SECRET) return false;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || await sign(payload, env.SESSION_SECRET) !== signature) return false;
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return data.exp > Date.now() && data.role === "admin";
  } catch { return false; }
}
async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (url.pathname === "/api/health" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT 1 AS ok").first<{ok:number}>();
    return json({ ok: row?.ok === 1, service: "bazar-abzar-molaei-api" });
  }
  if (url.pathname === "/api/categories" && request.method === "GET") {
    const { results } = await env.DB.prepare("SELECT id,name,slug FROM categories WHERE is_active=1 ORDER BY sort_order,name").all();
    return json(results);
  }
  if (url.pathname === "/api/products" && request.method === "GET") {
    const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
    const category = url.searchParams.get("category");
    const rows = await env.DB.prepare(`SELECT p.id,p.name,p.slug,p.description,p.brand,p.price_toman,p.old_price_toman,p.stock_quantity,p.image_url,p.is_featured,c.name AS category
      FROM products p LEFT JOIN categories c ON c.id=p.category_id
      WHERE p.is_active=1 AND (?='' OR p.name LIKE '%'||?||'%' OR p.brand LIKE '%'||?||'%')
      AND (?='' OR c.slug=?) ORDER BY p.is_featured DESC,p.created_at DESC LIMIT 100`)
      .bind(q,q,q,category||"",category||"").all();
    return json(rows.results);
  }
  if (url.pathname === "/api/reviews" && request.method === "GET") {
    const id = Number(url.searchParams.get("product_id"));
    if (!Number.isSafeInteger(id) || id < 1) return json({error:"product_id نامعتبر است"},400);
    const {results}=await env.DB.prepare("SELECT id,customer_name,rating,body,created_at FROM reviews WHERE product_id=? AND is_approved=1 ORDER BY created_at DESC LIMIT 50").bind(id).all();
    return json(results);
  }
  if (url.pathname === "/api/reviews" && request.method === "POST") {
    const body = await request.json().catch(()=>null) as any;
    if (!body || !Number.isSafeInteger(Number(body.product_id)) || !String(body.customer_name||"").trim() || !String(body.body||"").trim() || !Number.isInteger(Number(body.rating)) || Number(body.rating)<1 || Number(body.rating)>5) return json({error:"اطلاعات نظر کامل و معتبر نیست"},400);
    await env.DB.prepare("INSERT INTO reviews(product_id,customer_name,rating,body) SELECT id,?,?,? FROM products WHERE id=? AND is_active=1")
      .bind(String(body.customer_name).trim().slice(0,80),Number(body.rating),String(body.body).trim().slice(0,1500),Number(body.product_id)).run();
    return json({ok:true,message:"نظر پس از بررسی مدیر منتشر می‌شود"},201);
  }
  if (url.pathname === "/api/admin/login" && request.method === "POST") {
    if (!env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET) return json({error:"تنظیم امن مدیر هنوز تکمیل نشده است"},503);
    const body = await request.json().catch(()=>null) as any;
    const passHash = await digest(String(body?.password || ""));
    if (passHash !== env.ADMIN_PASSWORD_HASH) return json({error:"اطلاعات ورود صحیح نیست"},401);
    const payload = btoa(JSON.stringify({role:"admin",exp:Date.now()+8*60*60*1000})).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
    return json({token:payload+"."+await sign(payload,env.SESSION_SECRET),expires_in:28800});
  }
  if (url.pathname.startsWith("/api/admin/")) {
    if (!await isAdmin(request,env)) return json({error:"دسترسی غیرمجاز"},401);
    if (url.pathname === "/api/admin/products" && request.method === "POST") {
      const b=await request.json().catch(()=>null) as any;
      const name=String(b?.name||"").trim(), price=Number(b?.price_toman), stock=Number(b?.stock_quantity||0);
      if(!name || !Number.isSafeInteger(price)||price<0||!Number.isSafeInteger(stock)||stock<0) return json({error:"نام، قیمت و موجودی معتبر الزامی است"},400);
      const categoryId=Number(b.category_id)||null;
      const slug=slugify(name)+"-"+randomCode().toLowerCase();
      const result=await env.DB.prepare("INSERT INTO products(category_id,name,slug,description,brand,sku,price_toman,old_price_toman,stock_quantity,image_url,is_featured) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
       .bind(categoryId,name,slug,String(b.description||""),String(b.brand||""),String(b.sku||""),price,b.old_price_toman==null?null:Number(b.old_price_toman),stock,String(b.image_url||""),b.is_featured?1:0).run();
      return json({ok:true,id:result.meta.last_row_id,slug},201);
    }
    if (url.pathname === "/api/admin/reviews" && request.method === "GET") {
      const {results}=await env.DB.prepare("SELECT id,product_id,customer_name,rating,body,created_at FROM reviews WHERE is_approved=0 ORDER BY created_at").all();
      return json(results);
    }
    const reviewMatch=url.pathname.match(/^\/api\/admin\/reviews\/(\d+)\/approve$/);
    if(reviewMatch && request.method==="POST"){
      await env.DB.prepare("UPDATE reviews SET is_approved=1 WHERE id=?").bind(Number(reviewMatch[1])).run();
      return json({ok:true});
    }
  }
  if (url.pathname === "/api/orders" && request.method === "POST") {
    const b=await request.json().catch(()=>null) as any;
    if(!b || !Array.isArray(b.items)||!b.items.length||b.items.length>30 || !String(b.customer_name||"").trim() || !/^09\d{9}$/.test(String(b.phone||"")) || !String(b.province||"").trim() || !String(b.city||"").trim() || !String(b.address||"").trim()) return json({error:"اطلاعات مشتری و نشانی کامل نیست"},400);
    const ids=b.items.map((x:any)=>Number(x.product_id));
    if(ids.some((id:number)=>!Number.isSafeInteger(id)||id<1)) return json({error:"سبد خرید نامعتبر است"},400);
    const unique=[...new Set(ids)];
    const placeholders=unique.map(()=>"?").join(",");
    const found=await env.DB.prepare(`SELECT id,name,price_toman,stock_quantity FROM products WHERE is_active=1 AND id IN (${placeholders})`).bind(...unique).all<any>();
    if(found.results.length!==unique.length) return json({error:"یکی از کالاها در دسترس نیست"},409);
    let subtotal=0; const lines:any[]=[];
    for(const item of b.items){const p=found.results.find((x:any)=>x.id===Number(item.product_id));const qty=Number(item.quantity);if(!Number.isSafeInteger(qty)||qty<1||qty>50||qty>p.stock_quantity)return json({error:"موجودی یا تعداد یکی از کالاها کافی نیست"},409);subtotal+=p.price_toman*qty;lines.push({p,qty});}
    if(!Number.isSafeInteger(subtotal)||subtotal>5000000000)return json({error:"مبلغ سفارش نامعتبر است"},400);
    const shipping=Number.isSafeInteger(Number(b.shipping_toman))&&Number(b.shipping_toman)>=0?Number(b.shipping_toman):0;
    const code=randomCode();
    const order=await env.DB.prepare("INSERT INTO orders(tracking_code,customer_name,phone,province,city,address,postal_code,note,subtotal_toman,shipping_toman,total_toman) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
      .bind(code,String(b.customer_name).trim().slice(0,100),String(b.phone),String(b.province).trim().slice(0,80),String(b.city).trim().slice(0,80),String(b.address).trim().slice(0,1000),String(b.postal_code||"").slice(0,20),String(b.note||"").slice(0,500),subtotal,shipping,subtotal+shipping).run();
    for(const line of lines) await env.DB.prepare("INSERT INTO order_items(order_id,product_id,product_name,unit_price_toman,quantity,line_total_toman) VALUES(?,?,?,?,?,?)")
      .bind(order.meta.last_row_id,line.p.id,line.p.name,line.p.price_toman,line.qty,line.p.price_toman*line.qty).run();
    return json({ok:true,tracking_code:code,total_toman:subtotal+shipping,payment_status:"unpaid",message:"سفارش ثبت شد؛ برای پرداخت باید درگاه بانکی متصل شود."},201);
  }
  const track=url.pathname.match(/^\/api\/orders\/([A-Z0-9]+)$/);
  if(track && request.method==="GET"){
    const order=await env.DB.prepare("SELECT tracking_code,customer_name,total_toman,status,payment_status,created_at FROM orders WHERE tracking_code=?").bind(track[1]).first();
    if(!order)return json({error:"سفارشی با این کد پیدا نشد"},404);
    const items=await env.DB.prepare("SELECT product_name,quantity,unit_price_toman,line_total_toman FROM order_items WHERE order_id=(SELECT id FROM orders WHERE tracking_code=?)").bind(track[1]).all();
    return json({order,items:items.results});
  }
  return json({error:"مسیر پیدا نشد"},404);
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url=new URL(request.url);
    if(url.pathname.startsWith("/api/")) {
      try { return cors(await handle(request,env)); }
      catch(error) { return cors(json({error:"خطای داخلی سرور",detail:"لطفاً بعداً تلاش کنید."},500)); }
    }
    return env.ASSETS.fetch(request);
  }
};

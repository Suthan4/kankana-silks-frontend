import type { Product } from "@/lib/api/product.api";
export const SITE_URL = "https://www.kankanasilks.com";
export function JsonLd({data}:{data:Record<string,unknown>|Record<string,unknown>[]}) {
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}} />;
}
export function breadcrumbJsonLd(items:{name:string;path:string}[]) {
 return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,index)=>({"@type":"ListItem",position:index+1,name:item.name,item:`${SITE_URL}${item.path}`}))};
}
export function faqPageJsonLd(items:ReadonlyArray<{question:string;answer:string}>) {
 return {"@context":"https://schema.org","@type":"FAQPage",mainEntity:items.map(item=>({"@type":"Question",name:item.question,acceptedAnswer:{"@type":"Answer",text:item.answer}}))};
}
function totalStock(product:Product):number|null {
 if(product.hasVariants){const variants=product.variants??[];if(!variants.length||variants.some(v=>!Array.isArray(v.stock)))return null;return variants.flatMap(v=>v.stock??[]).reduce((sum,s)=>sum+(Number(s.quantity)||0),0);}
 if(!Array.isArray(product.stock))return null;
 return product.stock.reduce((sum,s)=>sum+(Number(s.quantity)||0),0);
}
export function productJsonLd(product:Product,canonicalPath:string) {
 const images=(product.media??[]).filter(m=>m.type==="IMAGE"&&m.url).map(m=>m.url);
 const prices=product.hasVariants?(product.variants??[]).map(v=>Number(v.sellingPrice??v.price)).filter(p=>Number.isFinite(p)&&p>0):[Number(product.sellingPrice)].filter(p=>Number.isFinite(p)&&p>0);
 const stock=totalStock(product);
 const availability=stock===null?undefined:stock>0?"https://schema.org/InStock":product.allowOutOfStockOrders?"https://schema.org/BackOrder":"https://schema.org/OutOfStock";
 const url=SITE_URL+canonicalPath;
 const description=product.description?.replace(/\\s+/g," ").trim();
 const base={url,priceCurrency:"INR",...(availability?{availability}:{}),itemCondition:"https://schema.org/NewCondition",seller:{"@type":"Organization",name:"Kankana Silks"}};
 const offers=prices.length===0?undefined:product.hasVariants&&prices.length>1?{"@type":"AggregateOffer",...base,lowPrice:Math.min(...prices).toFixed(2),highPrice:Math.max(...prices).toFixed(2),offerCount:prices.length}:{"@type":"Offer",...base,price:prices[0].toFixed(2)};
 return {"@context":"https://schema.org","@type":"Product",name:product.name,...(description?{description}:{}),...(images.length?{image:images}:{}),sku:product.sku,url,brand:{"@type":"Brand",name:"Kankana Silks"},...(product.category?.name?{category:product.category.name}:{}),...(offers?{offers}:{})};
}

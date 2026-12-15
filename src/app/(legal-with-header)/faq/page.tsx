import type { Metadata } from "next";
import FAQ from "@/components/legal/faq";
import { JsonLd, faqPageJsonLd } from "@/lib/seo/json-ld";
import { FAQ_ITEMS } from "@/lib/seo/faq-data";
export const metadata:Metadata={title:"Saree Shopping FAQs and Order Help",description:"Find answers about shopping at Kankana Silks, product details, payments, shipping, order tracking, returns and saree care.",alternates:{canonical:"/faq"},robots:{index:true,follow:true}};
export default function Faqpage(){return <><JsonLd data={faqPageJsonLd(FAQ_ITEMS)}/><FAQ/></>}

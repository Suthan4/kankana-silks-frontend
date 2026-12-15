"use client";
import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/seo/faq-data";
const FAQ: React.FC = () => {
 const [activeIndex,setActiveIndex] = useState<number|null>(0);
 return <div className="bg-white"><div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
 <h1 className="mb-8 text-3xl font-futura-bold text-gray-900 sm:text-4xl">Frequently Asked Questions</h1>
 <div className="space-y-4">{FAQ_ITEMS.map((faq,index)=>{const open=activeIndex===index;return <section key={faq.question} className="overflow-hidden rounded-lg border border-gray-200">
 <button id={`faq-question-${index+1}`} type="button" aria-expanded={open} aria-controls={`faq-answer-${index+1}`} onClick={()=>setActiveIndex(open?null:index)} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80505c]">
 <span className="font-medium text-gray-900">{faq.question}</span><ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${open?"rotate-180":""}`} /></button>
 <div id={`faq-answer-${index+1}`} role="region" aria-labelledby={`faq-question-${index+1}`} hidden={!open}><div className="px-5 pb-4 text-sm text-gray-600 sm:text-base">{faq.answer}</div></div>
 </section>})}</div></div></div>;
};
export default FAQ;

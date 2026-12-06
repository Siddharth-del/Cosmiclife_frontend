import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { EASE } from "@/lib/motion";
export function AnnouncementBar() {
  const [i,setI]=useState(0);
  useEffect(()=>{const t=setInterval(()=>setI(n=>(n+1)%site.announcements.length),4500);return()=>clearInterval(t);},[]);
  return <div className="relative z-[51] flex min-h-9 items-center justify-center overflow-hidden bg-gradient-to-r from-[#7022D5] via-[#C21DBE] to-[#FF3F9B] px-4 py-1.5 text-white">
    <AnimatePresence mode="wait" initial={false}>
      <motion.p key={i} initial={{y:8,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-8,opacity:0}} transition={{duration:0.25,ease:EASE}} className="max-w-full text-balance text-center text-xs font-semibold leading-snug sm:text-sm">{site.announcements[i]}</motion.p>
    </AnimatePresence>
  </div>;
}

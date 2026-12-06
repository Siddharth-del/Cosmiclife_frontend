import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Backdrop } from "@/components/ui/Backdrop";
import { ButtonLink } from "@/components/ui/Button";
import { EASE } from "@/lib/motion";
import { site } from "@/lib/site";
function HeroActions({className}:{className?:string}) {
 return <div className={className}><ButtonLink href="/collections/all" variant="light" size="md" arrow>Shop all</ButtonLink><ButtonLink href="/recommendations" variant="outline-light" size="md" className="max-md:hidden">Find your pick</ButtonLink></div>;
}
export function HeroSection() {
 const ref=useRef<HTMLElement>(null);
 const {scrollYProgress}=useScroll({target:ref,offset:["start start","end start"]});
 const imgY=useTransform(scrollYProgress,[0,1],["0%","8%"]);
 const textY=useTransform(scrollYProgress,[0,1],["0%","-12%"]);
 const fade=useTransform(scrollYProgress,[0,0.7],[1,0]);
 return <section ref={ref} aria-label="Introduction" className="container-site pt-4 md:pt-6">
  <div className="relative overflow-hidden rounded-md bg-[#32105F] text-white shadow-sm">
   <div className="relative aspect-[1.55/1] min-h-[17rem] w-full md:aspect-[3.15/1] md:max-h-[27rem] md:min-h-0">
    <motion.div className="absolute inset-0" style={{y:imgY}} initial={{scale:1.04}} animate={{scale:1}} transition={{duration:1,ease:EASE}}>
     <Backdrop glow="right"/>
     <div aria-hidden className="absolute inset-0 opacity-35" style={{backgroundImage:"radial-gradient(circle at 12% 20%, rgba(255,255,255,.85) 0 1px, transparent 2px), radial-gradient(circle at 78% 32%, rgba(255,255,255,.7) 0 1px, transparent 2px), radial-gradient(circle at 55% 78%, rgba(255,255,255,.65) 0 1px, transparent 2px)",backgroundSize:"44px 44px, 58px 58px, 36px 36px"}}/>
    </motion.div>
    <div className="absolute inset-0 bg-gradient-to-r from-[#32105F]/85 via-[#7022D5]/25 to-[#FF3F9B]/15"/>
    <motion.div style={{y:textY,opacity:fade}} className="relative z-10 flex h-full flex-col justify-center px-6 py-8 md:px-14">
     <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-white/85 md:text-sm">DISCOVER COSMIC LIFE</p>
     <h1 className="max-w-2xl text-[clamp(2rem,5vw,4.4rem)] font-bold leading-[0.98] tracking-tight text-white">{site.tagline||"Find your next favourite"}</h1>
     <p className="mt-4 max-w-md text-sm text-white/85 md:text-base">Explore products across our latest collections</p>
     <HeroActions className="mt-6 flex flex-wrap gap-3"/>
    </motion.div>
    <div aria-hidden className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[24px] border-white/10 md:right-20 md:top-[-8rem] md:h-[32rem] md:w-[32rem] md:border-[40px]"/>
   </div>
  </div>
 </section>;
}

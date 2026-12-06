import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Backdrop } from "@/components/ui/Backdrop";
import { ButtonLink } from "@/components/ui/Button";
import { MaskLines } from "@/components/ui/Reveal";
import { EASE } from "@/lib/motion";
import { site } from "@/lib/site";

function HeroActions({ className }: { className?: string }) {
  return (
    <div className={className}>
      <ButtonLink href="/collections/all" variant="light" size="md" arrow>
        Shop all
      </ButtonLink>
      <ButtonLink href="/recommendations" variant="outline-light" size="md" className="max-md:hidden">
        Find your pick
      </ButtonLink>
    </div>
  );
}

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} aria-label="Introduction" className="container-site pt-3 md:pt-4">
      <div className="relative overflow-hidden rounded-2xl bg-espresso-deep text-ivory">
      <div className="relative aspect-[2/1] min-h-[15rem] w-full md:aspect-[3/1] md:max-h-[26rem] md:min-h-0">
        <motion.div
          className="absolute inset-0"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          <motion.div className="absolute inset-[-6%_0_0_0]" style={{ y: imgY }} initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }}>
            <Backdrop glow="right" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-espresso-deep/75 via-espresso-deep/5 to-espresso-deep/40 md:bg-gradient-to-r md:from-espresso-deep/75 md:via-espresso-deep/25 md:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-espresso-deep/45 to-transparent md:block" />
        </motion.div>

        <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 flex h-full flex-col justify-center px-6 md:px-12">
          <h1 className="text-[clamp(1.8rem,5vw,3.6rem)] font-light uppercase leading-[0.96]">
            <MaskLines lines={["The art of", "your presence"]} delay={0.55} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.1, ease: EASE }} className="mt-3 hidden max-w-sm font-display text-[1.2rem] italic text-ivory/85 md:block">
            {site.tagline}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.3, ease: EASE }}>
            <HeroActions className="mt-4 flex flex-wrap gap-2 md:mt-5 md:gap-3" />
          </motion.div>
        </motion.div>

      </div>

      </div>
    </section>
  );
}

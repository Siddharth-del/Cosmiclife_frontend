import { ArrowRight, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function HeroSection() {
  return (
    <section aria-labelledby="cosmiclife-hero-title" className="bg-white">
      <div className="container-site py-6 md:py-10 lg:py-14">
        <div className="grid min-h-[25rem] items-center gap-8 overflow-hidden rounded-sm bg-[#F7F4F3] px-6 py-10 sm:px-10 md:grid-cols-[1.08fr_0.92fr] md:gap-6 md:px-12 lg:min-h-[31rem] lg:px-16">
          <div className="relative z-10 max-w-[39rem]">
            <p className="mb-5 font-sans text-[11px] font-semibold tracking-[0.16em] text-[#9A5267] sm:text-xs">
              DISCOVER THE WORLD OF COSMICLIFE
            </p>
            <h1
              id="cosmiclife-hero-title"
              className="max-w-[11ch] font-display text-[clamp(2.625rem,5.4vw,4.75rem)] font-medium leading-[0.94] tracking-[-0.025em] text-[#282C3F]"
            >
              Find what feels like you.
            </h1>
            <p className="mt-5 max-w-[28rem] font-sans text-sm leading-[1.7] text-[#535766] sm:text-base lg:text-lg">
              Thoughtfully selected products. Distinctive collections. Everyday discoveries.
            </p>
            <div className="mt-7 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:items-center">
              <ButtonLink
                href="/collections/all"
                variant="primary"
                size="lg"
                arrow
                className="h-12 justify-center rounded-sm bg-[#282C3F] px-6 text-[13px] font-semibold normal-case tracking-normal text-white before:bg-[#41465C] sm:text-sm"
              >
                Explore Collections
              </ButtonLink>
              <ButtonLink
                href="/recommendations"
                variant="outline"
                size="lg"
                className="h-12 justify-center rounded-sm border-[#B9B5B4] px-6 text-[13px] font-medium normal-case tracking-normal text-[#282C3F] before:bg-[#E9E3E1] hover:text-[#282C3F] sm:text-sm"
              >
                Find Your Pick
              </ButtonLink>
            </div>
          </div>

          <div aria-hidden="true" className="relative mx-auto flex aspect-[1.12/1] w-full max-w-[27rem] items-center justify-center md:aspect-square">
            <div className="absolute h-[82%] w-[82%] rounded-full bg-[#E9D9D8]" />
            <div className="absolute h-[66%] w-[66%] rounded-full border border-[#C9A9A8]" />
            <div className="absolute h-[49%] w-[49%] rounded-full bg-[#D6B9B7]" />
            <div className="absolute right-[12%] top-[13%] h-5 w-5 rounded-full bg-[#B96C80]" />
            <div className="absolute bottom-[15%] left-[12%] h-3 w-3 rounded-full bg-[#282C3F]" />
            <div className="relative flex h-[37%] w-[37%] items-center justify-center rounded-full bg-[#282C3F] text-white shadow-[0_18px_45px_rgba(40,44,63,0.16)]">
              <span className="font-display text-[clamp(4rem,9vw,7rem)] font-medium leading-none">C</span>
            </div>
            <div className="absolute bottom-[8%] right-[5%] flex items-center gap-2 rounded-full border border-[#D4C5C2] bg-[#F7F4F3]/90 px-3 py-2 font-sans text-[10px] font-semibold tracking-[0.12em] text-[#535766]">
              <Compass className="h-3.5 w-3.5 text-[#9A5267]" strokeWidth={1.6} />
              MADE FOR DISCOVERY
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

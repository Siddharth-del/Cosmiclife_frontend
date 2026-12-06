export interface CategoryPalette {
  bg: string; surface: string; ink: string; muted: string; accent: string; tone: "light" | "dark";
}
export const DEFAULT_PALETTE: CategoryPalette = { bg:"#FFFFFF", surface:"#F5F5F6", ink:"#282C3F", muted:"#535766", accent:"#FF3F6C", tone:"light" };
const NAMED: Record<string, CategoryPalette> = {
  attar: DEFAULT_PALETTE, attars: DEFAULT_PALETTE, oud: DEFAULT_PALETTE,
  perfume: DEFAULT_PALETTE, perfumes: DEFAULT_PALETTE, handicraft: DEFAULT_PALETTE,
  handicrafts: DEFAULT_PALETTE, "gift-sets": DEFAULT_PALETTE, "new-arrivals": DEFAULT_PALETTE,
};
const DARK_POOL: CategoryPalette[] = [
  {bg:"#282C3F",surface:"#3E4259",ink:"#FFFFFF",muted:"#C4C6D0",accent:"#FF3F6C",tone:"dark"},
  {bg:"#32105F",surface:"#4B1B83",ink:"#FFFFFF",muted:"#E6D8F4",accent:"#FF7BB5",tone:"dark"},
];
function hash(value:string):number { let h=0; for(let i=0;i<value.length;i++) h=(h*31+value.charCodeAt(i))>>>0; return h; }
/** Categories use the white retail theme by default; dark sections are opt-in through the admin theme. */
export function categoryPalette(slug:string|null|undefined,theme?:"light"|"dark"|null):CategoryPalette {
  if(theme!=="dark") return DEFAULT_PALETTE;
  const key=(slug??"").trim().toLowerCase(); const named=NAMED[key];
  if(named&&named.tone==="dark") return named;
  return DARK_POOL[hash(key||"dark")%DARK_POOL.length];
}
export function paletteVars(p:CategoryPalette):Record<string,string> {
  return {"--cat-bg":p.bg,"--cat-surface":p.surface,"--cat-ink":p.ink,"--cat-muted":p.muted,"--cat-accent":p.accent};
}

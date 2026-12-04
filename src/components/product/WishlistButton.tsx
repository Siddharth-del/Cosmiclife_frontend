import { Heart } from 'lucide-react';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { toast } from '@/store/ui';
import { cn } from '@/utils/cn';

interface Props {
  productId: number;
  productName: string;
  variant?: 'overlay' | 'button';
  className?: string;
}

export function WishlistButton({ productId, productName, variant = 'overlay', className }: Props) {
  const saved = useWishlist((s) => s.ids.includes(productId));
  const toggle = useWishlist((s) => s.toggle);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(productId);
    if (!saved) toast.success('Saved to your wishlist', { label: 'View', to: '/wishlist' });
  };

  const label = saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`;

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          'inline-flex h-12 items-center justify-center gap-2 rounded-md border border-edge px-5 text-base font-medium text-ink transition-colors duration-150 ease-cosmic hover:border-ink hover:bg-raised',
          className,
        )}
      >
        <Heart size={18} strokeWidth={1.5} className={saved ? 'fill-copper text-copper' : ''} aria-hidden="true" />
        {saved ? 'Saved' : 'Wishlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-ink shadow-card transition-[opacity,transform] duration-150 ease-cosmic hover:text-copper active:scale-95',
        saved ? 'opacity-100' : 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100',
        className,
      )}
    >
      <Heart size={18} strokeWidth={1.5} className={saved ? 'fill-copper text-copper' : ''} aria-hidden="true" />
    </button>
  );
}

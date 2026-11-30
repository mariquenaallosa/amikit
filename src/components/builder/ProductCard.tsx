import { memo, useEffect, useRef } from 'react';
import { availabilityLabel, availableStock, formatARS, productAvailable } from '../../domain';
import type { Product } from '../../domain';
import { PlusIcon } from './icons';
import { Stepper } from './Stepper';

interface Props {
  product: Product;
  quantity: number;
  onChange: (productId: string, quantity: number) => void;
}

function photoOf(product: Product): string | null {
  return product.photo?.trim() || product.variants.find((v) => v.photo?.trim())?.photo?.trim() || null;
}

/** Branded stand-in for products without a photo: the yellow box on the red and blue table. */
function PhotoPlaceholder() {
  return (
    <>
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <rect width="120" height="120" fill="#e8482c" />
        <path d="M0 0H120L0 84Z" fill="#1a35a0" />
        <rect x="24" y="38" width="72" height="44" rx="3" fill="#f5d90a" />
        <path d="M18 38H102L96 24H24Z" fill="#d9bd00" />
        <rect x="54" y="38" width="12" height="44" fill="#c0e64c" />
      </svg>
      <span className="product-photo-label">Foto próximamente</span>
    </>
  );
}

export const ProductCard = memo(function ProductCard({ product, quantity, onChange }: Props) {
  const max = productAvailable(product);
  const soldOut = max === 0;
  const prices = product.variants.map((v) => v.price);
  const lowest = Math.min(...prices);
  const varies = Math.max(...prices) !== lowest;
  const inStockLabels = product.variants.filter((v) => availableStock(v) > 0).map((v) => v.label);
  const photo = photoOf(product);

  // Keep keyboard focus on the control that replaces the one just pressed.
  const plusRef = useRef<HTMLButtonElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<'plus' | 'add' | null>(null);
  useEffect(() => {
    if (pendingFocus.current === 'plus') plusRef.current?.focus();
    if (pendingFocus.current === 'add') addRef.current?.focus();
    pendingFocus.current = null;
  }, [quantity]);

  const change = (next: number) => {
    if (quantity === 0 && next > 0) pendingFocus.current = 'plus';
    if (quantity > 0 && next === 0) pendingFocus.current = 'add';
    onChange(product.id, next);
  };

  return (
    <li className="product" data-sold-out={soldOut ? 'true' : undefined}>
      <div className="product-photo">
        {photo ? <img src={photo} alt="" width="240" height="240" loading="lazy" decoding="async" /> : <PhotoPlaceholder />}
      </div>

      <div className="product-body">
        <div className="product-head">
          <h3>{product.name}</h3>
          {product.example && <span className="tag-example">Ejemplo</span>}
        </div>

        <p className="product-meta">
          <span className="product-price num">
            {varies && <span className="product-from">Desde </span>}
            {formatARS(lowest)}
          </span>
          <span className="product-stock" data-state={soldOut ? 'out' : 'in'}>
            {availabilityLabel(!soldOut)}
          </span>
        </p>

        {inStockLabels.length > 0 && (
          <div className="product-variants">
            <span className="product-variants-lead">Disponible en:</span>
            <ul aria-label={`Variantes de ${product.name}`}>
              {inStockLabels.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="product-action">
          {soldOut ? (
            <button type="button" className="product-add" disabled>
              Sin stock
            </button>
          ) : quantity === 0 ? (
            <button
              type="button"
              className="product-add"
              ref={addRef}
              aria-label={`Sumar ${product.name} a mi caja`}
              onClick={() => change(1)}
            >
              <PlusIcon />
              Sumar a mi caja
            </button>
          ) : (
            <>
              <Stepper ref={plusRef} name={product.name} quantity={quantity} max={max} onChange={change} />
              {quantity >= max && <span className="product-max">Es todo lo que hay</span>}
            </>
          )}
        </div>
      </div>
    </li>
  );
});

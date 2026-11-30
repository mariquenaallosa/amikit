import type { ReactNode } from 'react';
import { formatARS } from '../../domain';
import { GiftIcon } from '../builder/icons';
import type { SummaryModel } from './model';

interface Props {
  model: SummaryModel;
  /** Links under the list, such as "Editar mi kit". */
  actions?: ReactNode;
  headingId?: string;
}

/** The yellow box: what the customer is ordering and what it costs. Shared by /pedido and the confirmation. */
export function OrderSummary({ model, actions, headingId = 'resumen-titulo' }: Props) {
  const isKit = model.kind === 'kit';
  const hasExamples = model.lines.some((line) => line.example);

  return (
    <section className="receipt" aria-labelledby={headingId}>
      <div className="receipt-head">
        <GiftIcon />
        <h2 id={headingId}>{model.title}</h2>
        <span className="receipt-kind" data-kind={model.kind}>
          {isKit ? 'Kit armado por AmiKit' : 'Kit a tu medida'}
        </span>
      </div>
      <p className="receipt-price-note">
        {isKit
          ? 'Tiene un precio fijo, sin importar los productos que lleve.'
          : 'El precio es la suma de los productos que elegiste, sin costo por la caja.'}
      </p>

      <ul className="receipt-lines">
        {model.lines.map((line) => (
          <li key={line.key} className="receipt-line">
            <span className="receipt-qty num">{line.quantity}&times;</span>
            <span className="receipt-name">
              {line.name}
              {line.example && <span className="tag-example">Ejemplo</span>}
            </span>
            {line.unitPrice !== undefined && (
              <span className="receipt-money num">{formatARS(line.unitPrice * line.quantity)}</span>
            )}
          </li>
        ))}
      </ul>

      {hasExamples && (
        <p className="receipt-fine">
          &ldquo;Ejemplo&rdquo; marca productos de muestra: el catálogo final se confirma por WhatsApp.
        </p>
      )}
      {!isKit && (
        <p className="receipt-fine">
          Si un producto viene en varias opciones (aroma, sabor o tono), elegimos una al armar tu caja y te lo
          confirmamos por WhatsApp.
        </p>
      )}

      <p className="receipt-total">
        <span>Total</span>
        <span className="receipt-total-amount num">{formatARS(model.total)}</span>
      </p>
      <p className="receipt-fine">
        El envío no está incluido: se coordina con vos por WhatsApp. Entregamos solo en Posadas.
      </p>

      {actions && <div className="receipt-actions">{actions}</div>}
    </section>
  );
}

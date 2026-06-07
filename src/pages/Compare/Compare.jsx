import { ShoppingCart, Trash2 } from 'lucide-react';
import { parseSpecs } from '../../utils/specs.js';

const collectSpecRows = products => {
  const rows = new Set(['Категория', 'Бренд', 'Цена', 'Наличие', 'Рейтинг']);
  for (const product of products) {
    parseSpecs(product.specs).forEach(item => rows.add(item.name));
  }
  return [...rows];
};

const valueForRow = (product, row) => {
  if (row === 'Категория') return product.cat;
  if (row === 'Бренд') return product.brand;
  if (row === 'Цена') return `${Number(product.price).toLocaleString()} ₽`;
  if (row === 'Наличие') return `${product.stock} шт.`;
  if (row === 'Рейтинг') return String(product.rating);
  const spec = parseSpecs(product.specs).find(item => item.name === row);
  return spec?.value || '—';
};

export default function Compare({ products, onRemove, onAdd, nav }) {
  const rows = collectSpecRows(products);

  if (!products.length) {
    return (
      <section className="empty compare-empty">
        <h1>Сравнение товаров</h1>
        <p>Добавьте товары к сравнению из каталога или карточки товара.</p>
        <button onClick={() => nav('catalog')}>Перейти в каталог</button>
      </section>
    );
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="section-kicker">05TECH</span>
          <h1>Сравнение товаров</h1>
        </div>
        <b>{products.length} из 4 товаров</b>
      </div>

      <div className="compare-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Параметр</th>
              {products.map(product => (
                <th key={product.id}>
                  <img src={product.img} alt={product.title} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = `https://tse1.mm.bing.net/th?q=${encodeURIComponent(product.title + ' product photo')}&w=900&h=700&c=7&rs=1&p=0&o=5&pid=1.7`; }} />
                  <b>{product.title}</b>
                  <span>{Number(product.price).toLocaleString()} ₽</span>
                  <div className="compare-actions">
                    <button onClick={() => onAdd(product)}><ShoppingCart /> В корзину</button>
                    <button className="danger" onClick={() => onRemove(product.id)}><Trash2 /> Убрать</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row}>
                <td>{row}</td>
                {products.map(product => <td key={`${product.id}-${row}`}>{valueForRow(product, row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

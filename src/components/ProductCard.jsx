import { GitCompareArrows, Info, ShoppingCart } from 'lucide-react';

export default function ProductCard({ product, onAdd, onOpenProduct, onToggleCompare, isCompared = false }) {
  const fallbackImg = `https://tse1.mm.bing.net/th?q=${encodeURIComponent(product.title + ' product photo')}&w=900&h=700&c=7&rs=1&p=0&o=5&pid=1.7`;

  return (
    <article className="card">
      <button className="product-visual" onClick={() => onOpenProduct(product.id)} title="Открыть карточку товара">
        <img src={product.img} alt={product.title} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImg; }} />
      </button>
      <small>{product.cat} • в наличии: {product.stock}</small>
      <h3 onClick={() => onOpenProduct(product.id)}>{product.title}</h3>
      <p>{product.desc}</p>
      <div className="stars">{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</div>
      <b>{product.price.toLocaleString()} ₽ {product.old > product.price && <em>{product.old.toLocaleString()} ₽</em>}</b>
      <div className="card-actions">
        <button onClick={() => onAdd(product)}><ShoppingCart /> В корзину</button>
        <button className="secondary" onClick={() => onOpenProduct(product.id)}><Info /> Подробнее</button>
        <button className={isCompared ? 'secondary active' : 'secondary'} onClick={() => onToggleCompare(product)}><GitCompareArrows /> {isCompared ? 'В сравнении' : 'Сравнить'}</button>
      </div>
    </article>
  );
}

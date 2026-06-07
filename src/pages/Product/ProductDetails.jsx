import { ArrowLeft, GitCompareArrows, ShoppingCart } from 'lucide-react';
import { parseSpecs } from '../../utils/specs.js';

export default function ProductDetails({ product, onAdd, onToggleCompare, isCompared, nav }) {
  const fallbackImg = product ? `https://tse1.mm.bing.net/th?q=${encodeURIComponent(product.title + ' product photo')}&w=1200&h=900&c=7&rs=1&p=0&o=5&pid=1.7` : 'https://placehold.co/900x600/101827/ffffff?text=05TECH';

  if (!product) {
    return (
      <section className="empty product-empty">
        <h1>Товар не найден</h1>
        <p>Возможно, товар был удален из базы данных.</p>
        <button onClick={() => nav('catalog')}><ArrowLeft /> Вернуться в каталог</button>
      </section>
    );
  }

  const specs = parseSpecs(product.specs);

  return (
    <section className="product-page">
      <button className="secondary back-btn" onClick={() => nav('catalog', { category: product.cat })}><ArrowLeft /> Назад в категорию</button>

      <div className="product-detail-card">
        <div className="product-gallery">
          <img src={product.img} alt={product.title} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImg; }} />
        </div>

        <div className="product-info">
          <span className="section-kicker">{product.cat} • {product.brand}</span>
          <h1>{product.title}</h1>
          <p>{product.desc}</p>
          <div className="stars">{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))} <small>{product.rating}</small></div>
          <div className="product-price">
            <b>{product.price.toLocaleString()} ₽</b>
            {product.old > product.price && <em>{product.old.toLocaleString()} ₽</em>}
          </div>
          <p className="bonus-note">За покупку будет начислено примерно {Math.floor(Number(product.price) * 0.01).toLocaleString()} бонусных баллов.</p>
          <div className="product-actions">
            <button onClick={() => onAdd(product)}><ShoppingCart /> В корзину</button>
            <button className={isCompared ? 'secondary active' : 'secondary'} onClick={() => onToggleCompare(product)}><GitCompareArrows /> {isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}</button>
          </div>
        </div>
      </div>

      <section className="specs-block">
        <h2>Характеристики товара</h2>
        <div className="specs-grid">
          {specs.length ? specs.map((item, index) => (
            <div key={`${item.name}-${index}`}>
              <span>{item.name}</span>
              <b>{item.value}</b>
            </div>
          )) : <p>Характеристики для товара пока не заполнены.</p>}
        </div>
      </section>
    </section>
  );
}

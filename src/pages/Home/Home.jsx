import { Gamepad2, Headphones, Laptop, Refrigerator, ShieldCheck, Smartphone, Star, Tablet, Truck, Tv } from 'lucide-react';
import HeroSlider from '../../components/HeroSlider.jsx';
import ProductGrid from '../../components/ProductGrid.jsx';

const categoryIcons = {
  'Телефоны': Smartphone,
  'Ноутбуки': Laptop,
  'Бытовая техника': Refrigerator,
  'ТВ': Tv,
  'Гейминг': Gamepad2,
  'Планшеты': Tablet,
  'Аксессуары': Headphones
};

export default function Home({ slides, products, onAdd, nav, onOpenProduct, onToggleCompare, compareIds }) {
  const popularProducts = [...products].sort((a, b) => b.rating - a.rating).slice(0, 10);
  const categories = [...new Set(products.map(product => product.cat))];

  return (
    <>
      <HeroSlider slides={slides} nav={nav} />

      <section className="perks">
        <span><Truck /> Доставка по Дагестану</span>
        <span><ShieldCheck /> Гарантия и проверка</span>
        <span><Star /> Рейтинг и отзывы</span>
      </section>

      <section className="category-showcase">
        <div className="section-title">
          <span className="section-kicker">Разделы каталога</span>
          <h2>Выбирайте не через старый список, а через удобные плитки</h2>
        </div>
        <div className="category-grid">
          {categories.map(category => {
            const Icon = categoryIcons[category] || Star;
            const count = products.filter(product => product.cat === category).length;
            return (
              <button key={category} onClick={() => nav('catalog', { category })}>
                <Icon />
                <b>{category}</b>
                <small>{count} товаров</small>
              </button>
            );
          })}
        </div>
      </section>

      <div className="section-title row-title">
        <div>
          <span className="section-kicker">Популярное</span>
          <h2>Хиты продаж</h2>
        </div>
        <button onClick={() => nav('catalog')}>В каталог</button>
      </div>
      <ProductGrid products={popularProducts} onAdd={onAdd} onOpenProduct={onOpenProduct} onToggleCompare={onToggleCompare} compareIds={compareIds} />
    </>
  );
}

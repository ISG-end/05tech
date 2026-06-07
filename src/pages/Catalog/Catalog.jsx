import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ProductGrid from '../../components/ProductGrid.jsx';

export default function Catalog({ products, onAdd, initialCategory = 'Все', initialDiscount = false, onOpenProduct, onToggleCompare, compareIds }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory || 'Все');
  const [sort, setSort] = useState('');
  const [onlyDiscounts, setOnlyDiscounts] = useState(Boolean(initialDiscount));

  useEffect(() => {
    setCategory(initialCategory || 'Все');
    setOnlyDiscounts(Boolean(initialDiscount));
  }, [initialCategory, initialDiscount]);

  const categories = ['Все', ...new Set(products.map(product => product.cat))];

  const filteredProducts = useMemo(() => {
    const result = products.filter(product => {
      const searchText = `${product.title} ${product.brand} ${product.cat}`.toLowerCase();
      const matchesSearch = searchText.includes(query.toLowerCase());
      const matchesCategory = category === 'Все' || product.cat === category;
      const matchesDiscount = !onlyDiscounts || Number(product.old) > Number(product.price);
      return matchesSearch && matchesCategory && matchesDiscount;
    });

    if (sort === 'cheap') result.sort((a, b) => a.price - b.price);
    if (sort === 'expensive') result.sort((a, b) => b.price - a.price);
    if (sort === 'rate') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, query, category, sort, onlyDiscounts]);

  const selectCategory = item => {
    setCategory(item);
    setOnlyDiscounts(false);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <span className="section-kicker">Каталог 05TECH</span>
          <h1>{onlyDiscounts ? 'Товары со скидкой' : category === 'Все' ? 'Техника и электроника' : category}</h1>
        </div>
        <b>{filteredProducts.length} товаров</b>
      </div>

      <div className="catalog-layout">
        <aside className="sidebar-filter">
          <h3><SlidersHorizontal /> Фильтры</h3>
          <p>Сортировка</p>
          <div className="chip-list vertical">
            <button className={sort === '' ? 'active' : ''} onClick={() => setSort('')}>По умолчанию</button>
            <button className={sort === 'cheap' ? 'active' : ''} onClick={() => setSort('cheap')}>Сначала дешевле</button>
            <button className={sort === 'expensive' ? 'active' : ''} onClick={() => setSort('expensive')}>Сначала дороже</button>
            <button className={sort === 'rate' ? 'active' : ''} onClick={() => setSort('rate')}>По рейтингу</button>
          </div>
        </aside>

        <section>
          <div className="search-panel">
            <label><Search /> <input required placeholder="Искать смартфон, ноутбук, телевизор..." value={query} onChange={event => setQuery(event.target.value)} /></label>
          </div>

          <div className="chip-list categories-line">
            <button className={onlyDiscounts ? 'active' : ''} onClick={() => { setCategory('Все'); setOnlyDiscounts(true); }}>Скидки</button>
            {categories.map(item => <button key={item} className={!onlyDiscounts && category === item ? 'active' : ''} onClick={() => selectCategory(item)}>{item}</button>)}
          </div>

          <ProductGrid products={filteredProducts} onAdd={onAdd} onOpenProduct={onOpenProduct} onToggleCompare={onToggleCompare} compareIds={compareIds} />
        </section>
      </div>
    </>
  );
}

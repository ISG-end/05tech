import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products, onAdd, onOpenProduct, onToggleCompare, compareIds = [] }) {
  if (!products.length) return <div className="empty">Товары не найдены</div>;

  return (
    <div className="grid">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onAdd={onAdd}
          onOpenProduct={onOpenProduct}
          onToggleCompare={onToggleCompare}
          isCompared={compareIds.includes(Number(product.id))}
        />
      ))}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import Header from '../layouts/Header.jsx';
import Footer from '../layouts/Footer.jsx';
import Home from '../pages/Home/Home.jsx';
import Catalog from '../pages/Catalog/Catalog.jsx';
import Cart from '../pages/Cart/Cart.jsx';
import Login from '../pages/Auth/Login.jsx';
import Reviews from '../pages/Reviews/Reviews.jsx';
import Admin from '../pages/Admin/Admin.jsx';
import ProductDetails from '../pages/Product/ProductDetails.jsx';
import Compare from '../pages/Compare/Compare.jsx';
import { seedProducts, seedSlides } from '../constants/seedData.js';
import { LS } from '../constants/storage.js';
import { readStorage, writeStorage } from '../utils/localStorage.js';
import { api } from '../services/api.js';

const parseRoute = () => {
  const rawHash = location.hash.replace('#', '') || 'home';
  const [pageName, queryString = ''] = rawHash.split('?');
  const params = new URLSearchParams(queryString);
  return { page: pageName || 'home', params };
};

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [products, setProducts] = useState([]);
  const [slides, setSlides] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [user, setUser] = useState(() => {
    const savedUser = readStorage(LS.user, null);
    return savedUser?.id ? savedUser : null;
  });
  const [cart, setCart] = useState(readStorage(LS.cart, []));
  const [compareIds, setCompareIds] = useState(readStorage(LS.compare, []));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dbProducts, dbSlides, dbReviews] = await Promise.all([
          api.getProducts(),
          api.getSlides(),
          api.getReviews()
        ]);
        setProducts(dbProducts);
        setSlides(dbSlides);
        setReviews(dbReviews);
      } catch (error) {
        console.error('Не удалось получить данные из базы SQLite:', error);
        setProducts(seedProducts);
        setSlides(seedSlides);
        setReviews([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => writeStorage(LS.user, user), [user]);
  useEffect(() => writeStorage(LS.cart, cart), [cart]);
  useEffect(() => writeStorage(LS.compare, compareIds), [compareIds]);

  useEffect(() => {
    const handleHashChange = () => setRoute(parseRoute());
    addEventListener('hashchange', handleHashChange);
    return () => removeEventListener('hashchange', handleHashChange);
  }, []);

  const nav = (pageName, options = {}) => {
    const params = new URLSearchParams();
    if (options.category && options.category !== 'Все') params.set('category', options.category);
    if (options.discount) params.set('discount', '1');
    if (options.id) params.set('id', String(options.id));
    const query = params.toString();
    location.hash = `${pageName}${query ? `?${query}` : ''}`;
  };

  const addToCart = product => {
    setCart(items => [...items, product]);
  };

  const openProduct = id => {
    const targetUrl = `${location.origin}${location.pathname}#product?id=${id}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const toggleCompare = product => {
    setCompareIds(items => {
      const productId = Number(product.id);
      if (items.includes(productId)) return items.filter(id => id !== productId);
      const next = [productId, ...items];
      return next.slice(0, 4);
    });
  };

  const removeFromCompare = id => {
    setCompareIds(items => items.filter(item => Number(item) !== Number(id)));
  };

  const loginUser = async credentials => {
    const savedUser = await api.loginUser(credentials);
    setUser(savedUser);
  };

  const registerUser = async formUser => {
    return api.registerUser(formUser);
  };

  const addReview = async review => {
    const savedReview = await api.addReview(review);
    setReviews(items => [savedReview, ...items]);
  };

  const addProduct = async product => {
    const savedProduct = await api.addProduct(product);
    setProducts(items => [savedProduct, ...items]);
  };

  const deleteProduct = async id => {
    await api.deleteProduct(id);
    setProducts(items => items.filter(product => product.id !== id));
    setCart(items => items.filter(product => product.id !== id));
    setCompareIds(items => items.filter(productId => Number(productId) !== Number(id)));
  };

  const addSlide = async slide => {
    const savedSlide = await api.addSlide(slide);
    setSlides(items => [savedSlide, ...items]);
  };

  const deleteSlide = async id => {
    await api.deleteSlide(id);
    setSlides(items => items.filter(slide => slide.id !== id));
  };

  const createOrder = async order => {
    const savedOrder = await api.createOrder({ ...order, userId: user?.id || null });
    setCart([]);
    if (savedOrder?.user) setUser(savedOrder.user);
    return savedOrder;
  };

  const comparedProducts = useMemo(
    () => compareIds.map(id => products.find(product => Number(product.id) === Number(id))).filter(Boolean),
    [compareIds, products]
  );

  if (isLoading) return <div className="loading">Загрузка данных из базы...</div>;

  const { page, params } = route;
  const selectedCategory = params.get('category') || 'Все';
  const showDiscounts = params.get('discount') === '1';
  const selectedProductId = Number(params.get('id'));
  const selectedProduct = products.find(product => Number(product.id) === selectedProductId);

  return (
    <>
      <Header nav={nav} cart={cart} user={user} setUser={setUser} compareCount={compareIds.length} />
      <main>
        {page === 'home' && <Home slides={slides} products={products} onAdd={addToCart} nav={nav} onOpenProduct={openProduct} onToggleCompare={toggleCompare} compareIds={compareIds} />}
        {page === 'catalog' && <Catalog products={products} onAdd={addToCart} initialCategory={selectedCategory} initialDiscount={showDiscounts} onOpenProduct={openProduct} onToggleCompare={toggleCompare} compareIds={compareIds} />}
        {page === 'product' && <ProductDetails product={selectedProduct} onAdd={addToCart} onToggleCompare={toggleCompare} isCompared={compareIds.includes(selectedProductId)} nav={nav} />}
        {page === 'compare' && <Compare products={comparedProducts} onRemove={removeFromCompare} onAdd={addToCart} nav={nav} />}
        {page === 'cart' && <Cart cart={cart} setCart={setCart} onCreateOrder={createOrder} user={user} />}
        {page === 'login' && <Login user={user} onLogin={loginUser} onRegister={registerUser} nav={nav} />}
        {page === 'reviews' && <Reviews reviews={reviews} onAddReview={addReview} user={user} />}
        {page === 'admin' && <Admin products={products} onAddProduct={addProduct} onDeleteProduct={deleteProduct} slides={slides} onAddSlide={addSlide} onDeleteSlide={deleteSlide} />}
      </main>
      <Footer />
    </>
  );
}

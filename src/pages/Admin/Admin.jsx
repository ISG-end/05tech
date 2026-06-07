import { Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

const baseCategories = ['Телефоны', 'Ноутбуки', 'Бытовая техника', 'ТВ', 'Гейминг', 'Планшеты', 'Аксессуары'];

const targetLabel = target => {
  if (target === 'discount' || target === '__discounts') return 'Скидки';
  if (!target || target === 'all') return 'Все товары';
  return target;
};

export default function Admin({ products, onAddProduct, onDeleteProduct, slides, onAddSlide, onDeleteSlide }) {
  const [isAdmin, setIsAdmin] = useState(sessionStorage.admin === '1');
  const [error, setError] = useState('');
  const categories = useMemo(() => [...new Set([...baseCategories, ...products.map(product => product.cat)])], [products]);

  const loginAdmin = event => {
    event.preventDefault();
    if (event.target.pass.value === 'admin05') {
      sessionStorage.admin = '1';
      setIsAdmin(true);
    } else {
      alert('Пароль неверный');
    }
  };

  const addProduct = async event => {
    event.preventDefault();
    const form = event.target;
    setError('');
    try {
      await onAddProduct({
        title: form.title.value,
        cat: form.cat.value,
        brand: form.brand.value,
        price: Number(form.price.value),
        old: Number(form.old.value),
        branch: 'Онлайн',
        img: form.img.value,
        stock: Number(form.stock.value),
        rating: 5,
        desc: form.desc.value,
        specs: form.specs.value
      });
      form.reset();
    } catch (err) {
      setError('Не удалось сохранить товар в базе данных');
    }
  };

  const addSlide = async event => {
    event.preventDefault();
    const form = event.target;
    setError('');
    try {
      await onAddSlide({
        title: form.title.value,
        text: form.text.value,
        button: form.button.value,
        target: form.target.value,
        img: form.img.value
      });
      form.reset();
    } catch (err) {
      setError('Не удалось сохранить слайд в базе данных');
    }
  };

  const deleteProduct = async id => {
    if (confirm('Удалить этот товар?')) await onDeleteProduct(id);
  };

  const deleteSlide = async slide => {
    if (confirm('Удалить этот слайд?')) await onDeleteSlide(slide.id);
  };

  if (!isAdmin) {
    return (
      <form className="auth" onSubmit={loginAdmin}>
        <h1>Админ-панель</h1>
        <input name="pass" type="password" placeholder="Пароль: admin05" />
        <button>Войти</button>
      </form>
    );
  }

  return (
    <>
      <h1>Админ-панель</h1>
      {error && <div className="ok danger-note">{error}</div>}
      <div className="admin">
        <form onSubmit={addProduct}>
          <h2><Plus /> Товар</h2>
          <input name="title" required placeholder="Название" />
          <input name="cat" required placeholder="Категория" list="categories" />
          <datalist id="categories">
            {categories.map(category => <option key={category}>{category}</option>)}
          </datalist>
          <input name="brand" required placeholder="Бренд" />
          <input name="price" required min="1" type="number" placeholder="Цена" />
          <input name="old" min="0" type="number" placeholder="Старая цена" />
          <input name="stock" min="0" type="number" placeholder="Остаток" />
          <input name="img" required type="url" placeholder="URL фотографии" />
          <textarea name="desc" required minLength="8" placeholder="Описание" />
          <textarea name="specs" required minLength="8" placeholder={'Характеристики, каждая с новой строки. Например:\nЭкран: 6.1 дюйма OLED\nПамять: 128 ГБ\nАккумулятор: до 20 часов видео'} />
          <button>Добавить товар</button>
        </form>

        <form onSubmit={addSlide}>
          <h2><Plus /> Слайд</h2>
          <input name="title" required placeholder="Заголовок" />
          <input name="text" required placeholder="Текст" />
          <input name="button" placeholder="Текст кнопки" />
          <select name="target" defaultValue="all">
            <option value="all">Открывать весь каталог</option>
            <option value="discount">Открывать товары со скидкой</option>
            {categories.map(category => <option key={category} value={category}>Открывать категорию: {category}</option>)}
          </select>
          <input name="img" required type="url" placeholder="URL фотографии" />
          <button>Добавить слайд</button>
        </form>
      </div>

      <section className="admin-lists">
        <div>
          <h2>Товары в каталоге</h2>
          {products.map(product => (
            <article className="admin-item" key={product.id}>
              <img src={product.img} alt={product.title} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = `https://tse1.mm.bing.net/th?q=${encodeURIComponent(product.title + ' product photo')}&w=900&h=700&c=7&rs=1&p=0&o=5&pid=1.7`; }} />
              <div>
                <b>{product.title}</b>
                <small>{product.cat} • {product.price.toLocaleString()} ₽</small>
                <small>{product.specs ? 'Характеристики заполнены' : 'Характеристики не заполнены'}</small>
              </div>
              <button className="danger" onClick={() => deleteProduct(product.id)}><Trash2 /> Удалить</button>
            </article>
          ))}
        </div>

        <div>
          <h2>Слайды</h2>
          {slides.map(slide => (
            <article className="admin-item" key={slide.id || slide.title}>
              <img src={slide.img} alt={slide.title} />
              <div>
                <b>{slide.title}</b>
                <small>{slide.text}</small>
                <small>Кнопка: {targetLabel(slide.target)}</small>
              </div>
              <button className="danger" onClick={() => deleteSlide(slide)}><Trash2 /> Удалить</button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

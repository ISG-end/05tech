import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

const resolveSlideTarget = slide => {
  const target = (slide?.target || '').trim();
  const buttonText = `${slide?.button || ''} ${slide?.title || ''}`.toLowerCase();

  if (target === 'discount' || target === '__discounts' || buttonText.includes('скид')) return { discount: true };
  if (target && target !== 'all') return { category: target };
  if (buttonText.includes('бытов')) return { category: 'Бытовая техника' };
  if (buttonText.includes('гейм')) return { category: 'Гейминг' };
  return {};
};

export default function HeroSlider({ slides, nav }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const count = slides.length || 1;
  const slide = slides[activeSlide] || slides[0];

  const goToSlide = index => setActiveSlide((index + count) % count);

  useEffect(() => {
    if (!slides.length) return undefined;
    const timer = setInterval(() => goToSlide(activeSlide + 1), 3600);
    return () => clearInterval(timer);
  }, [activeSlide, slides.length]);

  if (!slide) return null;

  return (
    <section className="hero-wrap">
      <div
        className="hero slider"
        style={{ backgroundImage: `linear-gradient(90deg,#070a11 0%,#070a11e8 34%,#070a1165 70%,#070a1110),url(${slide.img})` }}
      >
        <button className="slider-arrow slider-prev" aria-label="Предыдущий слайд" onClick={() => goToSlide(activeSlide - 1)}>
          <ChevronLeft />
        </button>

        <div className="hero-content" key={slide.id || slide.title}>
          <span className="hero-badge">🔥 Выгодное предложение</span>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <button className="hero-cta" onClick={() => nav('catalog', resolveSlideTarget(slide))}>{slide.button || 'Перейти в каталог'}</button>
        </div>

        <button className="slider-arrow slider-next" aria-label="Следующий слайд" onClick={() => goToSlide(activeSlide + 1)}>
          <ChevronRight />
        </button>

        <div className="slider-dots">
          {slides.map((item, index) => (
            <button
              key={item.id || item.title}
              className={index === activeSlide ? 'active' : ''}
              aria-label={`Слайд ${index + 1}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

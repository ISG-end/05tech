export default function Reviews({ reviews, onAddReview, user }) {
  const addReview = async event => {
    event.preventDefault();
    const form = event.target;

    await onAddReview({
      name: user?.name || form.name.value,
      text: form.text.value,
      stars: Number(form.stars.value)
    });

    form.reset();
  };

  const average =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1)
      : 0;

  return (
    <>
      <h1>Отзывы покупателей</h1>
      <p><b>Рейтинг магазина:</b> {average} / 5 ({reviews.length} отзывов)</p>

      <form className="review" onSubmit={addReview}>
        {!user && <input name="name" required placeholder="Ваше имя" />}

        <select name="stars">
          <option value="5">★★★★★</option>
          <option value="4">★★★★☆</option>
          <option value="3">★★★☆☆</option>
          <option value="2">★★☆☆☆</option>
          <option value="1">★☆☆☆☆</option>
        </select>

        <textarea name="text" required minLength="5" placeholder="Напишите отзыв" />
        <button type="submit">Добавить отзыв</button>
      </form>

      <div className="reviews">
        {reviews.map((review, index) => (
          <div key={review.id || index}>
            <b>{review.name}</b>
            <span>{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</span>
            <p>{review.text}</p>
            <small>{review.date}</small>
          </div>
        ))}
      </div>
    </>
  );
}

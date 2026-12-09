'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import Link from 'next/link';

export default function Home() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [filter, setFilter] = useState('Все');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Гирлянда
    const g = document.querySelector('.garland');
    if (g) {
      const cols = ['#f0c75e', '#e25555', '#7fc98a', '#f0c75e', '#e25555', '#7fc98a'];
      for (let i = 0; i < 22; i++) {
        const b = document.createElement('div');
        b.className = 'bulb';
        b.style.left = (i * 4.6 + 1) + '%';
        b.style.background = cols[i % cols.length];
        b.style.animationDelay = (i * 0.18) + 's';
        g.appendChild(b);
      }
    }
    // Снежинки
    const s = document.getElementById('snow');
    if (s) {
      const n = Math.min(45, Math.floor(window.innerWidth / 30));
      for (let i = 0; i < n; i++) {
        const f = document.createElement('i');
        f.textContent = '❄';
        f.style.left = Math.random() * 100 + '%';
        f.style.fontSize = (8 + Math.random() * 14) + 'px';
        f.style.opacity = String(.35 + Math.random() * .55);
        f.style.animationDuration = (6 + Math.random() * 9) + 's';
        f.style.animationDelay = (-Math.random() * 15) + 's';
        s.appendChild(f);
      }
    }

    // Загружаем рецепты из базы
    const fetchRecipes = async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setRecipes(data);
      }
      setLoading(false);
    };
    fetchRecipes();
  }, []);

  const filteredRecipes = filter === 'Все' 
    ? recipes 
    : recipes.filter(r => r.category === filter);

  return (
    <>
      <div className="snow" id="snow"></div>

      <header>
        <div className="logo">❄ Книжка рецептов Глеба <span className="flakes">❄ ❄</span></div>
        <nav>
          <a href="#recipes">Рецепты</a>
          <a href="#week">Рецепт недели</a>
          <a href="#about">Обо мне</a>
          <a href="#contacts">Контакты</a>
        </nav>
      </header>
      <div className="garland"><div className="wire"></div></div>

      <section className="hero" style={{ paddingTop: 70 }}>
        <div className="hero-text">
          <div className="hello">С наступающим!</div>
          <h1>Привет! Я Глеб — <span className="hl">здесь моя личная книжка рецептов</span>, открытая для всех</h1>
          <p>Я готовлю домашнюю и ресторанную выпечку. Собрал свою коллекцию рецептов, готовил их не один раз — вы не представляете, насколько они вкусные.</p>
          <div className="btns">
            <a href="#recipes" className="btn btn-red">❄ Смотреть рецепты</a>
            <a href="#about" className="btn btn-ghost">Обо мне</a>
          </div>
        </div>
        <div className="hero-art">
          <div className="xmas-card">
            <div className="big">🎄</div>
            <div className="steam">☕ ~</div>
            <p>Сегодня пахнет корицей и мандаринами</p>
            <div className="lights">✦ ✦ ✦</div>
          </div>
        </div>
      </section>

      <div className="stats">
        <div className="stat"><b>{recipes.length > 0 ? recipes.length : '30+'}</b><span>рецептов в коллекции</span></div>
        <div className="stat"><b>100%</b><span>проверено мной и знакомыми</span></div>
        <div className="stat"><b>0</b><span>рекламы и подписок</span></div>
        <div className="stat"><b>∞</b><span>желания делиться вкусным</span></div>
      </div>

      <section id="recipes">
        <div className="sec-title"><div className="orn">❄ ✦ ❄</div><h2>Каталог рецептов</h2></div>
        <p className="sec-sub">Заходи, читай, пробуй приготовить!</p>
        
        <div className="filters">
          <span className={`chip ${filter === 'Все' ? 'active' : ''}`} onClick={() => setFilter('Все')}>Все</span>
          <span className={`chip xmas ${filter === 'Новогоднее' ? 'active' : ''}`} onClick={() => setFilter('Новогоднее')}>❄ Новогоднее</span>
          <span className={`chip ${filter === 'Завтраки' ? 'active' : ''}`} onClick={() => setFilter('Завтраки')}>Завтраки</span>
          <span className={`chip ${filter === 'Выпечка' ? 'active' : ''}`} onClick={() => setFilter('Выпечка')}>Выпечка</span>
          <span className={`chip ${filter === 'Супы' ? 'active' : ''}`} onClick={() => setFilter('Супы')}>Супы</span>
          <span className={`chip ${filter === 'Десерты' ? 'active' : ''}`} onClick={() => setFilter('Десерты')}>Десерты</span>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center' }}>Загрузка рецептов...</p>
        ) : filteredRecipes.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)' }}>В этой категории пока нет рецептов.</p>
        ) : (
          <div className="grid">
            {filteredRecipes.map((recipe) => (
              <Link href={`/recipe/${recipe.id}`} key={recipe.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card">
                  <div className="ph" style={{ background: '#f7e6d0', backgroundImage: recipe.image_url ? `url(${recipe.image_url})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                    {!recipe.image_url && <span>🍪</span>}
                    <span className="badge">{recipe.category}</span>
                  </div>
                  <div className="body">
                    <h3>{recipe.title}</h3>
                    <p>{recipe.description}</p>
                    <div className="meta">
                      <span>{recipe.category}</span>
                      <span>◯ {recipe.cooking_time}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section id="week" style={{ background: '#fdf3e3' }}>
        <div className="sec-title"><div className="orn">✦ ✦ ✦</div><h2>Рецепт недели</h2></div>
        <p className="sec-sub">медовик по-новогоднему — с корицей и апельсиновой цедрой</p>
        <div className="week">
          <div className="week-left">
            <span className="tag">❄ НОВОГОДНЕЕ</span>
            <h3>Медовик по-новогоднему</h3>
            <p>«Готовил этот торт на каждый Новый год — гости просят рецепт каждый раз».</p>
          </div>
          <div className="week-right">
            <h4>Ингредиенты</h4>
            <ul>
              <li>Мёд — 3 ст. л.</li>
              <li>Сахар — 150 г</li>
              <li>Яйца — 2 шт.</li>
              <li>Мука — 450 г</li>
              <li>Сметана 20% — 600 г</li>
              <li>Корица и апельсиновая цедра — по 1 ч. л.</li>
            </ul>
            <h4>Как готовить</h4>
            <ul className="steps">
              <li>Растопить мёд с сахаром на водяной бане, добавить соду.</li>
              <li>Вмешать яйца и муку, замесить мягкое тесто.</li>
              <li>Раскатать 8 тонких коржей, выпекать по 4–5 минут.</li>
              <li>Взбить сметану с сахаром и корицей.</li>
              <li>Собрать торт, промазывая коржи кремом, дать пропитаться ночь.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="about" className="about">
        <div className="about-wrap">
          <div className="about-ava">
            <div className="ava-circle">🍰</div>
            <span>Глеб — автор всех рецептов</span>
          </div>
          <div className="about-text">
            <h2>Обо мне</h2>
            <p>Меня зовут Глеб, готовлю по этим рецептам не один раз. Все эти рецепты были проверены множество раз моими знакомыми и мной — буду публиковать только то, что реально всем понравилось и точно стоит попробовать!</p>
            <p>Данный сайт я буду использовать как свою книжку с рецептами, которая будет доступна для всех. Заходи, читай, пробуй приготовить!</p>
            <p className="sign">— Глеб</p>
          </div>
        </div>
      </section>

      <footer id="contacts">
        <h3>С наступающим!</h3>
        <p>Заходи, читай, пробуй приготовить!</p>
        <a className="tg" href="https://t.me/Benickin">✉ Telegram: @Benickin</a>
        <div className="copy">© 2026 Книжка рецептов Глеба ❄ Все рецепты проверены лично</div>
      </footer>
    </>
  );
}
'use client';

export const dynamic = 'force-dynamic';
import { useEffect, useState, Suspense, use } from 'react';
import { supabase } from '../../../utils/supabase';
import Link from 'next/link';

// 1. Компонент, который принимает id как обычный пропс и делает запрос
function RecipeContent({ id }: { id: string }) {
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecipe = async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (!error && data) {
        setRecipe(data);
      }
      setLoading(false);
    };
    fetchRecipe();
  }, [id]);

  if (loading) return <p style={{textAlign: 'center', marginTop: '50px'}}>Загрузка...</p>;
  if (!recipe) return <p style={{textAlign: 'center', marginTop: '50px'}}>Рецепт не найден. <Link href="/" style={{color: 'red'}}>На главную</Link></p>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px', background: '#fdf6ec', minHeight: '100vh' }}>
      <Link href="/" style={{ color: '#a83232', textDecoration: 'none', display: 'inline-block', marginBottom: '20px' }}>← Назад ко всем рецептам</Link>
      <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        {recipe.image_url && (
          <img src={recipe.image_url} alt={recipe.title} style={{ width: '100%', height: '400px', objectFit: 'cover' }} />
        )}
        <div style={{ padding: '40px' }}>
          <span style={{ background: '#a83232', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {recipe.category}
          </span>
          <h1 style={{ fontSize: '2.5em', color: '#2f5d3a', margin: '20px 0 10px' }}>{recipe.title}</h1>
          <p style={{ color: '#8a7563', fontSize: '1.2em', fontStyle: 'italic', marginBottom: '20px' }}>{recipe.description}</p>
          <div style={{ display: 'flex', gap: '20px', borderTop: '1px dashed #e8d9c3', borderBottom: '1px dashed #e8d9c3', padding: '15px 0', marginBottom: '30px', color: '#a83232', fontWeight: 'bold' }}>
            <span>⏱ Время: {recipe.cooking_time}</span>
          </div>
          <h2 style={{ fontSize: '1.5em', color: '#2f5d3a', marginBottom: '15px' }}>Ингредиенты</h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: '30px' }}>
            {recipe.ingredients?.map((ing: string, i: number) => (
              <li key={i} style={{ padding: '8px 0 8px 25px', position: 'relative', borderBottom: '1px solid #f0e2cf' }}>
                <span style={{ position: 'absolute', left: 0, color: '#d4a017' }}>✦</span> {ing}
              </li>
            ))}
          </ul>
          <h2 style={{ fontSize: '1.5em', color: '#2f5d3a', marginBottom: '15px' }}>Как готовить</h2>
          <ol style={{ padding: 0, listStyle: 'none' }}>
            {recipe.steps?.map((step: string, i: number) => (
              <li key={i} style={{ display: 'flex', gap: '15px', marginBottom: '20px', alignItems: 'flex-start' }}>
                <span style={{ background: '#2f5d3a', color: 'white', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 'bold' }}>
                  {i + 1}
                </span>
                <p style={{ margin: 0, paddingTop: '5px', fontSize: '1.1em', lineHeight: '1.5' }}>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

// 2. Компонент страницы: принимает params из Next.js 16, разворачивает через use() и оборачивает в Suspense
function PageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); // Официально рекомендуемый способ для Next.js 16

  return (
    <Suspense fallback={<p style={{textAlign: 'center', marginTop: '50px'}}>Загрузка рецепта...</p>}>
      <RecipeContent id={id} />
    </Suspense>
  );
}

export default function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  return <PageContent params={params} />;
}
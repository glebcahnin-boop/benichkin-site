'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [recipes, setRecipes] = useState<any[]>([]);
  const router = useRouter();

  // Данные формы
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [steps, setSteps] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  // Для редактирования
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        fetchRecipes();
      }
    };
    checkUser();
  }, [router]);

  const fetchRecipes = async () => {
    const { data } = await supabase.from('recipes').select('*').order('created_at', { ascending: false });
    if (data) setRecipes(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      let imageUrl = '';
      
      // Загружаем картинку, если выбрана
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('recipes').upload(fileName, imageFile);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('recipes').getPublicUrl(fileName);
        imageUrl = publicUrl;
      }

      const recipeData = {
        title,
        description,
        category,
        cooking_time: cookingTime,
        ingredients: ingredients.split('\n').filter(i => i.trim() !== ''),
        steps: steps.split('\n').filter(s => s.trim() !== ''),
        ...(imageUrl && { image_url: imageUrl }), // Обновляем картинку только если загрузили новую
      };

      if (editingId) {
        // РЕДАКТИРОВАНИЕ
        const { error } = await supabase.from('recipes').update(recipeData).eq('id', editingId);
        if (error) throw error;
        setMessage('Рецепт обновлен!');
      } else {
        // ДОБАВЛЕНИЕ
        const { error } = await supabase.from('recipes').insert([recipeData]);
        if (error) throw error;
        setMessage('Рецепт успешно добавлен!');
      }

      // Очищаем форму и обновляем список
      clearForm();
      fetchRecipes();
      
    } catch (error: any) {
      setMessage('Ошибка: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setTitle(''); setDescription(''); setCategory(''); setCookingTime('');
    setIngredients(''); setSteps(''); setImageFile(null); setEditingId(null);
  };

  const handleEdit = (recipe: any) => {
    setTitle(recipe.title);
    setDescription(recipe.description || '');
    setCategory(recipe.category || '');
    setCookingTime(recipe.cooking_time || '');
    setIngredients(recipe.ingredients?.join('\n') || '');
    setSteps(recipe.steps?.join('\n') || '');
    setEditingId(recipe.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот рецепт?')) return;
    const { error } = await supabase.from('recipes').delete().eq('id', id);
    if (!error) fetchRecipes();
  };

  if (!user) return <p style={{textAlign: 'center', marginTop: '50px'}}>Загрузка...</p>;

  return (
    <div style={{ padding: '40px', background: '#fdf6ec', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#2f5d3a' }}>Админ-панель</h1>
        <div>
          <Link href="/" style={{ marginRight: '20px', color: '#a83232' }}>На главную</Link>
          <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} style={{ padding: '8px 16px', background: '#a83232', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Выйти
          </button>
        </div>
      </div>
      
      <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', maxWidth: '800px', margin: '0 auto', marginBottom: '40px' }}>
        <h2 style={{ marginBottom: '20px', color: '#a83232' }}>{editingId ? 'Редактировать рецепт' : 'Добавить новый рецепт'}</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="text" placeholder="Название рецепта" value={title} onChange={e => setTitle(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
          <textarea placeholder="Краткое описание" value={description} onChange={e => setDescription(e.target.value)} rows={2} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
          
          <div style={{ display: 'flex', gap: '15px' }}>
            <input type="text" placeholder="Категория (например: Десерты)" value={category} onChange={e => setCategory(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Время (например: 2 часа)" value={cookingTime} onChange={e => setCookingTime(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
          </div>

          <textarea placeholder="Ингредиенты (каждый с новой строки)" value={ingredients} onChange={e => setIngredients(e.target.value)} rows={4} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
          <textarea placeholder="Как готовить (каждый шаг с новой строки)" value={steps} onChange={e => setSteps(e.target.value)} rows={4} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#555' }}>Картинка рецепта {editingId && '(оставьте пустым, чтобы не менять)'}:</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)} />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: '12px', background: '#2f5d3a', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Сохранение...' : editingId ? 'Сохранить изменения' : 'Добавить рецепт'}
            </button>
            {editingId && (
              <button type="button" onClick={clearForm} style={{ padding: '12px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' }}>
                Отмена
              </button>
            )}
          </div>
          {message && <p style={{ color: message.includes('Ошибка') ? 'red' : 'green', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}
        </form>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '20px', color: '#2f5d3a' }}>Список всех рецептов</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {recipes.map(recipe => (
            <div key={recipe.id} style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              {recipe.image_url && <img src={recipe.image_url} alt={recipe.title} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />}
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#333' }}>{recipe.title}</h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#888' }}>{recipe.category} • {recipe.cooking_time}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleEdit(recipe)} style={{ padding: '8px 15px', background: '#f0c75e', color: '#4a2c00', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Изменить</button>
                <button onClick={() => handleDelete(recipe.id)} style={{ padding: '8px 15px', background: '#a83232', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
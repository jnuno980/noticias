'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Noticia = {
  id: string;
  titulo: string;
  resumo: string | null;
  categoria: string | null;
  created_at: string | null;
};

export default function AdminPage() {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    resumo: '',
    categoria: '',
  });

  useEffect(() => {
    carregarNoticias();
  }, []);

  async function carregarNoticias() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('noticias')
        .select('id, titulo, resumo, categoria, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNoticias(data || []);
    } catch (error) {
      console.error('Erro ao carregar notícias:', error);
      alert('Erro ao carregar notícias');
    } finally {
      setLoading(false);
    }
  }

  async function criarNoticia() {
    try {
      const { error } = await supabase.from('noticias').insert([
        {
          titulo: formData.titulo,
          resumo: formData.resumo || null,
          categoria: formData.categoria || null,
        },
      ]);

      if (error) throw error;
      alert('Notícia criada com sucesso!');
      setFormData({ titulo: '', resumo: '', categoria: '' });
      carregarNoticias();
    } catch (error: any) {
      console.error('Erro ao criar notícia:', error);
      alert('Erro ao criar notícia: ' + error.message);
    }
  }

  async function atualizarNoticia(id: string) {
    try {
      const { error } = await supabase
        .from('noticias')
        .update({
          titulo: formData.titulo,
          resumo: formData.resumo || null,
          categoria: formData.categoria || null,
        })
        .eq('id', id);

      if (error) throw error;
      alert('Notícia atualizada com sucesso!');
      setEditingId(null);
      setFormData({ titulo: '', resumo: '', categoria: '' });
      carregarNoticias();
    } catch (error: any) {
      console.error('Erro ao atualizar notícia:', error);
      alert('Erro ao atualizar notícia: ' + error.message);
    }
  }

  async function apagarNoticia(id: string) {
    if (!confirm('Tem certeza que deseja apagar esta notícia?')) return;

    try {
      const { error } = await supabase.from('noticias').delete().eq('id', id);

      if (error) throw error;
      alert('Notícia apagada com sucesso!');
      carregarNoticias();
    } catch (error: any) {
      console.error('Erro ao apagar notícia:', error);
      alert('Erro ao apagar notícia: ' + error.message);
    }
  }

  function iniciarEdicao(noticia: Noticia) {
    setEditingId(noticia.id);
    setFormData({
      titulo: noticia.titulo,
      resumo: noticia.resumo || '',
      categoria: noticia.categoria || '',
    });
  }

  function cancelarEdicao() {
    setEditingId(null);
    setFormData({ titulo: '', resumo: '', categoria: '' });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      atualizarNoticia(editingId);
    } else {
      criarNoticia();
    }
  }

  return (
    <main style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <header style={{ marginBottom: '30px' }}>
        <h1>Painel Administrativo</h1>
        <p>Gestão de Notícias</p>
      </header>

      <section style={{ marginBottom: '40px' }}>
        <h2>{editingId ? 'Editar Notícia' : 'Criar Nova Notícia'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="text"
            placeholder="Título"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            required
            style={{ padding: '10px', fontSize: '16px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          <textarea
            placeholder="Resumo"
            value={formData.resumo}
            onChange={(e) => setFormData({ ...formData, resumo: e.target.value })}
            rows={3}
            style={{ padding: '10px', fontSize: '16px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          <input
            type="text"
            placeholder="Categoria"
            value={formData.categoria}
            onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
            style={{ padding: '10px', fontSize: '16px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                backgroundColor: '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              {editingId ? 'Atualizar' : 'Criar'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelarEdicao}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#666',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '16px',
                }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2>Lista de Notícias ({noticias.length})</h2>
        {loading ? (
          <p>A carregar...</p>
        ) : noticias.length === 0 ? (
          <p>Nenhuma notícia encontrada.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {noticias.map((noticia) => (
              <li
                key={noticia.id}
                style={{
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '12px',
                }}
              >
                <h3 style={{ margin: '0 0 8px' }}>{noticia.titulo}</h3>
                {noticia.resumo && <p style={{ margin: '0 0 8px', color: '#666' }}>{noticia.resumo}</p>}
                <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '12px' }}>
                  {noticia.categoria && <span>Categoria: {noticia.categoria} | </span>}
                  {noticia.created_at && (
                    <span>Criada em: {new Date(noticia.created_at).toLocaleString('pt-PT')}</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => iniciarEdicao(noticia)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#0070f3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => apagarNoticia(noticia.id)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Apagar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

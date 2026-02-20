import { supabase } from '@/lib/supabaseClient';

type Noticia = {
  id: string;
  titulo: string;
  resumo: string | null;
  categoria: string | null;
  created_at: string | null;
};

async function buscarNoticias(): Promise<Noticia[]> {
  const { data, error } = await supabase
    // AJUSTE AQUI: substitua 'noticias' pelo nome real da sua tabela
    // e os campos 'titulo', 'resumo', 'categoria', 'created_at'
    .from('noticias')
    .select('id, titulo, resumo, categoria, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Erro ao carregar notícias', error);
    return [];
  }

  return (data as Noticia[]) ?? [];
}

export default async function HomePage() {
  const noticias = await buscarNoticias();

  return (
    <main className="page">
      <header className="header">
        <h1>Plataforma de Notícias</h1>
        <p>Consulta de notícias organizadas por categorias (Supabase)</p>
      </header>

      <section className="content">
        {noticias.length === 0 ? (
          <p className="empty">Ainda não há notícias publicadas.</p>
        ) : (
          <ul className="lista">
            {noticias.map((n) => (
              <li key={n.id} className="card">
                <h2>{n.titulo}</h2>
                <div className="meta">
                  {n.created_at && (
                    <span>
                      {new Date(n.created_at).toLocaleString('pt-PT')}
                    </span>
                  )}
                  {n.categoria && (
                    <span className="categoria">{n.categoria}</span>
                  )}
                </div>
                {n.resumo && <p>{n.resumo}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}


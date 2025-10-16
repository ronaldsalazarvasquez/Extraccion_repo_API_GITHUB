import React, { useState, useCallback, useMemo } from 'react';
import axios from 'axios';
import { ContributionHeatmap } from './ContributionHeatmap';
import { ProjectTimeline } from './ProjectTimeline';
import './App.css';

export interface CommitData {
  sha: string;
  date: string;
  message: string;
  author: string;
}

const GITHUB_TOKEN = process.env.REACT_APP_GITHUB_TOKEN;

function App() {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [repoDetails, setRepoDetails] = useState<any>(null);
  const [allCommits, setAllCommits] = useState<CommitData[]>([]); // Almacena TODOS los commits
  const [contributorsCount, setContributorsCount] = useState(0);

  // --- NUEVOS ESTADOS PARA LA LÍNEA DE TIEMPO ---
  const [currentPage, setCurrentPage] = useState(1);
  const [commitsPerPage] = useState(10); // Puedes ajustar este número
  const [filterAuthor, setFilterAuthor] = useState('');
  const [filterKeyword, setFilterKeyword] = useState('');

  const fetchRepoData = useCallback(async () => {
    if (!repoUrl) return;

    setLoading(true);
    setError(null);
    setRepoDetails(null);
    setAllCommits([]);
    setCurrentPage(1); // Resetear página al cargar nuevo repo
    setFilterAuthor('');
    setFilterKeyword('');

    try {
      if (!GITHUB_TOKEN) {
        throw new Error("GITHUB_TOKEN no está definido. Asegúrate de que el archivo .env es correcto.");
      }

      const urlParts = new URL(repoUrl);
      const pathParts = urlParts.pathname.split('/').filter(Boolean);
      if (pathParts.length < 2) throw new Error("URL de repositorio inválida.");

      const owner = pathParts[0];
      const repoName = pathParts[1];

      const [repoDetailsResponse, commitsResponse, contributorsResponse] = await Promise.all([
        axios.get(`https://api.github.com/repos/${owner}/${repoName}`, { headers: { Authorization: `token ${GITHUB_TOKEN}` } }),
        axios.get(`https://api.github.com/repos/${owner}/${repoName}/commits`, { headers: { Authorization: `token ${GITHUB_TOKEN}` } }),
        axios.get(`https://api.github.com/repos/${owner}/${repoName}/contributors`, { headers: { Authorization: `token ${GITHUB_TOKEN}` } }),
      ]);
      
      setRepoDetails(repoDetailsResponse.data);
      setContributorsCount(contributorsResponse.data.length);
      
      const formattedCommits = commitsResponse.data.map((commit: any) => ({
        sha: commit.sha,
        date: commit.commit.author.date,
        message: commit.commit.message,
        author: commit.commit.author.name,
      }));
      setAllCommits(formattedCommits);

    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Ocurrió un error al cargar los datos.");
    } finally {
      setLoading(false);
    }
  }, [repoUrl]);

  // --- LÓGICA DE FILTRADO Y PAGINACIÓN ---
  const filteredCommits = useMemo(() => {
    return allCommits.filter(commit => {
      const authorMatch = filterAuthor
        ? commit.author.toLowerCase().includes(filterAuthor.toLowerCase())
        : true;
      const keywordMatch = filterKeyword
        ? commit.message.toLowerCase().includes(filterKeyword.toLowerCase())
        : true;
      return authorMatch && keywordMatch;
    });
  }, [allCommits, filterAuthor, filterKeyword]);

  const indexOfLastCommit = currentPage * commitsPerPage;
  const indexOfFirstCommit = indexOfLastCommit - commitsPerPage;
  const currentCommits = filteredCommits.slice(indexOfFirstCommit, indexOfLastCommit);

  const totalPages = Math.ceil(filteredCommits.length / commitsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };
  // --- FIN LÓGICA DE FILTRADO Y PAGINACIÓN ---

  // Obtener la lista única de autores para el filtro
  const allAuthors = useMemo(() => {
    const authors = new Set(allCommits.map(commit => commit.author));
    return Array.from(authors).sort();
  }, [allCommits]);


  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Project Evolution Dashboard</h1>
        <div className="input-section">
          <input
            type="text"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="Pega la URL del repositorio de GitHub"
            className="repo-input"
            onKeyDown={(e) => e.key === 'Enter' && fetchRepoData()}
          />
          <button onClick={fetchRepoData} disabled={loading} className="fetch-button">
            {loading ? 'Analizando...' : 'Analizar Proyecto'}
          </button>
        </div>
        {error && <div className="error-message">{error}</div>}
      </header>
      
      {loading && <div className="loading-spinner"></div>}

      {repoDetails && !loading && (
        <main className="dashboard-content">
          {/* --- SECCIÓN 1: PANEL DE RESUMEN --- */}
          <section className="summary-panel">
            <div className="summary-card main-card">
              <h2>{repoDetails.name}</h2>
              <p className="repo-description">{repoDetails.description || "Sin descripción."}</p>
              <div className="repo-author-info">
                <img src={repoDetails.owner.avatar_url} alt="Avatar del autor" />
                <span>{repoDetails.owner.login}</span>
              </div>
            </div>
            <div className="summary-card">
              <h3>Impacto en la Comunidad</h3>
              <div className="metric-grid">
                <div className="metric-item"><span>⭐</span> {repoDetails.stargazers_count.toLocaleString()} <span>Estrellas</span></div>
                <div className="metric-item"><span>🍴</span> {repoDetails.forks_count.toLocaleString()} <span>Forks</span></div>
                <div className="metric-item"><span>👀</span> {repoDetails.subscribers_count.toLocaleString()} <span>Observadores</span></div>
              </div>
            </div>
            <div className="summary-card">
              <h3>Estado de Actividad</h3>
              <div className="metric-grid">
                <div className="metric-item"><span>▶️</span> {allCommits.length.toLocaleString()} <span>Commits Totales</span></div>
                <div className="metric-item"><span>👥</span> {contributorsCount.toLocaleString()} <span>Colaboradores</span></div>
                <div className="metric-item"><span>📅</span> {new Date(repoDetails.pushed_at).toLocaleDateString()} <span>Último Push</span></div>
              </div>
            </div>
          </section>

          {/* --- SECCIÓN 2: DEEP DIVE DE ACTIVIDAD --- */}
          <section className="deep-dive-panel">
            <div className="deep-dive-card">
              <h3>Mapa de Contribuciones (Último Año)</h3>
              <ContributionHeatmap commits={allCommits} />
            </div>
            <div className="deep-dive-card">
              <h3>Línea de Tiempo del Proyecto</h3>
              <div className="timeline-controls">
                <select
                  value={filterAuthor}
                  onChange={(e) => { setFilterAuthor(e.target.value); setCurrentPage(1); }}
                  className="timeline-filter-select"
                >
                  <option value="">Todos los autores</option>
                  {allAuthors.map(author => (
                    <option key={author} value={author}>{author}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Filtrar por palabra clave..."
                  value={filterKeyword}
                  onChange={(e) => { setFilterKeyword(e.target.value); setCurrentPage(1); }}
                  className="timeline-filter-input"
                />
              </div>
              
              <ProjectTimeline commits={currentCommits} />

              {filteredCommits.length > commitsPerPage && (
                <div className="pagination-controls">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-button"
                  >
                    Anterior
                  </button>
                  <span className="pagination-info">Página {currentPage} de {totalPages}</span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="pagination-button"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
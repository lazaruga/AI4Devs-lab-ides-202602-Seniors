import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CandidateForm from './CandidateForm';
import './Dashboard.css';

interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  education: string | null;
  workExperience: string | null;
  cvFilePath: string | null;
  createdAt: string;
}

const API_URL = 'http://localhost:3010/api/candidates';

const Dashboard: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchCandidates = async () => {
    try {
      const { data } = await axios.get<Candidate[]>(API_URL);
      setCandidates(data);
    } catch {
      // Tabla vacía o error de red; no bloqueante
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleSuccess = () => {
    setShowForm(false);
    setSuccessMessage('El candidato ha sido añadido exitosamente al sistema.');
    fetchCandidates();
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const handleCancel = () => setShowForm(false);

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`¿Eliminar a ${name} del sistema? Esta acción no se puede deshacer.`)) return;
    setDeletingId(id);
    try {
      await axios.delete(`${API_URL}/${id}`);
      setCandidates(prev => prev.filter(c => c.id !== id));
      setSuccessMessage(`${name} ha sido eliminado del sistema.`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch {
      alert('No se pudo eliminar el candidato. Inténtelo de nuevo.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <div>
            <h1>LTI — Talent Tracking System</h1>
            <p className="subtitle">Panel del Reclutador</p>
          </div>
          <button
            className="btn-add-candidate"
            onClick={() => setShowForm(true)}
            aria-label="Añadir nuevo candidato"
          >
            <span className="btn-icon">+</span>
            Añadir Candidato
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {successMessage && (
          <div className="alert alert-success" role="alert">
            <span className="alert-icon">✓</span>
            {successMessage}
          </div>
        )}

        <div className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-number">{candidates.length}</span>
            <span className="stat-label">Candidatos registrados</span>
          </div>
        </div>

        <section className="candidates-section">
          <h2>Candidatos</h2>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Cargando candidatos...</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <h3>No hay candidatos aún</h3>
              <p>Comienza añadiendo tu primer candidato al sistema.</p>
              <button className="btn-add-candidate" onClick={() => setShowForm(true)}>
                <span className="btn-icon">+</span>
                Añadir Candidato
              </button>
            </div>
          ) : (
            <div className="candidates-grid">
              {candidates.map(candidate => (
                <div key={candidate.id} className="candidate-card">
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(candidate.id, `${candidate.firstName} ${candidate.lastName}`)}
                    disabled={deletingId === candidate.id}
                    aria-label={`Eliminar a ${candidate.firstName} ${candidate.lastName}`}
                    title="Eliminar candidato"
                  >
                    {deletingId === candidate.id ? '…' : '✕'}
                  </button>
                  <div className="candidate-avatar">
                    {candidate.firstName.charAt(0)}{candidate.lastName.charAt(0)}
                  </div>
                  <div className="candidate-info">
                    <h3>{candidate.firstName} {candidate.lastName}</h3>
                    <p className="candidate-email">
                      <span className="info-icon">✉</span>
                      {candidate.email}
                    </p>
                    {candidate.phone && (
                      <p className="candidate-phone">
                        <span className="info-icon">☏</span>
                        {candidate.phone}
                      </p>
                    )}
                    {candidate.address && (
                      <p className="candidate-address">
                        <span className="info-icon">⌖</span>
                        {candidate.address}
                      </p>
                    )}
                    {candidate.cvFilePath && (
                      <a
                        href={`http://localhost:3010/uploads/${candidate.cvFilePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cv-link"
                      >
                        📄 Ver CV
                      </a>
                    )}
                  </div>
                  <div className="candidate-date">
                    {new Date(candidate.createdAt).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <CandidateForm onSuccess={handleSuccess} onCancel={handleCancel} />
      )}
    </div>
  );
};

export default Dashboard;

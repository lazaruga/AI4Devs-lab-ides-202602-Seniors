import React, { useState } from 'react';
import axios from 'axios';
import './CandidateForm.css';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  cv?: string;
}

interface CandidateFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const API_URL = 'http://localhost:3010/api/candidates';

const CandidateForm: React.FC<CandidateFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    education: '',
    workExperience: '',
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'El nombre es obligatorio.';
    if (!formData.lastName.trim()) newErrors.lastName = 'El apellido es obligatorio.';
    if (!formData.email.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El correo electrónico no tiene un formato válido.';
    }
    if (formData.phone && !/^[+\d\s\-().]{7,20}$/.test(formData.phone)) {
      newErrors.phone = 'El teléfono no tiene un formato válido.';
    }
    if (cvFile) {
      const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
      if (!allowed.includes(cvFile.type)) {
        newErrors.cv = 'Solo se permiten archivos PDF o DOCX.';
      } else if (cvFile.size > 5 * 1024 * 1024) {
        newErrors.cv = 'El archivo no debe superar los 5 MB.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setCvFile(file);
    if (errors.cv) setErrors(prev => ({ ...prev, cv: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setSubmitting(true);

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value) data.append(key, value);
    });
    if (cvFile) data.append('cv', cvFile);

    try {
      await axios.post(API_URL, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess();
    } catch (err: any) {
      if (err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else if (err.response?.data?.errors?.length) {
        setServerError(err.response.data.errors.map((e: any) => e.msg).join(' '));
      } else if (err.request) {
        setServerError('No se pudo conectar con el servidor. Verifique su conexión e inténtelo de nuevo.');
      } else {
        setServerError('Ha ocurrido un error inesperado. Por favor, inténtelo de nuevo.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="candidate-form-overlay">
      <div className="candidate-form-container">
        <div className="candidate-form-header">
          <h2>Añadir Nuevo Candidato</h2>
          <button className="close-btn" onClick={onCancel} aria-label="Cerrar formulario">
            &times;
          </button>
        </div>

        {serverError && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon">⚠</span>
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Nombre <span className="required">*</span></label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange}
                className={errors.firstName ? 'input-error' : ''}
                placeholder="Ej: María"
                autoComplete="given-name"
              />
              {errors.firstName && <span className="error-msg">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Apellido <span className="required">*</span></label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange}
                className={errors.lastName ? 'input-error' : ''}
                placeholder="Ej: García"
                autoComplete="family-name"
              />
              {errors.lastName && <span className="error-msg">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">Correo Electrónico <span className="required">*</span></label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'input-error' : ''}
                placeholder="ejemplo@correo.com"
                autoComplete="email"
              />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="phone">Teléfono</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? 'input-error' : ''}
                placeholder="+34 600 000 000"
                autoComplete="tel"
              />
              {errors.phone && <span className="error-msg">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Dirección</label>
            <input
              id="address"
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              placeholder="Calle, ciudad, país"
              autoComplete="street-address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="education">Educación</label>
            <textarea
              id="education"
              name="education"
              value={formData.education}
              onChange={handleChange}
              rows={3}
              placeholder="Titulación, institución, año de graduación..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="workExperience">Experiencia Laboral</label>
            <textarea
              id="workExperience"
              name="workExperience"
              value={formData.workExperience}
              onChange={handleChange}
              rows={4}
              placeholder="Empresa, cargo, periodo de tiempo, responsabilidades..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="cv">CV (PDF o DOCX, máx. 5 MB)</label>
            <div className={`file-input-wrapper ${errors.cv ? 'input-error' : ''}`}>
              <input
                id="cv"
                name="cv"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
              />
              <span className="file-name">
                {cvFile ? cvFile.name : 'Ningún archivo seleccionado'}
              </span>
            </div>
            {errors.cv && <span className="error-msg">{errors.cv}</span>}
          </div>

          <p className="required-note"><span className="required">*</span> Campos obligatorios</p>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true"></span>
                  Guardando...
                </>
              ) : (
                'Añadir Candidato'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateForm;

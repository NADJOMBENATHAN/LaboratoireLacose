import { useState } from 'react';
import SectionTitle from '../ui/SectionTitle';
import Reveal from '../ui/Reveal';
import FormField from '../ui/FormField';
import { lab } from '../../config/site';
import { sendContactMessage } from '../../services/api';
import { validateContact } from '../../utils/validators';

const initialValues = { name: '', email: '', subject: '', message: '' };

const infos = [
  { icon: 'fa-location-dot', label: 'Adresse', value: lab.address },
  { icon: 'fa-phone', label: 'Telephone', value: lab.phone, href: `tel:${lab.phone.replace(/\s/g, '')}` },
  { icon: 'fa-envelope', label: 'E-mail', value: lab.email, href: `mailto:${lab.email}` },
  lab.websiteUrl ? { icon: 'fa-globe', label: 'Site web', value: lab.website || lab.websiteUrl, href: lab.websiteUrl } : null,
  { icon: 'fa-clock', label: 'Disponibilite', value: lab.hours },
].filter(Boolean);

export default function Contact() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validateContact(next)[name] }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateContact(values)[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setStatus('loading');
    setSubmitError('');
    try {
      await sendContactMessage(values);
      setValues(initialValues);
      setStatus('success');
    } catch (err) {
      setSubmitError(err.message || "Le message n'a pas pu etre envoye. Veuillez reessayer.");
      setStatus('idle');
    }
  };

  return (
    <section id="contact" className="section bg-slate-50">
      <div className="container-x">
        <SectionTitle
          eyebrow="Nous ecrire"
          title="Contactez-nous"
          description="Une question, un projet de collaboration ou une candidature ? Notre equipe vous repond sous deux jours ouvres."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-5">
          <Reveal className="lg:col-span-2">
            <div className="h-full rounded-3xl bg-brand-900 p-8 text-white shadow-xl shadow-brand-900/20 sm:p-10">
              <h3 className="font-display text-2xl font-semibold text-white">Coordonnees</h3>
              <p className="mt-2 text-sm text-brand-100">Retrouvez-nous sur le campus ou ecrivez-nous directement.</p>
              <ul className="mt-8 space-y-6">
                {infos.map((info) => (
                  <li key={info.label} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent-300">
                      <i className={`fa-solid ${info.icon}`} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-brand-200">{info.label}</p>
                      {info.href ? (
                        <a
                          href={info.href}
                          {...(info.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="break-words font-medium text-white underline-offset-4 transition-colors hover:text-accent-300 hover:underline"
                        >
                          {info.value}
                        </a>
                      ) : (
                        <p className="font-medium text-white">{info.value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-3">
            <div className="h-full rounded-3xl border border-slate-100 bg-white p-8 shadow-sm sm:p-10">
              {status === 'success' ? (
                <div role="status" className="flex h-full min-h-[24rem] flex-col items-center justify-center text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-50 text-2xl text-accent-700">
                    <i className="fa-solid fa-check" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-2xl font-semibold text-slate-900">Message envoye</h3>
                  <p className="mt-2 max-w-sm text-slate-600">
                    Merci de nous avoir contactes. Nous vous repondrons a l'adresse indiquee dans les meilleurs delais.
                  </p>
                  <button type="button" onClick={() => setStatus('idle')} className="btn btn-outline mt-8">
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Nom et prenom"
                    name="name"
                    autoComplete="name"
                    placeholder="Ex. Awa Koffi"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.name}
                    required
                  />
                  <FormField
                    label="Adresse e-mail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nom@domaine.org"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.email}
                    required
                  />
                  <FormField
                    label="Sujet"
                    name="subject"
                    className="sm:col-span-2"
                    placeholder="Ex. Candidature a un stage de master"
                    value={values.subject}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.subject}
                    required
                  />
                  <FormField
                    label="Message"
                    name="message"
                    as="textarea"
                    rows={6}
                    className="sm:col-span-2"
                    placeholder="Decrivez votre demande..."
                    value={values.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.message}
                    required
                  />

                  {submitError && (
                    <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-700 sm:col-span-2">
                      <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
                      {submitError}
                    </p>
                  )}

                  <div className="sm:col-span-2">
                    <button type="submit" disabled={status === 'loading'} className="btn btn-primary btn-lg w-full sm:w-auto">
                      {status === 'loading' ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                          Envoi en cours...
                        </>
                      ) : (
                        <>
                          <i className="fa-regular fa-paper-plane" aria-hidden="true" />
                          Envoyer le message
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import ErrorState from '../../components/ui/ErrorState';
import { getGroupeById, getEtudiantsDuGroupe, getStatistiquesGroupe, retirerEtudiant } from '../../services/groupeService';
import { getTentativesByEtudiant } from '../../services/tentativeService';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

const COULEUR_PRIMAIRE = '#1d4ed8';
const COULEUR_SUCCES = '#059669';
const COULEUR_ECHEC = '#d97706';

function StatCard({ label, value, accent = 'text-brand-700' }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function ChartCard({ title, description, children, height = 280 }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-sans text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      <div className="mt-4" style={{ width: '100%', height }}>
        {children}
      </div>
    </div>
  );
}

function tronquer(texte, max = 16) {
  if (!texte) return '';
  return texte.length > max ? `${texte.slice(0, max - 1)}…` : texte;
}

function TableauStatistiquesParTP({ statistiquesParTP }) {
  if (statistiquesParTP.length === 0) {
    return <p className="text-sm text-slate-500">Aucune tentative soumise pour l'instant sur les TP de ce groupe.</p>;
  }

  const donneesVolume = statistiquesParTP.map((s) => ({
    nom: tronquer(s.titre),
    nomComplet: s.titre,
    Tentatives: s.nombreTentatives,
    Réussites: s.nombreReussies,
  }));

  const donneesTaux = statistiquesParTP.map((s) => ({
    nom: tronquer(s.titre),
    nomComplet: s.titre,
    taux: s.tauxReussite,
  }));

  const donneesMoyenne = statistiquesParTP.map((s) => ({
    nom: tronquer(s.titre),
    nomComplet: s.titre,
    moyenne: s.noteMoyenne,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Tentatives et réussites par TP" description="Nombre total de comptes-rendus soumis, et parmi eux combien ont été validés en réussite.">
          <ResponsiveContainer>
            <BarChart data={donneesVolume} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="nom" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip
                labelFormatter={(_, payload) => payload?.[0]?.payload?.nomComplet ?? ''}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Tentatives" fill={COULEUR_PRIMAIRE} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Réussites" fill={COULEUR_SUCCES} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Taux de réussite par TP" description="Part des notes validées atteignant le seuil de réussite (10/20).">
          <ResponsiveContainer>
            <BarChart data={donneesTaux} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="nom" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="%" domain={[0, 100]} />
              <Tooltip
                labelFormatter={(_, payload) => payload?.[0]?.payload?.nomComplet ?? ''}
                formatter={(value) => [`${value}%`, 'Taux de réussite']}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
              />
              <Bar dataKey="taux" radius={[6, 6, 0, 0]}>
                {donneesTaux.map((entry, index) => (
                  <Cell key={index} fill={entry.taux >= 50 ? COULEUR_SUCCES : COULEUR_ECHEC} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Note moyenne par TP" description="Moyenne des notes officiellement validées par les étudiants, sur 20." height={260}>
        <ResponsiveContainer>
          <BarChart data={donneesMoyenne} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" domain={[0, 20]} tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis type="category" dataKey="nom" tick={{ fontSize: 11, fill: '#64748b' }} width={110} />
            <Tooltip
              labelFormatter={(_, payload) => payload?.[0]?.payload?.nomComplet ?? ''}
              formatter={(value) => [`${value}/20`, 'Note moyenne']}
              contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
            />
            <Bar dataKey="moyenne" fill={COULEUR_PRIMAIRE} radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">TP</th>
              <th className="px-5 py-3 font-semibold">Tentatives</th>
              <th className="px-5 py-3 font-semibold">Participants</th>
              <th className="px-5 py-3 font-semibold">Notes validées</th>
              <th className="px-5 py-3 font-semibold">Réussites</th>
              <th className="px-5 py-3 font-semibold">Taux réussite</th>
              <th className="px-5 py-3 font-semibold">Moyenne</th>
              <th className="px-5 py-3 font-semibold">Participation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {statistiquesParTP.map((s) => (
              <tr key={s.tpId}>
                <td className="px-5 py-3 font-medium text-slate-900">{s.titre}</td>
                <td className="px-5 py-3 text-slate-600">{s.nombreTentatives}</td>
                <td className="px-5 py-3 text-slate-600">{s.nombreParticipants}</td>
                <td className="px-5 py-3 text-slate-600">{s.nombreValidees}</td>
                <td className="px-5 py-3 text-slate-600">{s.nombreReussies}</td>
                <td className="px-5 py-3 text-slate-600">{s.tauxReussite}%</td>
                <td className="px-5 py-3 text-slate-600">{s.noteMoyenne}/20</td>
                <td className="px-5 py-3 text-slate-600">{s.tauxParticipation}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EtudiantRow({ etudiant, onRetirer, retraitEnCours }) {
  const [open, setOpen] = useState(false);
  const [tentatives, setTentatives] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggle = () => {
    if (!open && tentatives === null) {
      setLoading(true);
      getTentativesByEtudiant(etudiant.id, { limit: 50 })
        .then((res) => setTentatives(res.tentatives))
        .catch((err) => setError(err))
        .finally(() => setLoading(false));
    }
    setOpen((o) => !o);
  };

  return (
    <>
      <tr className="hover:bg-slate-50">
        <td className="cursor-pointer px-5 py-3 font-medium text-slate-900" onClick={toggle}>
          <i className={`fa-solid fa-chevron-${open ? 'down' : 'right'} mr-2 text-xs text-slate-400`} aria-hidden="true" />
          {etudiant.prenom} {etudiant.nom}
        </td>
        <td className="cursor-pointer px-5 py-3 text-slate-600" onClick={toggle}>
          {etudiant.email}
        </td>
        <td className="px-5 py-3 text-right">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRetirer(etudiant);
            }}
            disabled={retraitEnCours === etudiant.id}
            className="rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            title={`Retirer ${etudiant.prenom} ${etudiant.nom} du groupe`}
            aria-label={`Retirer ${etudiant.prenom} ${etudiant.nom} du groupe`}
          >
            {retraitEnCours === etudiant.id ? (
              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
            ) : (
              <i className="fa-solid fa-user-slash" aria-hidden="true" />
            )}
          </button>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={3} className="bg-slate-50 px-5 py-4">
            {loading && <div className="h-10 animate-pulse rounded-lg bg-slate-100" aria-busy="true" />}
            {error && <ErrorState message={error.message} />}
            {!loading && !error && tentatives?.length === 0 && (
              <p className="text-sm text-slate-500">Aucune tentative pour cet étudiant.</p>
            )}
            {!loading && !error && tentatives?.length > 0 && (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-1.5 font-semibold">TP</th>
                    <th className="py-1.5 font-semibold">Date</th>
                    <th className="py-1.5 font-semibold">Statut</th>
                    <th className="py-1.5 font-semibold">Validée</th>
                    <th className="py-1.5 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tentatives.map((t) => (
                    <tr key={t.id}>
                      <td className="py-1.5">{t.tp?.titre}</td>
                      <td className="py-1.5 text-slate-500">{formatDate(t.dateDebut)}</td>
                      <td className="py-1.5">
                        {t.statutReussi === 'EN_COURS' && <span className="text-slate-500">En cours</span>}
                        {t.statutReussi === 'REUSSI' && <span className="font-semibold text-emerald-700">Réussi</span>}
                        {t.statutReussi === 'ECHEC' && <span className="font-semibold text-amber-700">Échec</span>}
                      </td>
                      <td className="py-1.5">
                        {t.dateFin ? (t.estValide ? <i className="fa-solid fa-circle-check text-emerald-600" aria-hidden="true" /> : '—') : '—'}
                      </td>
                      <td className="py-1.5">{t.dateFin ? `${t.noteObtenue}/20` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export default function GroupeDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [groupe, setGroupe] = useState(null);
  const [etudiants, setEtudiants] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [onglet, setOnglet] = useState('statistiques'); // 'statistiques' | 'etudiants'
  const [retraitEnCours, setRetraitEnCours] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getGroupeById(id), getEtudiantsDuGroupe(id, { limit: 100 }), getStatistiquesGroupe(id)])
      .then(([groupeData, etudiantsRes, stats]) => {
        setGroupe(groupeData);
        setEtudiants(etudiantsRes.etudiants);
        setStatistiques(stats);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRetirer = async (etudiant) => {
    const motif = window.prompt(
      `Pourquoi retirer ${etudiant.prenom} ${etudiant.nom} du groupe ? (ce motif lui sera envoyé par notification)`
    );
    if (motif === null) return; // annulé
    setRetraitEnCours(etudiant.id);
    try {
      await retirerEtudiant(id, etudiant.id, motif.trim() || undefined);
      load();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setRetraitEnCours(null);
    }
  };

  const handleExportCSV = () => {
    if (!groupe) return;
    const statsTP = statistiques?.statistiquesParTP || [];
    let csv = '\uFEFF';
    if (onglet === 'statistiques') {
      csv += 'TP;Nombre de tentatives;Participants uniques;Notes validées;Réussites;Taux de réussite (%);Note moyenne (/20);Taux de participation (%)\r\n';
      statsTP.forEach((s) => {
        csv += `"${(s.titre || '').replace(/"/g, '""')}";${s.nombreTentatives};${s.nombreParticipants};${s.nombreValidees};${s.nombreReussies};${s.tauxReussite};${s.noteMoyenne};${s.tauxParticipation}\r\n`;
      });
    } else {
      csv += 'Nom;Prénom;Email;Groupe;Niveau;Semestre\r\n';
      etudiants.forEach((e) => {
        csv += `"${(e.nom || '').replace(/"/g, '""')}";"${(e.prenom || '').replace(/"/g, '""')}";"${(e.email || '').replace(/"/g, '""')}";"${(groupe.nom || '').replace(/"/g, '""')}";"${groupe.niveauFormation || ''}";"${groupe.semestre || ''}"\r\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const filename = `groupe-${(groupe.nom || 'export').toLowerCase().replace(/[^a-z0-9]/g, '_')}-${onglet}.csv`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="container-x max-w-5xl pb-24 pt-32">
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x max-w-5xl pb-24 pt-32">
        <ErrorState message={error.message} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="container-x max-w-5xl pb-24 pt-32">
      <Link to={isAdmin ? '/admin/groupes' : '/enseignant'} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        {isAdmin ? 'Tous les groupes' : 'Mes groupes'}
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-brand-950">{groupe.nom}</h1>
      <p className="mt-1 text-slate-600">
        {groupe.niveauFormation} · {groupe.semestre}
      </p>

      {statistiques && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Étudiants" value={statistiques.nombreEtudiants} />
          <StatCard label="Ont validé ≥1 TP" value={`${statistiques.tauxParticipation}%`} />
          <StatCard label="Taux de réussite" value={`${statistiques.tauxReussite}%`} accent="text-emerald-700" />
          <StatCard label="Note moyenne" value={`${statistiques.noteMoyenne}/20`} />
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOnglet('statistiques')}
            className={`px-4 py-2.5 text-sm font-semibold ${
              onglet === 'statistiques' ? 'border-b-2 border-brand-700 text-brand-700' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <i className="fa-solid fa-chart-column mr-1.5" aria-hidden="true" />
            Statistiques
          </button>
          <button
            type="button"
            onClick={() => setOnglet('etudiants')}
            className={`px-4 py-2.5 text-sm font-semibold ${
              onglet === 'etudiants' ? 'border-b-2 border-brand-700 text-brand-700' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <i className="fa-solid fa-user-graduate mr-1.5" aria-hidden="true" />
            Étudiants ({etudiants.length})
          </button>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          className="btn btn-outline btn-sm mb-2"
          title="Télécharger les données sous format CSV"
        >
          <i className="fa-solid fa-file-csv mr-1.5 text-emerald-600" aria-hidden="true" />
          Exporter ({onglet === 'statistiques' ? 'Statistiques' : 'Étudiants'})
        </button>
      </div>

      <div className="mt-6">
        {onglet === 'statistiques' && (
          <TableauStatistiquesParTP statistiquesParTP={statistiques?.statistiquesParTP ?? []} />
        )}

        {onglet === 'etudiants' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Étudiant</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold text-right">Retirer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {etudiants.map((etu) => (
                  <EtudiantRow key={etu.id} etudiant={etu} onRetirer={handleRetirer} retraitEnCours={retraitEnCours} />
                ))}
                {etudiants.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-6 text-center text-sm text-slate-500">
                      Aucun étudiant n'a encore rejoint ce groupe.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

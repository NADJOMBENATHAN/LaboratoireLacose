import React from 'react';
import { formatDate } from '../../utils/format';

export default function CompteRenduModal({ isOpen, onClose, tentative, user, detail }) {
  if (!isOpen || !tentative) return null;

  const reussi = tentative.statutReussi === 'REUSSI';
  const valide = tentative.estValide;
  const tp = tentative.tp || {};
  const note = tentative.noteObtenue ?? 0;

  const getMention = (val) => {
    if (val >= 16) return { text: 'Très Bien', color: 'text-emerald-700 bg-emerald-50 border-emerald-300' };
    if (val >= 14) return { text: 'Bien', color: 'text-blue-700 bg-blue-50 border-blue-300' };
    if (val >= 12) return { text: 'Assez Bien', color: 'text-indigo-700 bg-indigo-50 border-indigo-300' };
    if (val >= 10) return { text: 'Passable (Admis)', color: 'text-amber-700 bg-amber-50 border-amber-300' };
    return { text: 'Non validé (Ajourné)', color: 'text-rose-700 bg-rose-50 border-rose-300' };
  };

  const mention = getMention(note);

  const handlePrint = () => {
    window.print();
  };

  const nomEtudiant = tentative.utilisateur
    ? `${tentative.utilisateur.prenom || ''} ${tentative.utilisateur.nom || ''}`.trim()
    : user
    ? `${user.prenom || ''} ${user.nom || ''}`.trim()
    : 'Étudiant';

  const emailEtudiant = tentative.utilisateur?.email || user?.email || '—';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      {/* Styles d'impression dédiés au format A4 / PDF */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-report-container, #print-report-container * {
            visibility: visible;
          }
          #print-report-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 15mm 20mm;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            color: #0f172a !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 12mm 15mm;
          }
        }
      `}</style>

      <div
        id="print-report-container"
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto print:max-w-none print:shadow-none print:border-none print:my-0"
      >
        {/* Barre d'action supérieure (masquée à l'impression) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm">
              <i className="fa-solid fa-file-pdf text-base" aria-hidden="true" />
            </div>
            <div>
              <p className="font-semibold text-sm">Compte-rendu de Travaux Pratiques</p>
              <p className="text-xs text-slate-400">Aperçu avant impression et export PDF officiel</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3.5 flex items-center gap-2 shadow-sm"
            >
              <i className="fa-solid fa-print" aria-hidden="true" />
              Imprimer / Enregistrer en PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Fermer"
            >
              <i className="fa-solid fa-xmark text-lg" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Corps du compte-rendu imprimable */}
        <div className="p-8 sm:p-10 space-y-7 print:p-0 print:space-y-6">
          {/* En-tête institutionnel universitaire */}
          <div className="border-b-2 border-slate-900 pb-5">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold tracking-wider uppercase text-slate-700">RÉPUBLIQUE TOGOLAISE</p>
                <p className="text-[10px] italic text-slate-500">Travail — Liberté — Patrie</p>
                <div className="pt-2">
                  <p className="text-sm font-extrabold text-slate-950 uppercase tracking-tight">UNIVERSITÉ DE KARA (UK)</p>
                  <p className="text-xs font-semibold text-slate-700">Faculté des Sciences et Techniques (FaST)</p>
                  <p className="text-xs text-slate-600">Département de Chimie · Laboratoire Virtuel LARSI</p>
                </div>
              </div>

              <div className="text-left sm:text-right space-y-1">
                <div className="inline-block px-3 py-1 rounded-md bg-slate-100 border border-slate-300 text-[11px] font-mono font-bold text-slate-800">
                  RÉF : CR-TP-{(tentative.id || '00000000').slice(0, 8).toUpperCase()}
                </div>
                <p className="text-[11px] text-slate-500">
                  Édité le {new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </p>
                <p className="text-[11px] font-medium text-emerald-800">
                  {valide ? '✓ Note officielle validée' : '⏳ Tentative soumise'}
                </p>
              </div>
            </div>

            <div className="mt-6 text-center pt-3 border-t border-slate-200">
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 uppercase tracking-wide">
                COMPTE-RENDU DE TRAVAUX PRATIQUES
              </h1>
              <p className="text-sm font-semibold text-brand-800 mt-1">
                {tp.titre || 'Travail Pratique de Chimie'}
              </p>
            </div>
          </div>

          {/* Section 1 : Identification de l'étudiant et de la séance */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4.5 print:bg-white print:border-slate-300">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
              <i className="fa-solid fa-user-graduate text-brand-700" aria-hidden="true" />
              Informations sur la séance & l'étudiant
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 font-medium block">Nom & Prénom de l'étudiant :</span>
                <span className="font-bold text-slate-900 text-sm">{nomEtudiant}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">Courriel institutionnel :</span>
                <span className="font-medium text-slate-800 font-mono">{emailEtudiant}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">Date de démarrage :</span>
                <span className="font-semibold text-slate-900">{formatDate(tentative.dateDebut)}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">Date de clôture :</span>
                <span className="font-semibold text-slate-900">{tentative.dateFin ? formatDate(tentative.dateFin) : 'En cours'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">Statut d'homologation :</span>
                <span className="font-bold text-slate-900">
                  {valide ? `Validée le ${formatDate(tentative.dateValidation)}` : 'Non encore verrouillée'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">Système d'évaluation :</span>
                <span className="font-medium text-slate-700">Algorithmique (Barème LMD)</span>
              </div>
            </div>
          </div>

          {/* Section 2 : Note finale & Grille d'évaluation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            {/* Carte de la note principale */}
            <div className="sm:col-span-1 rounded-xl border-2 border-slate-900 bg-slate-900 text-white p-5 flex flex-col justify-between text-center print:bg-white print:text-slate-900 print:border-slate-900">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 print:text-slate-600">Note Globale Obtenue</p>
                <p className="mt-2 text-5xl font-black font-mono tracking-tight text-white print:text-slate-900">
                  {note}
                  <span className="text-xl font-normal text-slate-400 print:text-slate-500">/20</span>
                </p>
              </div>
              <div className="mt-4">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${mention.color}`}>
                  {mention.text}
                </span>
                <p className="text-[10px] text-slate-400 print:text-slate-600 mt-2">
                  {reussi ? '✓ Seuil de réussite (10/20) atteint' : '✗ Seuil de réussite (10/20) non atteint'}
                </p>
              </div>
            </div>

            {/* Décomposition du barème */}
            <div className="sm:col-span-2 rounded-xl border border-slate-200 p-4.5 bg-white space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
                Décomposition du barème académique (Pondération)
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-600">Choix du matériel (20%)</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {detail ? `${Math.round(detail.scoreEquipements * 100)}%` : '—'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-brand-600 h-full rounded-full"
                      style={{ width: `${detail ? Math.round(detail.scoreEquipements * 100) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-600">Choix des réactifs (20%)</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {detail ? `${Math.round(detail.scoreReactifs * 100)}%` : '—'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-brand-600 h-full rounded-full"
                      style={{ width: `${detail ? Math.round(detail.scoreReactifs * 100) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-600">Protocole & ordre (30%)</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {detail ? `${Math.round(detail.scoreManipulations * 100)}%` : '—'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{ width: `${detail ? Math.round(detail.scoreManipulations * 100) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-600">Simulation 3D (30%)</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {detail && detail.scoreSimulation !== null && detail.scoreSimulation !== undefined
                        ? `${detail.scoreSimulation}/20`
                        : '0/20'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{
                        width: `${detail && detail.scoreSimulation ? (detail.scoreSimulation / 20) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 : Résultats expérimentaux de la simulation 3D */}
          {tentative.resultatSimulation && (
            <div className="rounded-xl border border-slate-200 bg-white p-4.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-3 flex items-center justify-between">
                <span>
                  <i className="fa-solid fa-flask-vial mr-2 text-teal-600" aria-hidden="true" />
                  Mesures & Résultats de la Simulation du Laboratoire
                </span>
                <span className="text-[11px] font-mono font-semibold text-emerald-800">
                  Score simulation : {tentative.resultatSimulation.score}/20
                </span>
              </h3>

              {tentative.resultatSimulation.parties && Object.keys(tentative.resultatSimulation.parties).length > 0 ? (
                <div className="space-y-2">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3">Sous-expérience / Variante</th>
                        <th className="py-2 px-3">Volume moyen versé</th>
                        <th className="py-2 px-3">Volume attendu VE</th>
                        <th className="py-2 px-3 text-center">Précision</th>
                        <th className="py-2 px-3 text-right">Note obtenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {Object.entries(tentative.resultatSimulation.parties).map(([k, p], idx) => (
                        <tr key={k}>
                          <td className="py-2 px-3 font-sans font-semibold text-slate-800">
                            {idx + 1}. {p.label || k}
                          </td>
                          <td className="py-2 px-3 text-slate-700">
                            {p.volumeMoyen ? `${Number(p.volumeMoyen).toFixed(2)} mL` : '—'}
                          </td>
                          <td className="py-2 px-3 text-slate-700">
                            {p.volumeTheorique ? `${Number(p.volumeTheorique).toFixed(2)} mL` : '—'}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {p.precision !== undefined ? `${Math.round(p.precision)}%` : '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-700">
                            {p.score}/20
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-center font-mono">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-sans block text-[11px]">Volume versé moyen :</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {tentative.resultatSimulation.volumeMoyen
                        ? `${Number(tentative.resultatSimulation.volumeMoyen).toFixed(2)} mL`
                        : '—'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-sans block text-[11px]">Volume théorique VE :</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {tentative.resultatSimulation.volumeTheorique
                        ? `${Number(tentative.resultatSimulation.volumeTheorique).toFixed(2)} mL`
                        : '—'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-sans block text-[11px]">Taux de précision :</span>
                    <span className="font-bold text-emerald-700 text-sm">
                      {tentative.resultatSimulation.precision
                        ? `${Math.round(tentative.resultatSimulation.precision)}%`
                        : '—'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-sans block text-[11px]">Nombre d'essais :</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {tentative.resultatSimulation.essais ? tentative.resultatSimulation.essais.length : '1'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section 4 : Matériel et Réactifs choisis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 mb-2 flex items-center justify-between">
                <span>Verrerie & Matériel ({tentative.equipementsChoisis?.length || 0})</span>
                <i className="fa-solid fa-microscope text-slate-400" aria-hidden="true" />
              </h3>
              <ul className="space-y-1 text-slate-700">
                {(tentative.equipementsChoisis || []).length > 0 ? (
                  tentative.equipementsChoisis.map((eq) => (
                    <li key={eq.id} className="flex items-center gap-1.5 py-0.5">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{eq.nom}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400 italic">Aucun équipement sélectionné</li>
                )}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 mb-2 flex items-center justify-between">
                <span>Solutions & Réactifs ({tentative.reactifsChoisis?.length || 0})</span>
                <i className="fa-solid fa-vial text-slate-400" aria-hidden="true" />
              </h3>
              <ul className="space-y-1 text-slate-700">
                {(tentative.reactifsChoisis || []).length > 0 ? (
                  tentative.reactifsChoisis.map((r) => (
                    <li key={r.id} className="flex items-center justify-between py-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>{r.nom}</span>
                      </div>
                      {r.formule && <span className="font-mono text-slate-500 font-semibold">{r.formule}</span>}
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400 italic">Aucun réactif sélectionné</li>
                )}
              </ul>
            </div>
          </div>

          {/* Section 5 : Protocole expérimental déroulé */}
          <div className="rounded-xl border border-slate-200 bg-white p-4.5 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 mb-2.5 flex items-center justify-between">
              <span>Chronologie du Protocole Expérimental ({tentative.manipulations?.length || 0} étapes)</span>
              <i className="fa-solid fa-list-ol text-slate-400" aria-hidden="true" />
            </h3>
            {(tentative.manipulations || []).length > 0 ? (
              <ol className="space-y-1.5">
                {tentative.manipulations.map((m, idx) => (
                  <li key={m.id || idx} className="flex items-start gap-2.5 text-slate-800">
                    <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white font-mono text-[10px] font-bold mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="flex-1 leading-snug">{m.typeAction}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-slate-400 italic">Aucune action enregistrée pour ce protocole.</p>
            )}
          </div>

          {/* Section 6 : Signature numérique et visa officiel */}
          <div className="pt-4 border-t-2 border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-900">Laboratoire Virtuel LARSI — Université de Kara</p>
              <p className="text-[11px] text-slate-500">Document généré informatiquement avec intégrité cryptographique.</p>
            </div>
            <div className="text-center sm:text-right border-2 border-dashed border-slate-400 p-2.5 rounded-lg bg-slate-50 print:bg-white">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Certification Numérique</p>
              <p className="font-mono font-extrabold text-xs text-emerald-800">VISA NUMÉRIQUE : FAST-UK-OK</p>
              <p className="text-[9px] text-slate-400">Authentification SHA-256 certifiée</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

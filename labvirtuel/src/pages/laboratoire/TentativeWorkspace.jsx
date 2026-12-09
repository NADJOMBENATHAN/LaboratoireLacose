import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ErrorState from "../../components/ui/ErrorState";
import {
  getTentativeById,
  choisirElements,
  validerTentative,
  demarrerTentative,
  soumettreTentative,
  SEUIL_REUSSITE,
} from "../../services/tentativeService";
import { ajouterManipulation } from "../../services/manipulationService";
import { getAllEquipements } from "../../services/equipementService";
import { getAllReactifs } from "../../services/reactifService";
import { ACTIONS_LABO } from "../../data/actionsLabo";
import { formatDate } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";
import CompteRenduModal from "../../components/laboratoire/CompteRenduModal";

function ResultatCard({
  tentative,
  detail,
  onValider,
  onRefaire,
  onOpenReport,
  validating,
  restarting,
}) {
  const reussi = tentative.statutReussi === "REUSSI";
  const valide = tentative.estValide;

  return (
    <div
      className={`rounded-2xl border p-6 ${reussi ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">
            Résultat de la tentative
          </p>
          <p
            className={`mt-1 text-4xl font-bold ${reussi ? "text-emerald-700" : "text-amber-700"}`}
          >
            {tentative.noteObtenue}
            <span className="text-lg font-medium text-slate-500">/20</span>
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
            reussi ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"
          }`}
        >
          <i
            className={`fa-solid ${reussi ? "fa-circle-check" : "fa-circle-exclamation"}`}
            aria-hidden="true"
          />
          {reussi ? "TP réussi" : "TP non réussi"}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Seuil de réussite : {SEUIL_REUSSITE}/20.
      </p>

      {detail && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white/70 p-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Matériel
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {Math.round(detail.scoreEquipements * 100)}%
            </p>
          </div>
          <div className="rounded-xl bg-white/70 p-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Réactifs
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {Math.round(detail.scoreReactifs * 100)}%
            </p>
          </div>
          <div className="rounded-xl bg-white/70 p-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Procédure
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {Math.round(detail.scoreManipulations * 100)}%
            </p>
          </div>
          <div className="rounded-xl bg-white/70 p-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Simulation
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {detail.scoreSimulation !== null &&
              detail.scoreSimulation !== undefined
                ? `${detail.scoreSimulation}/20`
                : "0/20 (Non effectuée)"}
            </p>
          </div>
        </div>
      )}

      {tentative.resultatSimulation?.parties &&
        Object.keys(tentative.resultatSimulation.parties).length > 0 && (
          <div className="mt-4 rounded-xl border border-emerald-200/80 bg-white/90 p-4 shadow-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <i
                  className="fa-solid fa-flask-vial text-emerald-600"
                  aria-hidden="true"
                />
                Expériences de la simulation (
                {Object.keys(tentative.resultatSimulation.parties).length})
              </p>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Note générale : {tentative.resultatSimulation.score}/20
              </span>
            </div>
            <div className="space-y-1.5">
              {Object.entries(tentative.resultatSimulation.parties).map(
                ([k, p], idx) => {
                  const isNonFaite = p.nonEffectuee || p.score === 0;
                  return (
                    <div
                      key={k}
                      className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full font-bold text-[10px] ${
                            isNonFaite
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {p.label || k}
                        </span>
                        {isNonFaite ? (
                          <span className="text-amber-600 font-medium text-[11px]">
                            (Non effectuée)
                          </span>
                        ) : p.precision !== undefined ? (
                          <span className="text-slate-500 text-[11px]">
                            (Précision: {Math.round(p.precision)}%)
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={`font-bold font-mono text-sm ${
                          isNonFaite ? "text-amber-700" : "text-emerald-800"
                        }`}
                      >
                        {p.score} / 20
                      </span>
                    </div>
                  );
                },
              )}
            </div>
          </div>
        )}

      <div className="mt-6 border-t border-black/5 pt-5">
        {valide ? (
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <i className="fa-solid fa-circle-check" aria-hidden="true" />
            Note validée : c'est votre note officielle pour ce TP.
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-700">
              Vous pouvez valider cette note : elle deviendra{" "}
              <strong>définitivement</strong> votre note officielle pour ce TP
              (une seule note peut être validée par TP). Vous pouvez aussi
              refaire une nouvelle tentative sans rien perdre : cette tentative
              restera consultable, mais ne comptera pas tant qu'elle n'est pas
              validée.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onValider}
                disabled={validating}
                className="btn btn-primary btn-sm"
              >
                {validating && (
                  <i
                    className="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                  />
                )}
                <i className="fa-solid fa-check" aria-hidden="true" />
                Valider cette note
              </button>
              <button
                type="button"
                onClick={onRefaire}
                disabled={restarting}
                className="btn btn-outline btn-sm"
              >
                {restarting ? (
                  <i
                    className="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <i className="fa-solid fa-rotate-right" aria-hidden="true" />
                )}
                Refaire une nouvelle tentative
              </button>
            </div>
          </>
        )}

        <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenReport}
            className="btn btn-outline bg-white hover:bg-slate-50 border-slate-300 text-slate-800 text-xs font-semibold py-2 px-3.5 inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <i
              className="fa-solid fa-file-pdf text-rose-600 text-sm"
              aria-hidden="true"
            />
            Télécharger le compte-rendu officiel (PDF)
          </button>
          <span className="text-xs text-slate-500 font-mono">
            Format A4 · Homologué
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TentativeWorkspace() {
  const { tentativeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromLab = Boolean(location.state?.fromLab);
  const premiereCharge = useRef(true);

  const [tentative, setTentative] = useState(null);
  const [equipements, setEquipements] = useState([]);
  const [reactifs, setReactifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [equipementsChoisis, setEquipementsChoisis] = useState([]);
  const [reactifsChoisis, setReactifsChoisis] = useState([]);
  const [nouvelleAction, setNouvelleAction] = useState("");

  const [addingAction, setAddingAction] = useState(false);
  const [validating, setValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [detailNotation, setDetailNotation] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectionConfirmee, setSelectionConfirmee] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { user } = useAuth();

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      getTentativeById(tentativeId),
      getAllEquipements(),
      getAllReactifs({ limit: 100 }),
    ])
      .then(([tentativeData, equipementsData, reactifsRes]) => {
        setTentative(tentativeData);
        setEquipements(equipementsData);
        setReactifs(reactifsRes.reactifs);
        setEquipementsChoisis(
          tentativeData.equipementsChoisis?.map((e) => e.id) ?? [],
        );
        setReactifsChoisis(
          tentativeData.reactifsChoisis?.map((r) => r.id) ?? [],
        );
        const dejaConfirmee =
          !!tentativeData.simulationComplete ||
          !!tentativeData.dateFin ||
          tentativeData.equipementsChoisis?.length > 0 ||
          tentativeData.reactifsChoisis?.length > 0;
        setSelectionConfirmee(dejaConfirmee);

        // Premier chargement d'une tentative en cours sans simulation : on ouvre directement le labo
        if (premiereCharge.current) {
          premiereCharge.current = false;
          if (
            !tentativeData.dateFin &&
            !tentativeData.simulationComplete &&
            !fromLab
          ) {
            navigate(`/laboratoire/simulation/${tentativeId}`, {
              replace: true,
            });
          }
        }
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [tentativeId, fromLab, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const enCours = tentative && !tentative.dateFin;
  const tpId = tentative?.tpId ?? tentative?.tp?.id;

  const actionsRestantes = useMemo(() => {
    const dejaFaites = new Set(
      (tentative?.manipulations ?? []).map((m) => m.typeAction),
    );
    return ACTIONS_LABO.filter((a) => !dejaFaites.has(a));
  }, [tentative]);

  const toggle = async (list, setList, value, type) => {
    const nouvelleListe = list.includes(value)
      ? list.filter((v) => v !== value)
      : [...list, value];
    setList(nouvelleListe);

    setActionError("");
    try {
      if (type === "equipement") {
        await choisirElements(tentativeId, {
          equipementIds: nouvelleListe,
          reactifIds: reactifsChoisis,
        });
      } else {
        await choisirElements(tentativeId, {
          equipementIds: equipementsChoisis,
          reactifIds: nouvelleListe,
        });
      }
    } catch (err) {
      setActionError(err.message);
      setList(list);
    }
  };

  const handleAddAction = async () => {
    if (!nouvelleAction) return;
    setAddingAction(true);
    setActionError("");
    try {
      await ajouterManipulation(tentativeId, nouvelleAction);
      setNouvelleAction("");
      load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setAddingAction(false);
    }
  };

  const handleSoumettre = async () => {
    let confirmMsg =
      "Êtes-vous sûr de vouloir terminer et soumettre cette tentative ? Votre note sera calculée automatiquement et vos choix seront figés.";
    if (!tentative?.simulationComplete) {
      confirmMsg =
        "Attention : Vous n'avez pas réalisé la simulation du laboratoire virtuel. Une note de 0/20 sera accordée pour la simulation (30% de la note globale). Souhaitez-vous quand même soumettre ?";
    }
    if (!window.confirm(confirmMsg)) return;
    setSubmitting(true);
    setActionError("");
    try {
      const res = await soumettreTentative(tentativeId);
      if (res?.detailNotation) {
        setDetailNotation(res.detailNotation);
      }
      load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleValider = async () => {
    if (
      !window.confirm(
        "Valider définitivement cette note comme note officielle pour ce TP ? Cette action est irréversible.",
      )
    )
      return;
    setValidating(true);
    setActionError("");
    try {
      const resultat = await validerTentative(tentativeId);
      setTentative((prev) => ({
        ...prev,
        estValide: resultat.estValide,
        dateValidation: resultat.dateValidation,
      }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setValidating(false);
    }
  };

  const handleRefaire = async () => {
    if (!tpId) return;
    setRestarting(true);
    setActionError("");
    try {
      const nouvelleTentative = await demarrerTentative(tpId);
      // La nouvelle tentative ouvre directement le laboratoire
      navigate(`/laboratoire/simulation/${nouvelleTentative.id}`);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setRestarting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-x max-w-3xl pb-24 pt-32">
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x max-w-3xl pb-24 pt-32">
        <ErrorState message={error.message} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="container-x max-w-3xl pb-24 pt-32">
      <button
        type="button"
        onClick={() => navigate("/laboratoire")}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900"
      >
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        Retour au laboratoire
      </button>

      <h1 className="mt-4 text-3xl font-semibold text-brand-950">
        {tentative.tp?.titre}
      </h1>
      <p className="mt-2 text-slate-600">{tentative.tp?.description}</p>
      <p className="mt-2 text-sm text-slate-500">
        Démarré le {formatDate(tentative.dateDebut)}
      </p>

      {actionError && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          <i
            className="fa-solid fa-triangle-exclamation mt-0.5"
            aria-hidden="true"
          />
          {actionError}
        </p>
      )}

      {!enCours && (
        <div className="mt-6">
          <ResultatCard
            tentative={tentative}
            detail={detailNotation}
            onValider={handleValider}
            onRefaire={handleRefaire}
            onOpenReport={() => setShowReportModal(true)}
            validating={validating}
            restarting={restarting}
          />
        </div>
      )}

      {enCours && tentative?.simulationComplete && (
        <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50/90 p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <i
                  className="fa-solid fa-circle-check text-lg"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="font-semibold text-emerald-950">
                  Sélection et simulation enregistrées !
                </p>
                <p className="text-sm text-emerald-800">
                  {tentative?.resultatSimulation?.score !== undefined ? (
                    <>
                      Note générale de la simulation :{" "}
                      <b>{tentative.resultatSimulation.score} / 20</b>.{" "}
                      {tentative?.resultatSimulation
                        ?.nombrePartiesRealisees && (
                        <span>
                          ({tentative.resultatSimulation.nombrePartiesRealisees}{" "}
                          expérience(s) validée(s)).{" "}
                        </span>
                      )}
                      Vous pouvez maintenant soumettre votre tentative pour
                      calculer votre note globale.
                    </>
                  ) : (
                    "Vos résultats ont été enregistrés avec succès. Vous pouvez maintenant soumettre votre tentative pour obtenir votre note finale."
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSoumettre}
              disabled={submitting}
              className="btn btn-primary bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 font-semibold"
            >
              {submitting ? (
                <>
                  <i
                    className="fa-solid fa-spinner fa-spin mr-2"
                    aria-hidden="true"
                  />
                  Calcul...
                </>
              ) : (
                <>
                  <i
                    className="fa-solid fa-check-double mr-2"
                    aria-hidden="true"
                  />
                  Soumettre le TP
                </>
              )}
            </button>
          </div>

          {tentative.resultatSimulation?.parties &&
            Object.keys(tentative.resultatSimulation.parties).length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-emerald-200 grid gap-2 sm:grid-cols-3">
                {Object.entries(tentative.resultatSimulation.parties).map(
                  ([k, p], idx) => (
                    <div
                      key={k}
                      className="flex items-center justify-between rounded-xl bg-white/90 p-2.5 text-xs border border-emerald-100 shadow-xs"
                    >
                      <div className="flex items-center gap-1.5 truncate mr-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-[9px] font-bold">
                          {idx + 1}
                        </span>
                        <span
                          className="font-medium text-slate-800 truncate"
                          title={p.label || k}
                        >
                          {p.label || k}
                        </span>
                      </div>
                      <span className="font-bold text-emerald-700 font-mono shrink-0">
                        {p.score} / 20
                      </span>
                    </div>
                  ),
                )}
              </div>
            )}
        </div>
      )}

      <div className="mt-6 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-lg font-semibold text-slate-900">
              Matériel et réactifs
            </h2>
            {selectionConfirmee && enCours && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <i
                  className="fa-solid fa-lock text-[10px]"
                  aria-hidden="true"
                />
                Sélection confirmée
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {selectionConfirmee
              ? "Votre sélection est enregistrée. Seuls ces éléments sont présents dans le laboratoire virtuel."
              : "Le choix du matériel et des réactifs se fait maintenant directement dans le laboratoire virtuel."}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Équipements
              </p>
              <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
                {equipements.map((eq) => (
                  <label
                    key={eq.id}
                    className={`flex items-center gap-2 text-sm ${selectionConfirmee || !enCours ? "text-slate-400 cursor-not-allowed" : "text-slate-700"}`}
                  >
                    <input
                      type="checkbox"
                      disabled={!enCours || selectionConfirmee}
                      checked={equipementsChoisis.includes(eq.id)}
                      onChange={() =>
                        toggle(
                          equipementsChoisis,
                          setEquipementsChoisis,
                          eq.id,
                          "equipement",
                        )
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500 disabled:cursor-not-allowed"
                    />
                    {eq.nom}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Réactifs
              </p>
              <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
                {reactifs.map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-center gap-2 text-sm ${selectionConfirmee || !enCours ? "text-slate-400 cursor-not-allowed" : "text-slate-700"}`}
                  >
                    <input
                      type="checkbox"
                      disabled={!enCours || selectionConfirmee}
                      checked={reactifsChoisis.includes(r.id)}
                      onChange={() =>
                        toggle(
                          reactifsChoisis,
                          setReactifsChoisis,
                          r.id,
                          "reactif",
                        )
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500 disabled:cursor-not-allowed"
                    />
                    {r.nom}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {enCours && !selectionConfirmee && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm text-amber-800">
                <i
                  className="fa-solid fa-triangle-exclamation mr-1.5"
                  aria-hidden="true"
                />
                Vous pouvez aussi confirmer votre sélection ici, ou la faire
                directement dans le laboratoire.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (
                    equipementsChoisis.length === 0 &&
                    reactifsChoisis.length === 0
                  ) {
                    setActionError(
                      "Vous devez sélectionner au moins un équipement ou un réactif avant de confirmer.",
                    );
                    return;
                  }
                  setActionError("");
                  setShowConfirmModal(true);
                }}
                className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-brand-700 hover:bg-brand-800 px-4 py-2 text-sm font-semibold text-white transition-colors"
              >
                <i className="fa-solid fa-check" aria-hidden="true" />
                Confirmer la sélection
              </button>
            </div>
          )}

          {!enCours &&
            (equipementsChoisis.length > 0 || reactifsChoisis.length > 0) && (
              <p className="mt-3 text-xs text-slate-400">
                <i className="fa-solid fa-lock mr-1" aria-hidden="true" />
                Choix enregistré, tentative terminée
              </p>
            )}
        </div>

        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
              <div className="border-b border-slate-200 p-5">
                <h3 className="text-base font-semibold text-slate-900">
                  Confirmer votre sélection
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Une fois confirmée, la sélection sera{" "}
                  <strong>verrouillée</strong> et seuls ces éléments
                  apparaîtront dans le simulateur 3D.
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto p-5 space-y-4">
                {equipementsChoisis.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Équipements sélectionnés ({equipementsChoisis.length})
                    </p>
                    <ul className="space-y-1">
                      {equipements
                        .filter((e) => equipementsChoisis.includes(e.id))
                        .map((e) => (
                          <li
                            key={e.id}
                            className="flex items-center gap-2 text-sm text-slate-700"
                          >
                            <i
                              className="fa-solid fa-circle-check text-emerald-500 text-xs"
                              aria-hidden="true"
                            />
                            {e.nom}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
                {reactifsChoisis.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Réactifs sélectionnés ({reactifsChoisis.length})
                    </p>
                    <ul className="space-y-1">
                      {reactifs
                        .filter((r) => reactifsChoisis.includes(r.id))
                        .map((r) => (
                          <li
                            key={r.id}
                            className="flex items-center gap-2 text-sm text-slate-700"
                          >
                            <i
                              className="fa-solid fa-circle-check text-emerald-500 text-xs"
                              aria-hidden="true"
                            />
                            {r.nom}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-200 p-4">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectionConfirmee(true);
                    setShowConfirmModal(false);
                  }}
                  className="rounded-lg bg-brand-700 hover:bg-brand-800 px-4 py-2 text-sm font-semibold text-white"
                >
                  <i className="fa-solid fa-lock mr-1.5" aria-hidden="true" />
                  Confirmer et verrouiller
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold text-slate-900">
            Protocole expérimental
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ajoutez les actions dans l'ordre où vous les réalisez. Une fois
            ajoutée, une action ne peut plus être retirée — comme en laboratoire
            réel.
          </p>

          <ol className="mt-4 space-y-2">
            {(tentative.manipulations ?? []).map((m, index) => (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="flex-1 text-sm text-slate-800">
                  {m.typeAction}
                </span>
              </li>
            ))}
            {(tentative.manipulations ?? []).length === 0 && (
              <p className="text-sm text-slate-500">
                Aucune action enregistrée pour l'instant.
              </p>
            )}
          </ol>

          {enCours && (
            <div className="mt-4 flex flex-wrap gap-2">
              <select
                value={nouvelleAction}
                onChange={(e) => setNouvelleAction(e.target.value)}
                className="input flex-1"
              >
                <option value="">Choisir la prochaine action…</option>
                {actionsRestantes.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddAction}
                disabled={!nouvelleAction || addingAction}
                className="btn btn-outline btn-sm"
              >
                {addingAction ? (
                  <i
                    className="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                )}
                Ajouter
              </button>
            </div>
          )}
        </div>

        {enCours && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSoumettre}
              disabled={submitting}
              className={`btn ${
                tentative?.simulationComplete
                  ? "btn-primary bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm"
                  : "btn-outline border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              {submitting ? (
                <>
                  <i
                    className="fa-solid fa-spinner fa-spin mr-2"
                    aria-hidden="true"
                  />
                  Calcul de la note...
                </>
              ) : (
                <>
                  <i
                    className="fa-solid fa-check-double mr-2"
                    aria-hidden="true"
                  />
                  Terminer et soumettre la tentative
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate(`/laboratoire/simulation/${tentativeId}`)}
              className="btn btn-outline border-brand-300 hover:bg-brand-50 text-brand-800"
            >
              <i className="fa-solid fa-flask mr-2" aria-hidden="true" />
              {tentative?.simulationComplete
                ? "Rouvrir le laboratoire virtuel"
                : "Aller au laboratoire virtuel"}
            </button>
          </div>
        )}

        {!enCours && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="btn btn-outline border-slate-300 hover:border-brand-600 hover:bg-brand-50 text-slate-800 text-sm font-semibold flex items-center gap-2"
            >
              <i
                className="fa-solid fa-file-pdf text-rose-600 text-base"
                aria-hidden="true"
              />
              Télécharger le compte-rendu officiel (PDF)
            </button>
            <Link to="/laboratoire" className="btn btn-outline">
              Retour au laboratoire
            </Link>
          </div>
        )}
      </div>

      <CompteRenduModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        tentative={tentative}
        user={user}
        detail={detailNotation}
      />
    </div>
  );
}

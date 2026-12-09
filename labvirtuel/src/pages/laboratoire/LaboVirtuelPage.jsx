import { Link, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import ChemLab from "../../components/ChemLab";
import {
  getTentativeById,
  enregistrerResultatSimulation,
  choisirElements,
} from "../../services/tentativeService";
import { getAllEquipements } from "../../services/equipementService";
import { getAllReactifs } from "../../services/reactifService";
import {
  getChemLabGroupKey,
  getDefaultVariant,
  getGroupVariants,
} from "../../data/tpData";

// Mapping nom de réactif (base de données) → clé REAGENTS (tpData.js)
function matchReagentKey(nom) {
  if (!nom) return null;
  const n = nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  if (n.includes("chlorhydrique") || n.includes("hcl")) return "hcl";
  if (n.includes("sulfurique") || n.includes("h2so4")) return "h2so4";
  if (n.includes("phosphorique") || n.includes("h3po4")) return "h3po4";
  if (n.includes("acetique") || n.includes("acetate") || n.includes("ch3cooh"))
    return "ch3cooh";
  if (n.includes("soude") || n.includes("naoh")) return "naoh";
  if (n.includes("ammoniac") || n.includes("nh3")) return "nh3";
  if (n.includes("permanganate") || n.includes("kmno4")) return "kmno4";
  if (
    (n.includes("mohr") || n.includes("fer") || n.includes("fe2")) &&
    !n.includes("sulfure")
  )
    return "fe2";
  if (n.includes("bichromate") || n.includes("k2cr2o7")) return "k2cr2o7";
  if (n.includes("thiosulfate") || n.includes("na2s2o3")) return "na2s2o3";
  if (n.includes("sulfure de sodium") || n.includes("na2s")) return "na2s";
  if (n.includes("hypochlorite") || n.includes("javel") || n.includes("naocl"))
    return "naocl";
  if (n.includes("iodure") || n.includes("ki")) return "ki";
  if (n.includes("iode") || n.includes("i2")) return "i2";
  if (
    n.includes("benzoique") ||
    n.includes("benzoic") ||
    n.includes("acide benzoique")
  )
    return "acideBenzoique";
  if (n.includes("ether") || n.includes("diethylique")) return "ether";
  if (
    n.includes("phenolphthaleine") ||
    n.includes("phenolphtaleine") ||
    n.includes("phe")
  )
    return "phe";
  if (n.includes("bromothymol") || n.includes("bbt")) return "bbt";
  if (
    n.includes("heliantine") ||
    n.includes("methylorange") ||
    n.includes("methyl orange")
  )
    return "hel";
  if (n.includes("amidon")) return "amidon";
  if (n.includes("diphenylamine") || n.includes("diphenyl"))
    return "diphenylamine";
  return null;
}

export default function LaboVirtuelPage() {
  const { tentativeId } = useParams();
  const navigate = useNavigate();

  // Choix fait dans le labo (ids de la base de données)
  const [equipements, setEquipements] = useState([]);
  const [reactifs, setReactifs] = useState([]);
  const [pickedE, setPickedE] = useState([]);
  const [pickedR, setPickedR] = useState([]);
  const [phase, setPhase] = useState(null); // 'intro' | 'prepare' | 'lab'
  const [prepError, setPrepError] = useState("");
  const [prepSaving, setPrepSaving] = useState(false);

  const selectedReagentKeys = useMemo(() => {
    const keys = reactifs
      .filter((r) => pickedR.includes(r.id))
      .map((r) => matchReagentKey(r.nom))
      .filter(Boolean);
    return keys.length > 0 ? keys : null;
  }, [reactifs, pickedR]);

  const selectedEquipmentNames = useMemo(() => {
    const names = equipements
      .filter((e) => pickedE.includes(e.id))
      .map((e) => e.nom?.toLowerCase() ?? "");
    return names.length > 0 ? names : null;
  }, [equipements, pickedE]);

  const toggleId = (list, setList, id) =>
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const [tentative, setTentative] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [savingResult, setSavingResult] = useState(false);
  const [partiesResults, setPartiesResults] = useState({});
  const [stepModal, setStepModal] = useState(null);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);

  useEffect(() => {
    const loadTentative = async () => {
      if (!tentativeId) {
        setLoading(false);
        return;
      }

      try {
        const [tentativeData, eqs, reacRes] = await Promise.all([
          getTentativeById(tentativeId),
          getAllEquipements(),
          getAllReactifs({ limit: 100 }),
        ]);
        setTentative(tentativeData);
        setEquipements(eqs);
        setReactifs(reacRes.reactifs);

        const e = tentativeData.equipementsChoisis?.map((x) => x.id) ?? [];
        const r = tentativeData.reactifsChoisis?.map((x) => x.id) ?? [];
        setPickedE(e);
        setPickedR(r);
        // Choix déjà fait : on entre directement dans le labo
        setPhase(e.length > 0 || r.length > 0 ? "lab" : "intro");

        if (tentativeData?.resultatSimulation?.parties) {
          setPartiesResults(tentativeData.resultatSimulation.parties);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadTentative();
  }, [tentativeId]);

  const startLab = async () => {
    if (pickedE.length === 0 || pickedR.length === 0) {
      setPrepError("Choisissez au moins un équipement et un réactif.");
      return;
    }
    setPrepSaving(true);
    setPrepError("");
    try {
      await choisirElements(tentativeId, {
        equipementIds: pickedE,
        reactifIds: pickedR,
      });
      setPhase("lab");
    } catch (err) {
      setPrepError(err.message);
    } finally {
      setPrepSaving(false);
    }
  };

  const chemLabGroupKey = tentative?.tp?.titre
    ? getChemLabGroupKey(tentative.tp.titre)
    : null;
  const currentVariants = useMemo(() => {
    return chemLabGroupKey ? getGroupVariants(chemLabGroupKey) : [];
  }, [chemLabGroupKey]);

  const defaultVar = chemLabGroupKey
    ? getDefaultVariant(chemLabGroupKey)
    : "tp1_hcl";
  const chemLabTPKey = selectedVariant || defaultVar;
  const isMultiPart = currentVariants.length > 1;

  // Note générale : les expériences non effectuées valent 0/20
  const {
    noteGenerale,
    avgPrecision,
    completedCount,
    totalCount,
    isAllCompleted,
  } = useMemo(() => {
    const total = currentVariants.length || 1;
    const completedKeys = Object.keys(partiesResults);
    const count = completedKeys.filter(
      (k) => partiesResults[k] && !partiesResults[k].nonEffectuee,
    ).length;

    const sumScore = currentVariants.reduce((acc, v) => {
      const part = partiesResults[v.key];
      if (part && typeof part.score === "number" && !part.nonEffectuee) {
        return acc + part.score;
      }
      return acc;
    }, 0);

    const sumPrec = completedKeys.reduce((acc, k) => {
      const p = partiesResults[k];
      return acc + (p && !p.nonEffectuee ? (p.precision ?? 0) : 0);
    }, 0);

    const avgScore = Number((sumScore / total).toFixed(2));
    const avgPrec = count > 0 ? Number((sumPrec / count).toFixed(1)) : 0;

    return {
      noteGenerale: avgScore,
      avgPrecision: avgPrec,
      completedCount: count,
      totalCount: total,
      isAllCompleted: count >= total,
    };
  }, [currentVariants, partiesResults]);

  const backToTentative = () =>
    navigate(`/laboratoire/tentative/${tentativeId}`, {
      state: { fromLab: true },
    });

  // Sauvegarde globale et redirection
  const handleFinalSubmit = async () => {
    if (!tentativeId) return;

    if (completedCount < totalCount) {
      const msg =
        completedCount === 0
          ? "Attention : vous n'avez effectué aucune manipulation dans le laboratoire virtuel. Une note de 0/20 sera accordée pour la simulation. Souhaitez-vous continuer ?"
          : `Attention : vous avez réalisé ${completedCount} sur ${totalCount} expérience(s). Les expériences non effectuées recevront la note de 0/20, ce qui donne une note générale de ${noteGenerale}/20 pour la simulation. Souhaitez-vous continuer ?`;
      if (!window.confirm(msg)) return;
    }

    setSavingResult(true);
    try {
      const fullParties = {};
      currentVariants.forEach((v) => {
        if (partiesResults[v.key] && !partiesResults[v.key].nonEffectuee) {
          fullParties[v.key] = partiesResults[v.key];
        } else {
          fullParties[v.key] = {
            label: v.label,
            score: 0,
            precision: 0,
            essais: [],
            nonEffectuee: true,
            date: new Date().toISOString(),
          };
        }
      });

      const keys = Object.keys(fullParties);
      const allEssais = keys.flatMap((k) =>
        (fullParties[k]?.essais || []).map((e) => ({ ...e, partie: k })),
      );

      const payload = {
        score: noteGenerale,
        precision: avgPrecision || 0,
        essais: allEssais,
        volumeMoyen:
          completedCount > 0
            ? keys.reduce((s, k) => s + (fullParties[k]?.volumeMoyen || 0), 0) /
              completedCount
            : 0,
        volumeTheorique:
          keys.length > 0 ? fullParties[keys[0]]?.volumeTheorique || 0 : 0,
        parties: fullParties,
        nombrePartiesRealisees: completedCount,
        nombrePartiesTotal: currentVariants.length,
      };

      await enregistrerResultatSimulation(tentativeId, payload);
      backToTentative();
    } catch (err) {
      setError(err.message);
      setSavingResult(false);
    }
  };

  // Enregistrement d'une expérience terminée
  const handleSaveSimulationResult = async (resultatPartie) => {
    if (!tentativeId) return;
    const currentKey = chemLabTPKey;
    const variantInfo = currentVariants.find((v) => v.key === currentKey);
    const label = variantInfo?.label || resultatPartie.label || currentKey;

    const updatedParties = {
      ...partiesResults,
      [currentKey]: {
        ...resultatPartie,
        label,
        nonEffectuee: false,
        date: new Date().toISOString(),
      },
    };
    setPartiesResults(updatedParties);

    const total = currentVariants.length || 1;
    const sum = currentVariants.reduce((acc, v) => {
      const part = updatedParties[v.key];
      return (
        acc +
        (part && typeof part.score === "number" && !part.nonEffectuee
          ? part.score
          : 0)
      );
    }, 0);
    const avgScore = Number((sum / total).toFixed(2));
    const completedNow = currentVariants.filter(
      (v) => updatedParties[v.key] && !updatedParties[v.key].nonEffectuee,
    ).length;

    // Sauvegarde intermédiaire silencieuse
    try {
      await enregistrerResultatSimulation(tentativeId, {
        score: avgScore,
        precision: resultatPartie.precision || 0,
        essais: resultatPartie.essais || [],
        parties: updatedParties,
        nombrePartiesRealisees: completedNow,
        nombrePartiesTotal: currentVariants.length,
      });
    } catch (e) {
      console.warn("Sauvegarde intermédiaire:", e);
    }

    if (isMultiPart) {
      const currentIdx = currentVariants.findIndex((v) => v.key === currentKey);
      const nextVariant =
        currentVariants.find(
          (v, idx) =>
            idx > currentIdx &&
            (!updatedParties[v.key] || updatedParties[v.key].nonEffectuee),
        ) ||
        currentVariants.find(
          (v) => !updatedParties[v.key] || updatedParties[v.key].nonEffectuee,
        );

      setStepModal({
        currentKey,
        currentLabel: label,
        scorePartie: resultatPartie.score,
        precision: resultatPartie.precision,
        noteGenerale: avgScore,
        partiesFaites: completedNow,
        partiesTotal: currentVariants.length,
        nextKey: nextVariant ? nextVariant.key : null,
        nextLabel: nextVariant ? nextVariant.label : null,
        isAllDone: completedNow >= currentVariants.length,
      });
    } else {
      backToTentative();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <i
            className="fa-solid fa-spinner fa-spin text-3xl mb-3 text-emerald-400"
            aria-hidden="true"
          />
          <p className="text-slate-300">Chargement du laboratoire virtuel...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="rounded-2xl border border-red-500/30 bg-slate-800 p-6 text-center text-red-400 max-w-md">
          <i
            className="fa-solid fa-triangle-exclamation text-3xl mb-3"
            aria-hidden="true"
          />
          <p className="font-semibold">{error}</p>
          <button
            onClick={backToTentative}
            className="mt-4 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm"
          >
            Retourner à la tentative
          </button>
        </div>
      </div>
    );
  }

  if (!tentativeId || !tentative?.tp) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <i
            className="fa-solid fa-flask text-4xl mb-4 text-emerald-400"
            aria-hidden="true"
          />
          <h2 className="text-xl font-semibold mb-2">Aucun TP sélectionné</h2>
          <p className="text-slate-400 mb-4">
            Veuillez sélectionner un TP depuis la page du laboratoire
          </p>
          <Link
            to="/laboratoire"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
          >
            <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
            Retour au laboratoire
          </Link>
        </div>
      </div>
    );
  }

  // Écran de description puis de préparation de la paillasse
  if (phase !== "lab") {
    return (
      <div className="min-h-screen bg-slate-950 text-white px-4 py-8 flex items-center justify-center">
        <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
          <Link
            to="/laboratoire"
            className="text-xs font-semibold text-slate-400 hover:text-white"
          >
            <i className="fa-solid fa-arrow-left mr-1" aria-hidden="true" />{" "}
            Retour aux TP
          </Link>

          {phase === "intro" ? (
            <>
              <h1 className="mt-4 text-2xl font-bold">{tentative.tp.titre}</h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {tentative.tp.description}
              </p>
              {isMultiPart && (
                <p className="mt-4 text-xs text-slate-400">
                  Ce TP comporte {currentVariants.length} expériences :{" "}
                  {currentVariants.map((v) => v.label).join(" · ")}
                </p>
              )}
              <button
                type="button"
                onClick={() => setPhase("prepare")}
                className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold hover:bg-emerald-500"
              >
                <i className="fa-solid fa-flask mr-2" aria-hidden="true" />
                Entrer dans le laboratoire
              </button>
            </>
          ) : (
            <>
              <h2 className="mt-4 text-xl font-bold">
                Préparez votre paillasse
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Cochez le matériel et les réactifs nécessaires à cette
                manipulation. Certains éléments ne servent pas : votre choix est
                noté.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Matériel
                  </p>
                  <div className="grid max-h-72 gap-1.5 overflow-y-auto rounded-xl border border-slate-700 p-3">
                    {equipements.map((eq) => (
                      <label
                        key={eq.id}
                        className="flex items-center gap-2 text-sm text-slate-200"
                      >
                        <input
                          type="checkbox"
                          checked={pickedE.includes(eq.id)}
                          onChange={() => toggleId(pickedE, setPickedE, eq.id)}
                        />
                        {eq.nom}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Réactifs
                  </p>
                  <div className="grid max-h-72 gap-1.5 overflow-y-auto rounded-xl border border-slate-700 p-3">
                    {reactifs.map((r) => (
                      <label
                        key={r.id}
                        className="flex items-center gap-2 text-sm text-slate-200"
                      >
                        <input
                          type="checkbox"
                          checked={pickedR.includes(r.id)}
                          onChange={() => toggleId(pickedR, setPickedR, r.id)}
                        />
                        {r.nom}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {prepError && (
                <p className="mt-4 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
                  {prepError}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setPhase("intro")}
                  className="rounded-xl border border-slate-600 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Retour
                </button>
                <button
                  type="button"
                  onClick={startLab}
                  disabled={prepSaving}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold hover:bg-emerald-500 disabled:opacity-50"
                >
                  {prepSaving ? "Enregistrement…" : "Commencer la manipulation"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Barre de navigation supérieure */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur z-20">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to={`/laboratoire/tentative/${tentativeId}`}
              state={{ fromLab: true }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <i
                className="fa-solid fa-arrow-left text-[11px]"
                aria-hidden="true"
              />
              <span>Quitter</span>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {chemLabGroupKey?.toUpperCase() || "TP"}
                </span>
                <h1 className="text-sm font-semibold text-white tracking-wide truncate max-w-[280px] sm:max-w-md">
                  {tentative.tp?.titre}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {isMultiPart && (
              <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 rounded-xl px-3 py-1.5 text-xs">
                <div className="flex flex-col text-right">
                  <span className="text-[11px] text-slate-400">
                    Expériences :{" "}
                    <b className="text-white">
                      {completedCount}/{totalCount}
                    </b>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Note générale :{" "}
                    <b
                      className={
                        noteGenerale >= 10
                          ? "text-emerald-400 font-bold"
                          : "text-amber-400 font-bold"
                      }
                    >
                      {noteGenerale} / 20
                    </b>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSummaryModalOpen(true)}
                  className="p-1 text-slate-400 hover:text-emerald-400 transition-colors"
                  title="Voir le récapitulatif des expériences"
                >
                  <i
                    className="fa-solid fa-circle-info text-sm"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={savingResult}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-md disabled:opacity-50 ${
                isAllCompleted
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white ring-2 ring-emerald-400/40 shadow-emerald-900/40 animate-pulse"
                  : completedCount > 0
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
              }`}
              title={
                completedCount === 0
                  ? "Aucune manipulation : note de 0/20 attribuée"
                  : "Soumettre la simulation"
              }
            >
              {savingResult ? (
                <>
                  <i
                    className="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                  />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <i
                    className="fa-solid fa-check-double text-xs"
                    aria-hidden="true"
                  />
                  <span>
                    {isAllCompleted
                      ? "Terminer & Soumettre le TP"
                      : completedCount > 0
                        ? `Soumettre (${completedCount}/${totalCount} · ${noteGenerale}/20)`
                        : "Soumettre sans manipulation (0/20)"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stepper des expériences (TP multi-parties) */}
        {isMultiPart && (
          <div className="bg-slate-900/95 border-t border-slate-800/80 px-4 py-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
                Expériences du TP :
              </span>
              {currentVariants.map((variant, index) => {
                const isSelected = chemLabTPKey === variant.key;
                const part = partiesResults[variant.key];
                const isDone = Boolean(part && !part.nonEffectuee);
                const score = isDone ? part.score : 0;

                return (
                  <button
                    key={variant.key}
                    type="button"
                    onClick={() => setSelectedVariant(variant.key)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
                      isSelected
                        ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/40 font-semibold"
                        : isDone
                          ? "bg-slate-800/90 border border-emerald-500/40 text-emerald-300 hover:bg-slate-800"
                          : "bg-slate-800/50 border border-slate-700/60 text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        isSelected
                          ? "bg-white text-emerald-800"
                          : isDone
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {isDone ? "✓" : index + 1}
                    </span>
                    <span className="truncate max-w-[190px]">
                      {variant.label}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        isDone
                          ? "bg-black/20 text-emerald-300"
                          : "bg-black/30 text-amber-400/90"
                      }`}
                    >
                      {score}/20
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Zone du simulateur 3D */}
      <main className="flex-1 relative overflow-hidden">
        <ChemLab
          key={chemLabTPKey}
          tentativeId={tentativeId}
          tpKey={chemLabTPKey}
          onSaveResult={handleSaveSimulationResult}
          selectedReagentKeys={selectedReagentKeys}
          selectedEquipmentNames={selectedEquipmentNames}
        />
      </main>

      {/* Modal de transition après chaque expérience validée */}
      {stepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 text-white shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <i
                  className="fa-solid fa-flask-vial text-xl"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Expérience validée !
                </h3>
                <p className="text-xs text-slate-400">
                  {stepModal.currentLabel}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Score de cette partie
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-400">
                  {stepModal.scorePartie}
                  <span className="text-sm font-normal text-slate-400">
                    /20
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Note générale (parties non faites = 0)
                </p>
                <p className="mt-1 text-2xl font-bold text-blue-400">
                  {stepModal.noteGenerale}
                  <span className="text-sm font-normal text-slate-400">
                    /20
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-800/50 border border-slate-700/40 p-3">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">
                  Progression de la simulation
                </span>
                <span className="font-bold text-emerald-400">
                  {stepModal.partiesFaites} sur {stepModal.partiesTotal}{" "}
                  expériences terminées
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{
                    width: `${(stepModal.partiesFaites / stepModal.partiesTotal) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              {!stepModal.isAllDone && stepModal.nextKey ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVariant(stepModal.nextKey);
                      setStepModal(null);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 text-xs shadow-lg shadow-emerald-900/30 transition-all"
                  >
                    <span>Passer à l'expérience suivante</span>
                    <i
                      className="fa-solid fa-arrow-right text-xs"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepModal(null)}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-2.5 px-3 border border-slate-700"
                  >
                    Rester ici
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setStepModal(null);
                    handleFinalSubmit();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 text-sm shadow-lg shadow-emerald-900/40"
                >
                  <i
                    className="fa-solid fa-check-double mr-1"
                    aria-hidden="true"
                  />
                  <span>
                    Toutes les expériences sont terminées ! Soumettre le TP
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal récapitulatif */}
      {summaryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <i
                  className="fa-solid fa-list-check text-emerald-400"
                  aria-hidden="true"
                />
                Récapitulatif des expériences du TP
              </h3>
              <button
                type="button"
                onClick={() => setSummaryModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <i className="fa-solid fa-xmark text-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {currentVariants.map((v, i) => {
                const part = partiesResults[v.key];
                const done = Boolean(part && !part.nonEffectuee);
                return (
                  <div
                    key={v.key}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      done
                        ? "bg-slate-800/80 border-emerald-500/30"
                        : "bg-slate-800/30 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          done
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {done ? "✓" : i + 1}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {v.label}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {done
                            ? `Précision : ${Math.round(part.precision)}%`
                            : "Non effectuée (note : 0/20)"}
                        </p>
                      </div>
                    </div>
                    {done ? (
                      <span className="text-sm font-bold text-emerald-400 font-mono">
                        {part.score} / 20
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-400/90 font-mono">
                          0 / 20
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVariant(v.key);
                            setSummaryModalOpen(false);
                          }}
                          className="text-xs text-blue-400 hover:text-blue-300 underline font-medium"
                        >
                          Faire
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 p-4 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">
                  Note générale calculée :
                </p>
                <p className="text-xl font-bold text-emerald-400">
                  {noteGenerale} / 20
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSummaryModalOpen(false);
                  handleFinalSubmit();
                }}
                className="btn btn-primary bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2"
              >
                Soumettre ({noteGenerale}/20)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

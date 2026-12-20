/* Data Lab · Matrice de confusion : valeurs modifiables et indicateurs calculés avec leur formule. */
(() => {
  const { T, L3, fmt, el, button } = DL, esc = window.APP.esc;
  const PRESETS = [
    { t: T('Équilibré', 'Balanced', 'متوازن'), v: { tp: 80, fn: 20, fp: 15, tn: 85 } },
    { t: T('Classe rare (fraude)', 'Rare class (fraud)', 'فئة نادرة (احتيال)'), v: { tp: 8, fn: 12, fp: 30, tn: 950 } },
    { t: T('Tout « négatif »', 'Always "negative"', 'دائمًا «سلبي»'), v: { tp: 0, fn: 20, fp: 0, tn: 980 } },
  ];
  DL.register({
    id: 'confusion',
    explain: T(
      `<p>La <b>matrice de confusion</b> compare les prédictions d'un classifieur binaire aux vraies classes :</p>
       <ul><li><b>VP</b> (vrais positifs) : positif prédit et réel ; <b>FN</b> (faux négatifs) : positif réel manqué ;</li><li><b>FP</b> (faux positifs) : fausse alerte ; <b>VN</b> (vrais négatifs) : négatif bien reconnu.</li></ul>
       <p>Chaque indicateur répond à une question différente : la <b>précision</b> (« quand le modèle dit positif, a-t-il raison ? »), le <b>rappel</b> (« quelle part des vrais positifs trouve-t-il ? »), la <b>spécificité</b> (même chose pour les négatifs), le <b>F1</b> (moyenne harmonique précision/rappel).</p>
       <p>Essayez le cas « Tout négatif » : l'<b>exactitude</b> atteint 98 % alors que le modèle ne détecte aucun positif. Sur des classes déséquilibrées, l'exactitude seule est trompeuse.</p>`,
      `<p>The <b>confusion matrix</b> compares a binary classifier's predictions with the true classes:</p>
       <ul><li><b>TP</b> (true positives): predicted and actually positive; <b>FN</b> (false negatives): missed positive;</li><li><b>FP</b> (false positives): false alarm; <b>TN</b> (true negatives): correctly recognised negative.</li></ul>
       <p>Each metric answers a different question: <b>precision</b> ("when the model says positive, is it right?"), <b>recall</b> ("what share of real positives does it find?"), <b>specificity</b> (the same for negatives), <b>F1</b> (harmonic mean of precision and recall).</p>
       <p>Try "Always negative": <b>accuracy</b> reaches 98% while the model detects no positive at all. With imbalanced classes, accuracy alone is misleading.</p>`,
      `<p>تقارن <b>مصفوفة الالتباس</b> تنبؤات مصنّف ثنائي بالفئات الحقيقية:</p>
       <ul><li><b>TP</b> (إيجابيات صحيحة): متوقَّع وحقيقي إيجابي؛ <b>FN</b> (سلبيات خاطئة): إيجابي فائت؛</li><li><b>FP</b> (إيجابيات خاطئة): إنذار كاذب؛ <b>TN</b> (سلبيات صحيحة): سلبي مُتعرَّف عليه.</li></ul>
       <p>يجيب كل مؤشر عن سؤال مختلف: <b>الدقة</b> («حين يقول النموذج إيجابي، هل يصيب؟»)، <b>الاستدعاء</b> («أي نسبة من الإيجابيات الحقيقية يجد؟»)، <b>النوعية</b> (الشيء نفسه للسلبيات)، و<b>F1</b> (المتوسط التوافقي للدقة والاستدعاء).</p>
       <p>جرّب «دائمًا سلبي»: تبلغ <b>الصحة</b> 98٪ بينما لا يكتشف النموذج أي إيجابي. مع فئات غير متوازنة تكون الصحة وحدها مضلِّلة.</p>`),
    pseudo: T(
`exactitude  = (VP + VN) / (VP + VN + FP + FN)
précision   = VP / (VP + FP)
rappel      = VP / (VP + FN)        // sensibilité
spécificité = VN / (VN + FP)
F1          = 2 · précision · rappel / (précision + rappel)`,
`accuracy    = (TP + TN) / (TP + TN + FP + FN)
precision   = TP / (TP + FP)
recall      = TP / (TP + FN)        // sensitivity
specificity = TN / (TN + FP)
F1          = 2 · precision · recall / (precision + recall)`,
`الصحة      = (TP + TN) / (TP + TN + FP + FN)
الدقة       = TP / (TP + FP)
الاستدعاء   = TP / (TP + FN)        // الحساسية
النوعية     = TN / (TN + FP)
F1          = 2 · الدقة · الاستدعاء / (الدقة + الاستدعاء)`),
    python:
`from sklearn.metrics import confusion_matrix, classification_report
import numpy as np

# 80 VP, 20 FN, 15 FP, 85 VN
y_true = np.array([1] * 100 + [0] * 100)
y_pred = np.array([1] * 80 + [0] * 20 + [1] * 15 + [0] * 85)

tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
print("VP", tp, "FN", fn, "FP", fp, "VN", tn)
print("spécificité", round(tn / (tn + fp), 3))
print(classification_report(y_true, y_pred, digits=3))`,

    init(ctx) {
      ctx.anim(false);
      let v = { ...PRESETS[0].v };
      const wrap = el('div', { class: 'cm' }); ctx.stage.appendChild(wrap);
      const acts = el('div', { class: 'dl-acts' }); ctx.ctl.appendChild(acts);
      const pb = PRESETS.map(p => button(acts, p.t, () => { v = { ...p.v }; render(); }));
      pb.forEach(b => ctx.relabel(b.relabel));
      const LBL = { tp: T('VP', 'TP', 'TP'), fn: T('FN', 'FN', 'FN'), fp: T('FP', 'FP', 'FP'), tn: T('VN', 'TN', 'TN') };
      const cell = (k, cls) => `<label class="cm-c ${cls}"><span>${esc(L3(LBL[k]))}</span><input type="number" min="0" max="100000" step="1" inputmode="numeric" data-k="${k}" value="${v[k]}" aria-label="${esc(L3(LBL[k]))}"></label>`;
      const pct = x => Number.isFinite(x) ? fmt(x * 100, 1) + ' %' : L3(T('indéfini', 'undefined', 'غير معرّف'));
      function render() {
        const { tp, fn, fp, tn } = v, n = tp + fn + fp + tn;
        const m = [
          { k: T('Exactitude', 'Accuracy', 'الصحة'), f: `(${tp} + ${tn}) / ${n}`, g: 'acc', x: (tp + tn) / n },
          { k: T('Précision', 'Precision', 'الدقة'), f: `${tp} / (${tp} + ${fp})`, x: tp / (tp + fp) },
          { k: T('Rappel', 'Recall', 'الاستدعاء'), f: `${tp} / (${tp} + ${fn})`, x: tp / (tp + fn) },
          { k: T('Spécificité', 'Specificity', 'النوعية'), f: `${tn} / (${tn} + ${fp})`, x: tn / (tn + fp) },
        ];
        const P = m[1].x, R = m[2].x; m.push({ k: T('F1', 'F1', 'F1'), f: `2 · ${fmt(P, 3)} · ${fmt(R, 3)} / (${fmt(P, 3)} + ${fmt(R, 3)})`, x: 2 * P * R / (P + R) });
        wrap.innerHTML = `<div class="cm-grid" dir="ltr"><span></span><b class="cm-h">${esc(L3(T('Prédit positif', 'Predicted positive', 'متوقَّع إيجابي')))}</b><b class="cm-h">${esc(L3(T('Prédit négatif', 'Predicted negative', 'متوقَّع سلبي')))}</b>
          <b class="cm-v">${esc(L3(T('Réel positif', 'Actual positive', 'إيجابي حقيقي')))}</b>${cell('tp', 'ok')}${cell('fn', 'ko')}
          <b class="cm-v">${esc(L3(T('Réel négatif', 'Actual negative', 'سلبي حقيقي')))}</b>${cell('fp', 'ko')}${cell('tn', 'ok')}</div>
          <div class="cm-m">${m.map(r => `<div class="cm-r"><div class="cm-t"><b>${esc(L3(r.k))}</b><span class="dl-formula">${esc(r.f)}</span><strong>${pct(r.x)}</strong></div><div class="cm-bar"><i style="width:${Number.isFinite(r.x) ? r.x * 100 : 0}%"></i></div></div>`).join('')}</div>`;
        ctx.kpi([{ k: T('Total', 'Total', 'المجموع'), v: String(n) }, { k: T('Positifs réels', 'Actual positives', 'إيجابيات حقيقية'), v: String(tp + fn) }, { k: T('Négatifs réels', 'Actual negatives', 'سلبيات حقيقية'), v: String(fp + tn) }, { k: T('Prévalence', 'Prevalence', 'الانتشار'), v: pct((tp + fn) / n) }]);
      }
      wrap.addEventListener('change', e => { const i = e.target.closest('input[data-k]'); if (!i) return; v[i.dataset.k] = Math.max(0, Math.min(100000, Math.round(+i.value || 0))); const k = i.dataset.k; render(); wrap.querySelector(`input[data-k=${k}]`)?.focus(); });
      render();
      return { step: () => false, reset: () => { v = { ...PRESETS[0].v }; render(); }, lang: render };
    }
  });
})();

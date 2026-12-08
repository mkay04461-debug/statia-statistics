(() => {
  const $ = (id) => document.getElementById(id);
  const input = $('imageInput'), dropzone = $('dropzone'), readBtn = $('readBtn');
  const previewWrap = $('imagePreviewWrap'), preview = $('imagePreview');
  let imageFile = null, ocrWorkerPromise = null;

  function setFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('Choisissez une image PNG, JPG ou WEBP.');
    if (file.size > 10 * 1024 * 1024) return alert('Cette image dépasse la limite de 10 Mo.');
    imageFile = file; preview.src = URL.createObjectURL(file);
    $('fileName').textContent = file.name || 'Image collée';
    $('fileSize').textContent = `${(file.size / 1024 / 1024).toFixed(2)} Mo`;
    previewWrap.classList.remove('hidden'); $('textEntry').classList.add('hidden');
    $('pasteBtn').classList.add('hidden'); readBtn.disabled = false;
    $('reviewPanel').classList.add('hidden'); $('results').classList.add('hidden');
  }
  input.addEventListener('change', () => setFile(input.files[0]));
  $('removeImage').addEventListener('click', () => {
    if (preview.src.startsWith('blob:')) URL.revokeObjectURL(preview.src);
    imageFile = null; input.value = ''; previewWrap.classList.add('hidden');
    $('pasteBtn').classList.remove('hidden'); readBtn.disabled = !$('textEntry').classList.contains('hidden') ? false : true;
  });
  ['dragenter','dragover'].forEach(e => dropzone.addEventListener(e, ev => { ev.preventDefault(); dropzone.classList.add('dragging'); }));
  ['dragleave','drop'].forEach(e => dropzone.addEventListener(e, ev => { ev.preventDefault(); dropzone.classList.remove('dragging'); }));
  dropzone.addEventListener('drop', ev => setFile(ev.dataTransfer.files[0]));
  document.addEventListener('paste', ev => {
    const file = [...(ev.clipboardData?.items || [])].find(x => x.type.startsWith('image/'))?.getAsFile();
    if (file) setFile(file);
  });
  $('pasteBtn').addEventListener('click', () => {
    $('textEntry').classList.remove('hidden'); $('exerciseText').focus(); readBtn.disabled = false;
    $('reviewPanel').classList.add('hidden'); $('results').classList.add('hidden');
  });

  async function loadOCR() {
    if (window.Tesseract) return window.Tesseract;
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    document.head.appendChild(script);
    await new Promise((resolve, reject) => { script.onload = resolve; script.onerror = () => reject(new Error('Impossible de charger le moteur OCR. Vérifiez votre connexion.')); });
    return window.Tesseract;
  }
  readBtn.addEventListener('click', async () => {
    $('results').classList.add('hidden'); $('reviewPanel').classList.add('hidden');
    if (!imageFile) {
      const text = $('exerciseText').value.trim();
      if (!text) { $('exerciseText').focus(); $('exerciseText').setCustomValidity('Écrivez ou collez d’abord votre exercice.'); $('exerciseText').reportValidity(); $('exerciseText').setCustomValidity(''); return; }
      $('recognizedText').value = text; $('ocrConfidence').textContent = 'Texte saisi par vous'; $('reviewPanel').classList.remove('hidden'); $('reviewPanel').scrollIntoView({behavior:'smooth',block:'center'}); return;
    }
    $('ocrStatus').classList.remove('hidden'); readBtn.disabled = true;
    $('ocrStatusText').textContent = 'Préparation de la lecture…';
    try {
      const Tesseract = await loadOCR();
      if (!ocrWorkerPromise) ocrWorkerPromise = Tesseract.createWorker('fra+eng', 1, { logger: m => { if (m.status === 'recognizing text') $('ocrStatusText').textContent = `Lecture de l’image… ${Math.round(m.progress * 100)} %`; } });
      const worker = await ocrWorkerPromise;
      const { data } = await worker.recognize(imageFile);
      $('recognizedText').value = data.text.trim();
      const confidence = Math.round(data.confidence || 0);
      $('ocrConfidence').textContent = `Confiance de lecture : ${confidence} % · Relisez les chiffres avant de continuer`;
      if (!data.text.trim()) $('recognizedText').placeholder = 'Aucun texte détecté. Vous pouvez saisir l’énoncé ici.';
      $('reviewPanel').classList.remove('hidden'); $('reviewPanel').scrollIntoView({behavior:'smooth',block:'center'});
    } catch (err) { alert(`${err.message || 'La lecture a échoué.'}\n\nVous pouvez saisir l’énoncé en cliquant sur « Écrivez votre exercice ».`); }
    finally { $('ocrStatus').classList.add('hidden'); readBtn.disabled = false; }
  });
  $('solveBtn').addEventListener('click', () => {
    const text = $('recognizedText').value.trim();
    if (!text) return $('recognizedText').focus();
    const result = solve(text);
    $('resultTitle').textContent = result.title;
    $('resultBody').innerHTML = result.html;
    $('results').classList.remove('hidden'); $('results').scrollIntoView({behavior:'smooth',block:'start'});
  });
  $('editExercise').addEventListener('click', () => { $('reviewPanel').scrollIntoView({behavior:'smooth',block:'center'}); $('recognizedText').focus(); });
  $('helpBtn').addEventListener('click', () => $('helpDialog').showModal());
  $('closeHelp').addEventListener('click', () => $('helpDialog').close());
  $('helpDialog').addEventListener('click', e => { if (e.target === $('helpDialog')) $('helpDialog').close(); });

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (n, d=4) => Number.isFinite(n) ? new Intl.NumberFormat('fr-FR',{maximumFractionDigits:d}).format(n) : 'non défini';
  const median = a => { const n=a.length,m=Math.floor(n/2); return n%2?a[m]:(a[m-1]+a[m])/2; };
  const quantile = (a,p) => { const pos=(a.length-1)*p,lo=Math.floor(pos),hi=Math.ceil(pos);return a[lo]+(a[hi]-a[lo])*(pos-lo); };
  const erf = x => { const sign=x<0?-1:1; x=Math.abs(x); const t=1/(1+.3275911*x); const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x); return sign*y; };
  const normalCdf = z => (1+erf(z/Math.SQRT2))/2;
  const normalInv = p => { const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],c=[-.00778489400243029,-.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],d=[.00778469570904146,.32246712907004,2.445134137143,3.75440866190742]; let q,r;if(p<.02425){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}if(p>1-.02425){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}q=p-.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); };
  const nums = s => (s.match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.'))).filter(Number.isFinite);
  const answer = (val, unit='') => `<div class="answer-box"><strong>${esc(val)}</strong><span>${esc(unit)}</span></div>`;
  const step = (title, formula, items=[]) => `<div class="result-block"><h3>${title}</h3>${formula?`<div class="formula">${formula}</div>`:''}${items.length?`<ol class="steps-list">${items.map(x=>`<li>${x}</li>`).join('')}</ol>`:''}</div>`;
  const warning = text => `<div class="notice">${text}</div>`;

  function solve(raw) {
    const s=raw.toLowerCase().replace(/\s+/g,' '), all=nums(raw);
    const has= (...words) => words.some(w=>s.includes(w));
    if (has('binomiale','binomial')) {
      const n=+(s.match(/(?:n\s*=|de\s+taille\s+|sur\s+)(\d+)/)?.[1]||NaN), k=+(s.match(/(?:exactement|x\s*=|k\s*=|succès|succes)[^\d-]*(\d+)/)?.[1]||NaN), pMatch=s.match(/(?:p\s*=|probabilité[^\d]*|probabilite[^\d]*|chance[^\d]*)(\d+(?:[.,]\d+)?)\s*%?/), pRaw=+(pMatch?.[1]?.replace(',','.')||NaN), p=pMatch?.[0]?.includes('%')||pRaw>1?pRaw/100:pRaw;
      if(Number.isFinite(n)&&Number.isFinite(k)&&Number.isFinite(p)&&n<=500&&k<=n&&p>=0&&p<=1){let comb=1;for(let i=1;i<=k;i++)comb*=((n-i+1)/i);const prob=comb*p**k*(1-p)**(n-k);return{title:'Calculer une probabilité binomiale',html:step('Les données',null,[`Nombre d’essais : <b>n = ${n}</b>`,`Succès recherchés : <b>k = ${k}</b>`,`Probabilité de succès : <b>p = ${fmt(p)}</b>`])+step('La formule',`P(X = k) = C(n, k) × p<sup>k</sup> × (1 − p)<sup>n − k</sup>`)+step('Le calcul',null,[`C(${n}, ${k}) = ${fmt(comb,0)}`,`P(X = ${k}) = ${fmt(comb,0)} × ${fmt(p)}<sup>${k}</sup> × ${fmt(1-p)}<sup>${n-k}</sup>`])+answer(`${fmt(prob*100,2)} %`,`pour exactement ${k} succès`)};}
      return unsupported('Probabilité binomiale','Pour calculer une loi binomiale, l’énoncé doit donner n (nombre d’essais), k (succès recherchés) et p (probabilité d’un succès).');
    }
    if (has('intervalle de confiance','intervalle confiance','intervalle à','confidence interval')) {
      const n=+(s.match(/(?:n\s*=|échantillon de|echantillon de|taille de|sur)\s*(\d+)/)?.[1]||NaN), alpha=+(s.match(/(?:alpha|α)\s*=\s*(0?[.,]\d+)/)?.[1]?.replace(',','.')||.05);
      const isProp=has('proportion','pourcentage','taux'), z=normalInv(1-alpha/2);
      if(isProp&&Number.isFinite(n)){let p=+(s.match(/(?:proportion|taux|pourcentage|p\s*=)[^\d]*(\d+(?:[.,]\d+)?)\s*%?/)?.[1]?.replace(',','.')||NaN);if(p>1)p/=100;if(Number.isFinite(p)&&p>=0&&p<=1){const se=Math.sqrt(p*(1-p)/n),lo=Math.max(0,p-z*se),hi=Math.min(1,p+z*se);return{title:'Construire un intervalle de confiance',html:step('Les données',null,[`Proportion observée : <b>p̂ = ${fmt(p)}</b>`,`Taille de l’échantillon : <b>n = ${n}</b>`,`Niveau de confiance : <b>${fmt((1-alpha)*100,1)} %</b> (valeur critique z ≈ ${fmt(z,3)})`])+step('Marge d’erreur',`E = z × √(p̂(1 − p̂) / n)`,[`E = ${fmt(z,3)} × √(${fmt(p)} × ${fmt(1-p)} / ${n}) = ${fmt(z*se)}`])+answer(`[${fmt(lo*100,2)} % ; ${fmt(hi*100,2)} %]`,`intervalle de confiance`)+warning('Cet intervalle utilise l’approximation normale. Vérifiez que l’échantillon est assez grand et que les observations sont indépendantes.')};}}
      const mean=+(s.match(/(?:moyenne|x̄|mu|μ|m\s*=)[^\d-]*(-?\d+(?:[.,]\d+)?)/)?.[1]?.replace(',','.')||NaN), sd=+(s.match(/(?:écart-type|ecart-type|sigma|σ|s\s*=)[^\d]*(\d+(?:[.,]\d+)?)/)?.[1]?.replace(',','.')||NaN);
      if([n,mean,sd].every(Number.isFinite)&&n>1&&sd>=0){const se=sd/Math.sqrt(n),lo=mean-z*se,hi=mean+z*se;return{title:'Construire un intervalle de confiance',html:step('Les données',null,[`Moyenne : <b>x̄ = ${fmt(mean)}</b>`,`Écart-type (fourni) : <b>σ = ${fmt(sd)}</b>`,`Taille : <b>n = ${n}</b> · Niveau : <b>${fmt((1-alpha)*100,1)} %</b>`])+step('Calcul de l’intervalle',`x̄ ± z × σ / √n`,[`Erreur-type = ${fmt(sd)} / √${n} = ${fmt(se)}`,`Marge = ${fmt(z,3)} × ${fmt(se)} = ${fmt(z*se)}`])+answer(`[${fmt(lo)} ; ${fmt(hi)}]`,`intervalle de confiance`)+warning('Calcul avec la loi normale et un écart-type de population σ connu. Si seul l’écart-type de l’échantillon est connu, une loi t est généralement nécessaire.')};
      return unsupported('Intervalle de confiance','Il manque des données explicites. Pour une moyenne avec σ connu, donnez x̄, σ, n et le niveau de confiance. Pour une proportion, donnez p̂, n et le niveau.');
    }
    if(has('score z','z-score','z score','valeur z','standardiser','écart réduit','ecart reduit')){
      const x=+(s.match(/(?:x|valeur|observation)\s*=\s*(-?\d+(?:[.,]\d+)?)/)?.[1]?.replace(',','.')||NaN),mu=+(s.match(/(?:μ|µ|moyenne|mu|m)\s*=\s*(-?\d+(?:[.,]\d+)?)/)?.[1]?.replace(',','.')||NaN),sd=+(s.match(/(?:σ|sigma|écart-type|ecart-type|sd)\s*=\s*(\d+(?:[.,]\d+)?)/)?.[1]?.replace(',','.')||NaN);
      if([x,mu,sd].every(Number.isFinite)&&sd>0){const z=(x-mu)/sd;return{title:'Calculer un score z',html:step('Les données',null,[`Valeur observée : <b>x = ${fmt(x)}</b>`,`Moyenne : <b>μ = ${fmt(mu)}</b>`,`Écart-type : <b>σ = ${fmt(sd)}</b>`])+step('Standardiser la valeur',`z = (x − μ) / σ`,[`z = (${fmt(x)} − ${fmt(mu)}) / ${fmt(sd)}`,`z = ${fmt(z)}`])+answer(fmt(z),z>=0?'écart-type(s) au-dessus de la moyenne':'écart-type(s) en dessous de la moyenne')+step('Lecture',null,[`Sous l’hypothèse d’une distribution normale, environ ${fmt(normalCdf(z)*100,2)} % des valeurs sont inférieures à x.`])};}
      return unsupported('Score z','Pour calculer z, indiquez la valeur x, la moyenne μ et l’écart-type σ (strictement positif).');
    }
    const isDescriptive=has('moyenne','médiane','mediane','mode','quartile','étendue','etendue','variance','écart-type','ecart-type','série','serie','données','donnees','population','fréquence','frequence');
    if(isDescriptive){
      const listMatch=raw.match(/(?:[:=]|sont|suivants?\s*)\s*((?:-?\d+(?:[.,]\d+)?(?:\s*(?:[,;\n]|\s)\s*-?\d+(?:[.,]\d+)?){2,}))/i);
      let vals=[];
      if(listMatch) vals=(listMatch[1].match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
      else if(all.length>=3) vals=all.slice(-30);
      if(vals.length>=2&&vals.length<=1000){const a=[...vals].sort((x,y)=>x-y),n=a.length,mean=vals.reduce((t,x)=>t+x,0)/n,med=median(a),range=a[n-1]-a[0],popVar=vals.reduce((t,x)=>t+(x-mean)**2,0)/n,sampleVar=n>1?popVar*n/(n-1):NaN,counts=new Map();a.forEach(x=>counts.set(x,(counts.get(x)||0)+1));const maxf=Math.max(...counts.values()),modes=maxf===1?[]:[...counts].filter(([,f])=>f===maxf).map(([x])=>x);const useSample=has('échantillon','echantillon'),variance=useSample?sampleVar:popVar,sd=Math.sqrt(variance),q1=quantile(a,.25),q3=quantile(a,.75);const list=vals.map(fmt).join(' ; ');
        return{title:'Décrire la série statistique',html:step('Les données',null,[`Valeurs reconnues (${n}) : <b>${esc(list)}</b>`,`Série ordonnée : <b>${esc(a.map(fmt).join(' ; '))}</b>`])+step('Tendance centrale',`Moyenne = Σxᵢ / n  ·  Médiane = valeur centrale`,[`Moyenne = ${fmt(vals.reduce((t,x)=>t+x,0))} / ${n} = <b>${fmt(mean)}</b>`,`Médiane = <b>${fmt(med)}</b>`,`Mode : <b>${modes.length?esc(modes.map(fmt).join(', ')):'aucune valeur répétée'}</b>`])+step('Dispersion',`Variance = Σ(xᵢ − x̄)² / ${useSample?'(n − 1)':'n'}  ·  Écart-type = √Variance`,[`Minimum = ${fmt(a[0])} · Maximum = ${fmt(a[n-1])} · Étendue = <b>${fmt(range)}</b>`,`Q₁ = ${fmt(q1)} · Q₃ = ${fmt(q3)} · Écart interquartile = ${fmt(q3-q1)}`,`Variance ${useSample?'d’échantillon':'de population'} = <b>${fmt(variance)}</b>`,`Écart-type = <b>${fmt(sd)}</b>`])+answer(fmt(mean),'moyenne arithmétique')+warning(`Convention retenue : variance ${useSample?'d’échantillon (division par n − 1)':'de population (division par n)'}. Pour un échantillon, vérifiez si l’exercice demande la variance corrigée.`)};
      }
      return unsupported('Statistiques descriptives','Je n’ai pas pu isoler une série de valeurs. Vérifiez que les observations sont clairement séparées (ex. 8, 10, 12, 12, 15) ou saisissez-les après un deux-points.');
    }
    return unsupported('Exercice à préciser','Cette première version reconnaît les statistiques descriptives, les scores z, les intervalles de confiance et les probabilités binomiales. Ajoutez les données et la méthode demandée, puis corrigez le texte reconnu si besoin.');
  }
  function unsupported(title, message){return{title,html:`<div class="result-block">${warning(esc(message))}<p class="scope-note" style="margin-top:14px">Aucune valeur n’a été inventée. Relisez l’énoncé et les données reconnues, puis réessayez.</p></div>`};}
})();


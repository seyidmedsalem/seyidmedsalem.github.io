/* Moteur de simulation IoT, partagé par l'Architecture Lab et le Code Playground.
   Les règles viennent du dépôt irrigation-project :
   - firmware/irrigation_esp32.ino : mesure toutes les 15 s, seuil 35 %, arrosage auto de 12 s,
     30 s maximum par arrosage, 60 s entre deux arrosages auto, refus si réservoir vide,
     durée manuelle par défaut 10 s, LWT "offline" sur irrigation/{id}/status ;
   - backend/src/config/mqtt.js et socket.js : topics irrigation/+/data, pump/state, status,
     INSERT INTO measurements, événements Socket.io measurement:new, pump:state, device:status, alert:new ;
   - backend/src/routes/deviceRoutes.js : POST /api/devices/:id/pump.
   Les valeurs (humidité, température, évaporation, débit) sont simulées. Aucun réseau n'est utilisé. */
(function () {
  const DEVICE = 'esp32-garden-01';
  const R = { SENSOR: 15, MAX_RUN: 30, COOLDOWN: 60, AUTO_RUN: 12, MANUAL_DEFAULT: 10, THRESHOLD: 35 };
  const T = {
    data: `irrigation/${DEVICE}/data`, state: `irrigation/${DEVICE}/pump/state`,
    status: `irrigation/${DEVICE}/status`, cmd: `irrigation/${DEVICE}/pump/cmd`
  };
  const r1 = x => Math.round(x * 10) / 10;

  function create() {
    const subs = new Set();
    let S, seq;
    const emit = ev => { ev.t = S.t; subs.forEach(f => { try { f(ev, S); } catch (e) { console.error(e); } }); };
    function reset() {
      seq = 0;
      S = { t: 0, soil: 52, temp: 24, hum: 48, tank: 100, th: R.THRESHOLD, mode: 'auto', pump: false, why: '', runFor: 0, runStart: 0, lastStop: 0,
        online: true, nextRead: 2, history: [], cool: 0 };
      emit({ k: 'reset' });
    }
    const waterOk = () => S.tank > 3;
    /* — même logique que startPump / stopPump du firmware — */
    function startPump(sec, why) {
      if (!waterOk()) { emit({ k: 'log', lvl: 'err', key: 'refuseDry' }); return false; }
      if (sec > R.MAX_RUN) { emit({ k: 'log', lvl: 'warn', key: 'capped', v: { s: sec } }); sec = R.MAX_RUN; }
      S.pump = true; S.why = why; S.runFor = sec; S.runStart = S.t;
      emit({ k: 'gpio', on: true, why, sec });
      publishState();
      return true;
    }
    function stopPump(key) {
      if (!S.pump) return;
      S.pump = false; S.lastStop = S.t;
      emit({ k: 'gpio', on: false, key, ran: r1(S.t - S.runStart) });
      publishState();
    }
    function publishState() {
      const payload = { state: S.pump ? 'ON' : 'OFF', deviceId: DEVICE, waterLevelOk: waterOk() };
      if (!S.online) { emit({ k: 'log', lvl: 'warn', key: 'stateLocal', v: { s: payload.state } }); return; }
      const id = ++seq;
      emit({ k: 'hop', id, from: 'esp32', to: 'broker', proto: 'mqtt', topic: T.state, payload, retain: true });
      emit({ k: 'hop', id, from: 'broker', to: 'backend', proto: 'mqtt', topic: T.state, payload });
      emit({ k: 'hop', id, from: 'backend', to: 'db', proto: 'sql', sql: S.pump ? "INSERT INTO irrigation_logs (device_id, debut, declencheur, statut) VALUES (1, CURRENT_TIMESTAMP, ?, 'EN_COURS')" : `UPDATE irrigation_logs SET fin = CURRENT_TIMESTAMP, duree = ${Math.round(S.t - S.runStart)}, statut = 'TERMINE' WHERE id = ?` });
      emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'pump:state', payload: { deviceId: DEVICE, state: payload.state } });
      emit({ k: 'hop', id, from: 'ws', to: 'ui', proto: 'ws', ev: 'pump:state', payload: { state: payload.state } });
    }
    /* lecture capteur → publication MQTT → backend → SQLite → Socket.io → React */
    function reading(manual) {
      const soil = r1(S.soil), payload = { deviceId: DEVICE, soil, temp: r1(S.temp), hum: r1(S.hum), waterLevelOk: waterOk(), pumpActive: S.pump, mode: S.mode, threshold: S.th };
      const id = ++seq;
      S.history.push([S.t, soil, S.pump]); if (S.history.length > 240) S.history.shift();
      emit({ k: 'hop', id, from: 'sensor', to: 'esp32', proto: 'adc', payload: { adc: Math.round(3200 - soil / 100 * 1800), samples: 8, soil }, manual });
      if (!S.online) { emit({ k: 'log', lvl: 'warn', key: 'noPublish', v: { s: soil } }); autoCheck(); return; }
      emit({ k: 'hop', id, from: 'esp32', to: 'broker', proto: 'mqtt', topic: T.data, payload });
      emit({ k: 'hop', id, from: 'broker', to: 'backend', proto: 'mqtt', topic: T.data, payload });
      emit({ k: 'hop', id, from: 'backend', to: 'db', proto: 'sql', sql: `INSERT INTO measurements (device_id, humidite_sol, temperature, humidite_air) VALUES (1, ${soil}, ${payload.temp}, ${payload.hum})` });
      emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'measurement:new', payload: { deviceId: 1, deviceKey: DEVICE, soil, temp: payload.temp, hum: payload.hum, pumpActive: S.pump } });
      emit({ k: 'hop', id, from: 'ws', to: 'ui', proto: 'ws', ev: 'measurement:new', payload: { soil } });
      if (!payload.waterLevelOk) emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'alert:new', payload: { type: 'reservoir_vide' } });
      else if (soil < S.th && soil > 0) emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'alert:new', payload: { type: 'sol_trop_sec', soil, seuil: S.th } });
      autoCheck();
    }
    /* même logique que checkAutoIrrigation : pompe arrêtée, délai de 60 s respecté, sol sous le seuil */
    function autoCheck() {
      if (S.mode !== 'auto' || S.pump) return;
      if (S.lastStop && S.t - S.lastStop < R.COOLDOWN) { emit({ k: 'log', lvl: 'info', key: 'cooldown', v: { s: Math.ceil(R.COOLDOWN - (S.t - S.lastStop)) } }); return; }
      if (S.soil > 0 && S.soil < S.th) { emit({ k: 'log', lvl: 'warn', key: 'autoStart', v: { s: r1(S.soil), th: S.th } }); startPump(R.AUTO_RUN, 'auto'); }
    }
    /* évolution physique simulée, appelée avec un pas en secondes simulées */
    function step(dt) {
      S.t += dt;
      S.soil = Math.max(2, S.soil - (0.02 + S.temp / 1000) * dt);
      if (S.pump) {
        S.soil = Math.min(95, S.soil + 1.4 * dt); S.tank = Math.max(0, S.tank - 0.9 * dt);
        if (!waterOk()) stopPump('stopDry');
        else if (S.t - S.runStart >= Math.min(S.runFor, R.MAX_RUN)) stopPump(S.runFor >= R.MAX_RUN ? 'stopMax' : 'stopTimer');
      }
      S.temp = 24 + Math.sin(S.t / 300) * 3; S.hum = 48 - Math.sin(S.t / 300) * 6;
      S.cool = S.lastStop ? Math.max(0, R.COOLDOWN - (S.t - S.lastStop)) : 0;
      if (S.t >= S.nextRead) { S.nextRead = S.t + R.SENSOR; reading(false); }
    }
    /* actions du visiteur */
    const api = {
      R, T, DEVICE, get state() { return S; }, on(f) { subs.add(f); return () => subs.delete(f); }, step, reset,
      sendReading() { S.nextRead = S.t + R.SENSOR; reading(true); },
      setSoil(v) { S.soil = Math.max(2, Math.min(95, +v)); emit({ k: 'log', lvl: 'info', key: 'setSoil', v: { s: r1(S.soil) } }); },
      dry() { S.soil = 18; emit({ k: 'log', lvl: 'warn', key: 'dry' }); api.sendReading(); },
      refill() { S.tank = 100; emit({ k: 'log', lvl: 'info', key: 'refill' }); },
      setMode(m) { S.mode = m; emit({ k: 'log', lvl: 'info', key: 'mode', v: { m } }); },
      /* commande manuelle depuis le dashboard : REST → MQTT → ESP32 */
      togglePump(sec) {
        const want = S.pump ? 'OFF' : 'ON', duration = sec || R.MANUAL_DEFAULT, id = ++seq;
        emit({ k: 'hop', id, from: 'ui', to: 'backend', proto: 'http', method: 'POST', path: '/api/devices/1/pump', payload: want === 'ON' ? { cmd: 'ON', duration } : { cmd: 'OFF' } });
        emit({ k: 'hop', id, from: 'backend', to: 'broker', proto: 'mqtt', topic: T.cmd, payload: want === 'ON' ? { cmd: 'ON', duration } : { cmd: 'OFF' }, qos: 1 });
        if (!S.online) { emit({ k: 'log', lvl: 'err', key: 'cmdLost' }); return; }
        emit({ k: 'hop', id, from: 'broker', to: 'esp32', proto: 'mqtt', topic: T.cmd, payload: want === 'ON' ? { cmd: 'ON', duration } : { cmd: 'OFF' } });
        if (want === 'ON') startPump(duration, 'manual'); else stopPump('stopManual');
      },
      disconnect() {
        if (!S.online) return; S.online = false; const id = ++seq;
        emit({ k: 'link', online: false });
        emit({ k: 'hop', id, from: 'broker', to: 'backend', proto: 'mqtt', topic: T.status, payload: { deviceId: DEVICE, status: 'offline' }, lwt: true });
        emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'device:status', payload: { deviceId: DEVICE, status: 'offline' } });
        emit({ k: 'hop', id, from: 'ws', to: 'ui', proto: 'ws', ev: 'device:status', payload: { status: 'offline' } });
      },
      reconnect() {
        if (S.online) return; S.online = true; const id = ++seq;
        emit({ k: 'link', online: true });
        emit({ k: 'hop', id, from: 'esp32', to: 'broker', proto: 'mqtt', topic: T.status, payload: { deviceId: DEVICE, status: 'online' }, retain: true });
        emit({ k: 'hop', id, from: 'broker', to: 'backend', proto: 'mqtt', topic: T.status, payload: { deviceId: DEVICE, status: 'online' } });
        emit({ k: 'hop', id, from: 'backend', to: 'ws', proto: 'ws', ev: 'device:status', payload: { deviceId: DEVICE, status: 'online' } });
        emit({ k: 'hop', id, from: 'ws', to: 'ui', proto: 'ws', ev: 'device:status', payload: { status: 'online' } });
        api.sendReading();
      }
    };
    reset();
    return api;
  }

  /* Textes du journal, partagés par toutes les vues. */
  const LOG = {
    fr: { refuseDry: 'Démarrage refusé : réservoir vide (sécurité du firmware)', capped: 'Durée demandée {s} s plafonnée à 30 s (MAX_PUMP_RUN_MS)', stateLocal: 'Pompe {s} : état gardé en local, broker injoignable',
      noPublish: 'Mesure {s} % lue mais non publiée : connexion perdue, l\'ESP32 continue seul', cooldown: 'Arrosage auto en attente : encore {s} s de délai (COOLDOWN_MS)', autoStart: 'Sol trop sec ({s} % < {th} %) : arrosage automatique de 12 s',
      setSoil: 'Humidité du sol réglée à {s} %', dry: 'Scénario : sol très sec', refill: 'Réservoir rempli', mode: 'Mode {m}', cmdLost: 'Commande publiée mais non reçue : l\'ESP32 est hors ligne',
      stopDry: 'Pompe arrêtée : réservoir vide', stopMax: 'Arrêt de sécurité : 30 s maximum atteint', stopTimer: 'Pompe arrêtée : durée écoulée', stopManual: 'Pompe arrêtée à la demande' },
    en: { refuseDry: 'Start refused: tank empty (firmware safety)', capped: 'Requested {s} s capped at 30 s (MAX_PUMP_RUN_MS)', stateLocal: 'Pump {s}: state kept locally, broker unreachable',
      noPublish: 'Reading {s}% taken but not published: connection lost, the ESP32 carries on alone', cooldown: 'Auto watering on hold: {s} s of cooldown left (COOLDOWN_MS)', autoStart: 'Soil too dry ({s}% < {th}%): 12 s automatic watering',
      setSoil: 'Soil moisture set to {s}%', dry: 'Scenario: very dry soil', refill: 'Tank refilled', mode: '{m} mode', cmdLost: 'Command published but not received: the ESP32 is offline',
      stopDry: 'Pump stopped: tank empty', stopMax: 'Safety stop: 30 s maximum reached', stopTimer: 'Pump stopped: time elapsed', stopManual: 'Pump stopped on request' },
    ar: { refuseDry: 'رُفض التشغيل: الخزان فارغ (أمان البرنامج)', capped: 'المدة المطلوبة {s} ث خُفّضت إلى 30 ث (MAX_PUMP_RUN_MS)', stateLocal: 'المضخة {s}: الحالة محفوظة محليًا، الوسيط غير متاح',
      noPublish: 'قُرئت القيمة {s}٪ ولم تُنشر: انقطع الاتصال، ويواصل ESP32 العمل وحده', cooldown: 'الري التلقائي في الانتظار: بقيت {s} ث (COOLDOWN_MS)', autoStart: 'التربة جافة جدًا ({s}٪ < {th}٪): ري تلقائي لمدة 12 ث',
      setSoil: 'ضُبطت رطوبة التربة على {s}٪', dry: 'سيناريو: تربة جافة جدًا', refill: 'مُلئ الخزان', mode: 'الوضع {m}', cmdLost: 'نُشر الأمر ولم يُستقبل: ESP32 غير متصل',
      stopDry: 'توقفت المضخة: الخزان فارغ', stopMax: 'توقف أمان: بلغت 30 ث القصوى', stopTimer: 'توقفت المضخة: انتهت المدة', stopManual: 'توقفت المضخة بطلب' }
  };
  window.IoTEngine = { create, LOG, DEVICE, R };
})();

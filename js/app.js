(function () {
  const CONFIG = window.SGS_CONFIG;

  // Caching referensi elemen DOM sekali di awal agar tidak query berulang
  const DOM = {
    brokerBadge: document.getElementById("badge-broker"),
    espBadge: document.getElementById("badge-esp"),
    lastTime: document.getElementById("last-time"),
    valApi: document.getElementById("val-api"),
    cardApi: document.getElementById("card-api"),
    valBuzzer: document.getElementById("val-buzzer"),
    cardBuzzer: document.getElementById("card-buzzer"),
    valSuhu: document.getElementById("val-suhu"),
    valHum: document.getElementById("val-hum"),
    valGas: document.getElementById("val-gas"),
    cardGas: document.getElementById("card-gas"),
    valJarak: document.getElementById("val-jarak"),
    valGerak: document.getElementById("val-gerak"),
    valBlynk: document.getElementById("val-blynk"),
    banner: document.getElementById("status-banner"),
    title: document.getElementById("status-title"),
    desc: document.getElementById("status-desc")
  };

  let rafPending = false;
  let latestTelemetry = null;

  function setBadge(el, text, isOnline) {
    if (el.textContent !== text) el.textContent = text;
    const nextClass = `badge ${isOnline ? "badge-online" : "badge-offline"}`;
    if (el.className !== nextClass) el.className = nextClass;
  }

  function commitRender() {
    rafPending = false;
    const d = latestTelemetry;
    if (!d) return;

    DOM.lastTime.textContent = new Date().toLocaleTimeString("id-ID");

    // 1. Api
    DOM.valApi.textContent = d.api ? "TERDETEKSI" : "AMAN";
    DOM.valApi.className = `value ${d.api ? "text-danger" : "text-ok"}`;
    DOM.cardApi.className = `card ${d.api ? "card-danger" : ""}`;

    // 2. Buzzer
    DOM.valBuzzer.textContent = d.buzzer ? "ON (BUNYI)" : "OFF";
    DOM.valBuzzer.className = `value ${d.buzzer ? "text-danger" : ""}`;
    DOM.cardBuzzer.className = `card ${d.buzzer ? "card-danger" : ""}`;

    // 3. Suhu & Kelembapan
    DOM.valSuhu.textContent = d.suhu === null ? "Gagal baca" : `${d.suhu} °C`;
    DOM.valHum.textContent = d.kelembapan === null ? "Gagal baca" : `${d.kelembapan} %`;

    // 4. Gas MQ-2
    const gasTinggi = d.gas >= CONFIG.gasThreshold;
    DOM.valGas.textContent = `${d.gas} ADC`;
    DOM.valGas.className = `value ${gasTinggi ? "text-warn" : ""}`;
    DOM.cardGas.className = `card ${gasTinggi ? "card-warning" : ""}`;

    // 5. Jarak
    DOM.valJarak.textContent = d.jarak < 0 ? "Timeout" : `${d.jarak} cm`;

    // 6. Gerakan Robot & Blynk
    DOM.valGerak.textContent = d.gerak || "STOP";
    DOM.valBlynk.textContent = d.blynk ? "Terhubung" : "Terputus";
    DOM.valBlynk.className = `value ${d.blynk ? "text-ok" : "text-danger"}`;

    // 7. Banner Status Utama
    if (d.status === "KEBAKARAN" || d.api) {
      DOM.banner.className = "banner banner-kebakaran";
      DOM.title.textContent = "KEBAKARAN";
      DOM.desc.textContent = "Bahaya! Api terdeteksi, buzzer aktif, dan peringatan Telegram terkirim.";
    } else if (d.status === "WASPADA") {
      DOM.banner.className = "banner banner-waspada";
      DOM.title.textContent = "WASPADA";
      DOM.desc.textContent = "Terdeteksi peningkatan konsentrasi gas/asap atau suhu di atas normal.";
    } else {
      DOM.banner.className = "banner banner-normal";
      DOM.title.textContent = "NORMAL";
      DOM.desc.textContent = "Lingkungan aman. Buzzer dalam kondisi tidak aktif.";
    }
  }

  function scheduleRender(data) {
    latestTelemetry = data;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(commitRender);
    }
  }

  const service = new window.MqttService(CONFIG, {
    onBrokerConnect: () => {
      setBadge(DOM.brokerBadge, "Broker: Connected", true);
    },
    onBrokerDisconnect: () => {
      setBadge(DOM.brokerBadge, "Broker: Reconnecting...", false);
    },
    onDeviceStatus: (status) => {
      const online = status === "ONLINE";
      setBadge(DOM.espBadge, `ESP32: ${status}`, online);
    },
    onTelemetry: (data) => {
      setBadge(DOM.espBadge, "ESP32: ONLINE", true);
      scheduleRender(data);
    }
  });

  service.connect();
})();

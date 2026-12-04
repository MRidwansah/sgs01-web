class MqttService {
  constructor(config, handlers) {
    this.config = config;
    this.handlers = handlers;
    this.client = null;
    this.retryDelay = 2000;
    this.maxRetryDelay = 30000;
  }

  connect() {
    const clientId = "SGS01-Web-" + Math.random().toString(16).substring(2, 8);
    this.client = mqtt.connect(this.config.brokerUrl, {
      clientId: clientId,
      clean: true,
      keepalive: 60,
      connectTimeout: 10000,
      reconnectPeriod: this.retryDelay
    });

    this.client.on("connect", () => {
      // Reset jeda reconnect saat berhasil terhubung
      this.retryDelay = 2000;
      this.client.options.reconnectPeriod = this.retryDelay;

      this.client.subscribe([
        this.config.topics.telemetry,
        this.config.topics.status
      ]);
      if (this.handlers.onBrokerConnect) this.handlers.onBrokerConnect();
    });

    this.client.on("close", () => {
      // Terapkan exponential backoff (2s -> 4s -> 8s ... maks 30s)
      this.retryDelay = Math.min(this.retryDelay * 2, this.maxRetryDelay);
      if (this.client && this.client.options) {
        this.client.options.reconnectPeriod = this.retryDelay;
      }
      if (this.handlers.onBrokerDisconnect) this.handlers.onBrokerDisconnect();
    });

    this.client.on("message", (topic, message) => {
      const text = message.toString();

      if (topic === this.config.topics.telemetry && this.handlers.onTelemetry) {
        try {
          const data = JSON.parse(text);
          this.handlers.onTelemetry(data);
        } catch (err) {
          console.error("Format JSON tidak valid:", err);
        }
      }

      if (topic === this.config.topics.status && this.handlers.onDeviceStatus) {
        this.handlers.onDeviceStatus(text);
      }
    });
  }
}

window.MqttService = MqttService;

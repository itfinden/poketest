interface RumConfig {
  serviceName: string;
  serverUrl: string;
  serviceVersion?: string;
  environment?: string;
}

interface TransactionData {
  name: string;
  type: string;
  startTime: number;
  spans: SpanData[];
}

interface SpanData {
  name: string;
  type: string;
  startTime: number;
  duration?: number;
}

let config: RumConfig | null = null;
let currentTransaction: TransactionData | null = null;

export const initializeRUM = (rumConfig: RumConfig) => {
  config = rumConfig;
  console.log('✅ Elastic RUM (manual) inicializado correctamente');
  console.log('📊 Configuración:', {
    service: rumConfig.serviceName,
    environment: rumConfig.environment,
    server: rumConfig.serverUrl,
  });
  return true;
};

export const getApmInstance = () => null;

// Función para trackear transacciones personalizadas
export const startTransaction = (name: string, type: string = 'custom') => {
  if (!config) {
    console.warn('RUM no inicializado');
    return null;
  }

  const startTime = Date.now();
  currentTransaction = {
    name,
    type,
    startTime,
    spans: [],
  };

  console.log(`🔵 Transaction started: ${name} (${type})`);

  return {
    name,
    type,
    startTime,
    end: async () => {
      if (!currentTransaction) return;
      
      const duration = Date.now() - startTime;
      console.log(`✅ Transaction ended: ${name} - ${duration}ms`);
      
      await sendTransaction(currentTransaction, duration);
      currentTransaction = null;
    },
    startSpan: (spanName: string, spanType: string = 'custom') => {
      return startSpan(spanName, spanType);
    },
  };
};

// Función para trackear spans (sub-operaciones)
export const startSpan = (name: string, type: string = 'custom') => {
  if (!config) {
    console.warn('RUM no inicializado');
    return null;
  }

  const startTime = Date.now();
  const span: SpanData = {
    name,
    type,
    startTime,
  };

  if (currentTransaction) {
    currentTransaction.spans.push(span);
  }

  console.log(`  ↳ Span started: ${name} (${type})`);

  return {
    name,
    type,
    startTime,
    end: () => {
      const duration = Date.now() - startTime;
      span.duration = duration;
      console.log(`  ✓ Span ended: ${name} - ${duration}ms`);
    },
  };
};

// Función para reportar errores personalizados
export const captureError = async (error: Error, context?: Record<string, any>) => {
  if (!config) {
    console.warn('RUM no inicializado');
    return;
  }

  console.error('❌ Error capturado:', error.message);

  try {
    // Formato correcto para Elastic APM intake API
    const metadata = {
      service: {
        name: config.serviceName,
        version: config.serviceVersion || '1.0.0',
        environment: config.environment || 'production',
        agent: {
          name: 'js-base',
          version: '5.0.0',
        },
        language: {
          name: 'javascript',
        },
      },
    };

    const errorData = {
      error: {
        id: generateId(),
        timestamp: Date.now() * 1000, // microsegundos
        exception: {
          message: error.message,
          type: error.name,
          stacktrace: parseStackTrace(error.stack),
        },
        context: context || {},
      },
    };

    // El formato NDJSON requiere metadata + error en líneas separadas
    const payload = JSON.stringify({ metadata }) + '\n' + JSON.stringify(errorData);

    await sendToApm(payload);
    console.log('📤 Error enviado a Elastic APM');
  } catch (err) {
    console.error('Error enviando a Elastic APM:', err);
  }
};

// Función para agregar metadata personalizada
export const setUserContext = (user: { id?: string; username?: string; email?: string }) => {
  if (!config) {
    console.warn('RUM no inicializado');
    return;
  }

  console.log('👤 User context set:', user);
};

// Función para agregar labels personalizadas
export const addLabels = (labels: Record<string, string | number | boolean>) => {
  if (!config) {
    console.warn('RUM no inicializado');
    return;
  }

  console.log('🏷️  Labels added:', labels);
};

// Helpers internos
const sendTransaction = async (transaction: TransactionData, duration: number) => {
  if (!config) return;

  try {
    // Formato correcto para Elastic APM intake API
    const metadata = {
      service: {
        name: 'pokemon-app',
        version: config.serviceVersion || '1.0.0',
        environment: config.environment || 'production',
        agent: {
          name: 'js-base',
          version: '5.0.0',
        },
        language: {
          name: 'javascript',
        },
      },
    };

    const transactionId = generateId();
    const traceId = generateId();

    const transactionData = {
      transaction: {
        id: transactionId,
        trace_id: traceId,
        name: transaction.name,
        type: transaction.type,
        duration: duration,
        timestamp: transaction.startTime * 1000, // microsegundos
        result: 'success',
        sampled: true,
        span_count: {
          started: transaction.spans.length,
        },
      },
    };

    // Construir payload NDJSON: metadata + transaction + spans
    let payload = JSON.stringify({ metadata }) + '\n' + JSON.stringify(transactionData);

    // Agregar spans si existen
    for (const span of transaction.spans) {
      const spanData = {
        span: {
          id: generateId(),
          transaction_id: transactionId,
          parent_id: transactionId, // ← ESTO ES LO QUE FALTABA
          trace_id: traceId,
          name: span.name,
          type: span.type,
          timestamp: span.startTime * 1000,
          duration: span.duration || 0,
        },
      };
      payload += '\n' + JSON.stringify(spanData);
    }

    await sendToApm(payload);
    console.log('📤 Transaction enviada a Elastic APM');
  } catch (err) {
    console.error('Error enviando transacción:', err);
  }
};

const sendToApm = async (payload: string) => {
  if (!config) return;

  try {
    const url = `${config.serverUrl}intake/v2/rum/events`;
    
    console.log('📡 Enviando a:', url);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-ndjson',
      },
      body: payload,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Error HTTP: ${response.status}`, errorText);
    } else {
      console.log('✅ Datos enviados exitosamente');
    }
  } catch (error) {
    console.error('❌ Error enviando datos a APM:', error);
  }
};

const generateId = (): string => {
  // Generar ID de 16 caracteres hexadecimales (formato APM)
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

const parseStackTrace = (stack?: string): any[] => {
  if (!stack) return [];
  
  return stack.split('\n').slice(1, 6).map((line) => ({
    filename: extractFilename(line),
    function: extractFunction(line),
    abs_path: extractFilename(line),
  }));
};

const extractFilename = (line: string): string => {
  const match = line.match(/\((.*?):\d+:\d+\)/) || line.match(/at (.*?):\d+:\d+/);
  return match ? match[1] : 'unknown';
};

const extractFunction = (line: string): string => {
  const match = line.match(/at (.*?) \(/);
  return match ? match[1] : 'anonymous';
};
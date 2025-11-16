import { NodeSDK } from '@opentelemetry/sdk-node';
import { ConsoleSpanExporter } from '@opentelemetry/sdk-trace-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PeriodicExportingMetricReader, ConsoleMetricExporter } from '@opentelemetry/sdk-metrics';
import { DiceRollInstrumentation } from '@opentelemetry/instrumentation-dice-roll';

// Determine which trace exporter to use based on environment variable
const traceExporter = process.env.OTLP_ENDPOINT
  ? new OTLPTraceExporter({
      url: process.env.OTLP_ENDPOINT,
      headers: {},
    })
  : new ConsoleSpanExporter();

console.log(
  `Using ${process.env.OTLP_ENDPOINT ? 'OTLP HTTP' : 'Console'} trace exporter${
    process.env.OTLP_ENDPOINT ? ` (${process.env.OTLP_ENDPOINT})` : ''
  }`,
);

const sdk = new NodeSDK({
  serviceName: 'dice-roll',
  traceExporter,
  metricReader: new PeriodicExportingMetricReader({
    exporter: new ConsoleMetricExporter(),
  }),
  instrumentations: [
    ...getNodeAutoInstrumentations(),
    // Initialize the OTEL first party plugin that instruments the `dice-roll` library.
    new DiceRollInstrumentation({}),
  ],
});

sdk.start();

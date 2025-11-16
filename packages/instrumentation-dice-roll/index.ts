import diag from 'node:diagnostics_channel';
import { trace, type Span, SpanStatusCode } from '@opentelemetry/api';
import { onChannelStartSpan } from '@opentelemetry/tracing-channel';
import { InstrumentationBase, type InstrumentationConfig } from '@opentelemetry/instrumentation';
import { type RollDiceTraceData, tracingChannelName } from 'dice-roll';

type WithSpan<T> = T & { span: Span };

const rollTraceChannel = diag.tracingChannel<WithSpan<RollDiceTraceData['roll']>>(tracingChannelName.roll);
const prepareTraceChannel = diag.tracingChannel<WithSpan<RollDiceTraceData['prepare']>>(tracingChannelName.prepare);

// traceChannel.start.bindStore()
const tracer = trace.getTracer('dice-roll', '0.1.0');

/**
 * Represents OTEL first party plugin that instruments the `dice-roll` library.
 */
export class DiceRollInstrumentation extends InstrumentationBase<InstrumentationConfig> {
  constructor(config: InstrumentationConfig) {
    super('@opentelemetry/instrumentation-dice-roll', '0.1.0', config);
  }

  init() {
    Promise.resolve().then(() => {
      setupChannels();
    });
  }
}

function setupChannels() {
  console.log('setupChannels!!!');
  onChannelStartSpan(rollTraceChannel, (data) => {
    const span = tracer.startActiveSpan('roll-dice', (span) => {
      span.setAttribute('dice.roll.min', String(data.min));
      span.setAttribute('dice.roll.max', String(data.max));
      return span;
    });

    return span;
  });

  onChannelStartSpan(prepareTraceChannel, (data) => {
    const span = tracer.startActiveSpan('prepare-dice', (span) => {
      span.setAttribute('dice.prepare.number', String(data));
      return span;
    });

    return span;
  });

  const NOOP = () => {};

  rollTraceChannel.subscribe({
    start: NOOP,
    end: NOOP,
    asyncStart: NOOP,
    asyncEnd: (data) => {
      console.log('asyncEnd', data);
      data.span.setAttribute('dice.roll.number', String(data.result));
      data.span.end();
    },
    error: (data) => {
      data.span.setStatus({
        code: SpanStatusCode.ERROR,
        message: data.error instanceof Error ? data.error.message : String(data.error),
      });
      data.span.end();
    },
  });

  prepareTraceChannel.subscribe({
    start: NOOP,
    end: NOOP,
    asyncStart: NOOP,
    asyncEnd: (data) => {
      data.span.end();
    },
    error: (data) => {
      data.span.setStatus({
        code: SpanStatusCode.ERROR,
        message: data.error instanceof Error ? data.error.message : String(data.error),
      });

      data.span.end();
    },
  });
}

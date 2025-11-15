import diag from 'node:diagnostics_channel';
import { type RollDiceTraceData, tracingChannelName } from 'dice-roll';
import { trace, type Span, SpanStatusCode } from '@opentelemetry/api';

type WithSpan<T> = T & { span: Span };

const rollTraceChannel = diag.tracingChannel<WithSpan<RollDiceTraceData['roll']>>(tracingChannelName.roll);
const prepareTraceChannel = diag.tracingChannel<WithSpan<RollDiceTraceData['prepare']>>(tracingChannelName.prepare);

// traceChannel.start.bindStore()
const tracer = trace.getTracer('dice-roll', '0.1.0');

// initialize the instrumentation of the dice-roll package
export function init() {
  rollTraceChannel.subscribe({
    start: (data) => {
      const span = tracer.startActiveSpan('roll-dice', (span) => {
        span.setAttribute('dice.roll.min', String(data.min));
        span.setAttribute('dice.roll.max', String(data.max));
        return span;
      });

      data.span = span;
    },
    end: (data) => {
      // noop
    },
    asyncStart: (data) => {
      // noop
    },
    asyncEnd: (data) => {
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
    start: (data) => {
      const span = tracer.startActiveSpan('prepare-dice', (span) => {
        span.setAttribute('dice.prepare.number', String(data));
        return span;
      });

      data.span = span;
    },
    end: (data) => {
      // noop
    },
    asyncStart: (data) => {
      // noop
    },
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

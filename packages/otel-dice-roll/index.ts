import diag from 'node:diagnostics_channel';
import { tracingChannelName } from 'dice-roll';
import { trace, type Span, SpanStatusCode } from '@opentelemetry/api';

const traceChannel = diag.tracingChannel<{ span: Span }>(tracingChannelName);

// traceChannel.start.bindStore()
const tracer = trace.getTracer('dice-roll', '0.1.0');

// initialize the instrumentation of the dice-roll package
export function init() {
  traceChannel.subscribe({
    start: (data) => {
      const span = tracer.startActiveSpan('roll-dice', (span) => {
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
        message:
          data.error instanceof Error ? data.error.message : String(data.error),
      });
      data.span.end();
    },
  });
}

import { type TracingChannel } from 'node:diagnostics_channel';
import { context, type Span, trace } from '@opentelemetry/api';

export function onChannelStartSpan<T extends { span: Span }>(tc: TracingChannel<T>, cb: (data: T) => Span) {
  // FIXME: Figure out a way to do that
  // @ts-expect-error - We know that the contextManager is of type ContextManager
  const contextManager = context._getContextManager();

  // @ts-expect-error - We know that the contextManager is of type ContextManager
  tc.start.bindStore(contextManager._asyncLocalStorage, (data) => {
    const span = cb(data as any);
    const ctx = trace.setSpan(context.active(), span);

    // @ts-expect-error - We know that the data is of type T
    data.span = span;

    return ctx;
  });
}

import diag from 'node:diagnostics_channel';
import { type RollDiceTraceData, tracingChannelName } from 'dice-roll';

const rollTraceChannel = diag.tracingChannel<RollDiceTraceData['roll']>(tracingChannelName.roll);
const prepareTraceChannel = diag.tracingChannel<RollDiceTraceData['prepare']>(tracingChannelName.prepare);

/**
 * Demonstrates a 3rd party or even the user app setting up their own TC subscriptions
 */
export function setupLogs() {
  const NOOP = () => {};

  rollTraceChannel.subscribe({
    start: (data) => {
      console.log('roll.start', data.min, data.max);
    },
    end: NOOP,
    asyncStart: NOOP,
    asyncEnd: (data) => {
      console.log('roll.end', data.result);
    },
    error: NOOP,
  });

  prepareTraceChannel.subscribe({
    start: (data) => {
      console.log('prepare.start', data.valueToPrepare);
    },
    end: NOOP,
    asyncStart: NOOP,
    asyncEnd: (data) => {
      console.log('prepare.end', data.valueToPrepare);
    },
    error: NOOP,
  });
}

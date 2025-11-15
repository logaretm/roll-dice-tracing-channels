import diag from 'node:diagnostics_channel';

function getRandomNumber(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export const tracingChannelName = 'dice.roll';

const traceChannel = diag.tracingChannel(tracingChannelName);

export function rollDice() {
  return traceChannel.tracePromise(() => {
    // slow ass roll
    return new Promise((resolve) => setTimeout(resolve, 400)).then(() =>
      getRandomNumber(1, 6),
    );
  });
}

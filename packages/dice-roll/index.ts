import diag from 'node:diagnostics_channel';

function getRandomNumber(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export const tracingChannelName = {
  roll: 'dice.roll',
  prepare: 'dice.prepare',
};

const rollTraceChannel = diag.tracingChannel(tracingChannelName.roll);
const prepareTraceChannel = diag.tracingChannel(tracingChannelName.prepare);

export type RollDiceTraceData = {
  roll: {
    min: number;
    max: number;
  };
  prepare: {
    valueToPrepare: number;
  };
};

export function rollDice(min: number, max: number) {
  return rollTraceChannel.tracePromise(
    () => {
      // slow ass roll
      return lollygag(400).then(async () => getRandomNumber(await prepareDice(min), await prepareDice(max)));
    },
    { min, max },
  );
}

export async function prepareDice(num: number) {
  return prepareTraceChannel.tracePromise(
    () => {
      return lollygag(num * 100).then(() => num);
    },
    { valueToPrepare: num },
  );
}

function lollygag(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

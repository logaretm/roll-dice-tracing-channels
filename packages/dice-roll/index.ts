function getRandomNumber(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export async function rollDice() {
  // slow ass roll
  await new Promise((resolve) => setTimeout(resolve, 400));

  return getRandomNumber(1, 6);
}

import express, { type Express } from 'express';
import { rollDice } from 'dice-roll';
import { setupLogs } from './setupLogs.ts';

const PORT: number = parseInt(process.env.PORT || '8080');
const app: Express = express();

setupLogs();

app.get('/roll', async (req, res) => {
  const dice = await rollDice(1, 6);

  res.send(`<h1>You rolled a ${dice}</h1><a href="/roll">Roll Again</a>`);
});

app.get('/', (req, res) => {
  res.send(`<h1>Roll Dice</h1><a href="/roll">Roll Dice</a>`);
});

app.listen(PORT, () => {
  console.log(`Listening for requests on http://localhost:${PORT}`);
});

import 'dotenv/config';
import express from 'express';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.get('/', (_req, res) => {
  res.send('<h1>Decision Agent — up and running 🚀</h1>');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
import 'dotenv/config';
import cors from 'cors';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import { lettersRouter } from './routes/letters.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 8080;

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
  }),
);

app.use(cors());
app.use(express.json({ limit: '16kb' }));

app.use(
  (
    err: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    if (
      err instanceof SyntaxError &&
      'status' in err &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({
        ok: false,
        error: 'El cuerpo de la solicitud no es un JSON válido.',
      });
      return;
    }
    next(err);
  },
);

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    ok: true,
    service: 'el-buzon-de-santa',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/letters', lettersRouter);

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({
    ok: false,
    error: 'Ruta de API no encontrada.',
  });
});

// Serve static Vite build in production
const candidateDistPaths = [
  path.resolve(__dirname, '../../dist'),
  path.resolve(__dirname, '../dist'),
  path.resolve(process.cwd(), 'dist'),
];

const distDir = candidateDistPaths.find((dir) =>
  fs.existsSync(path.join(dir, 'index.html')),
);

if (distDir) {
  app.use(
    express.static(distDir, {
      maxAge: '1d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );

  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      ok: true,
      message:
        'Servidor de El Buzón de Santa en ejecución. Ejecuta "npm run build" para servir la interfaz estática.',
    });
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`El Buzón de Santa escuchando en http://0.0.0.0:${port}`);
});

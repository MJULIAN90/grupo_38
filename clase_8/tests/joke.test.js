import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock del SDK de Gemini: así los tests no llaman a la API real.
const generateContent = vi.fn();
const getGenerativeModel = vi.fn(() => ({ generateContent }));
const GoogleGenerativeAI = vi.fn(function () {
  return { getGenerativeModel };
});

vi.mock('@google/generative-ai', () => ({ GoogleGenerativeAI }));

const { default: handler } = await import('../api/joke.js');

// Respuesta falsa al estilo Vercel/Express: status() encadena con json().
function createRes() {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
}

function mockJoke(text) {
  generateContent.mockResolvedValue({
    response: Promise.resolve({ text: () => text }),
  });
}

describe('api/joke handler', () => {
  beforeEach(() => {
    generateContent.mockReset();
    getGenerativeModel.mockClear();
    GoogleGenerativeAI.mockClear();
    process.env.GEMINI_API_KEY = 'test-key';
  });

  it.each(['GET', 'PUT', 'DELETE'])('responde 405 si el método es %s', async (method) => {
    const res = createRes();

    await handler({ method }, res);

    expect(res.status).toHaveBeenCalledWith(405);
    expect(res.json).toHaveBeenCalledWith({ error: 'Method not allowed' });
    expect(generateContent).not.toHaveBeenCalled();
  });

  it('devuelve 200 con el chiste generado sin espacios sobrantes', async () => {
    mockJoke('  ¿Por qué el libro de matemáticas estaba triste? Tenía muchos problemas.  \n');
    const res = createRes();

    await handler({ method: 'POST' }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      joke: '¿Por qué el libro de matemáticas estaba triste? Tenía muchos problemas.',
    });
  });

  it('usa la API key del entorno y el modelo configurado', async () => {
    mockJoke('chiste');

    await handler({ method: 'POST' }, createRes());

    expect(GoogleGenerativeAI).toHaveBeenCalledWith('test-key');
    expect(getGenerativeModel).toHaveBeenCalledWith({ model: 'gemini-3.5-flash-lite' });
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(generateContent.mock.calls[0][0]).toMatch(/chiste/i);
  });

  it('devuelve 500 si Gemini falla', async () => {
    generateContent.mockRejectedValue(new Error('quota exceeded'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = createRes();

    await handler({ method: 'POST' }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error generating joke' });
    expect(consoleError).toHaveBeenCalled();
  });

  it('devuelve 500 si la respuesta no trae texto válido', async () => {
    generateContent.mockResolvedValue({
      response: Promise.resolve({ text: () => { throw new Error('blocked'); } }),
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = createRes();

    await handler({ method: 'POST' }, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

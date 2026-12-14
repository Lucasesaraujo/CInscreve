import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const detalhes = parsed.error.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensagem: issue.message,
      }));
      res.status(400).json({
        erro: detalhes[0]?.mensagem || 'Dados de entrada inválidos.',
        detalhes,
      });
      return;
    }

    req.body = parsed.data;
    next();
  };
}

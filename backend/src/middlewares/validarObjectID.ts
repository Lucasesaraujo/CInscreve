import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';

export default function validarObjectId(param = 'id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[param];
    if (!value || !mongoose.Types.ObjectId.isValid(String(value))) {
      res.status(400).json({ erro: 'ID inválido' });
      return;
    }
    next();
  };
}

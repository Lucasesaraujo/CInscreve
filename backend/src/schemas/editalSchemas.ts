import { z } from 'zod';
import { isSafeHttpUrl, isSafeImageUrl } from '../utils/urlValidator';

const dateValueSchema = z.union([z.string(), z.date()]).refine(
  (val) => !Number.isNaN(new Date(val).getTime()),
  'Data inválida'
);

const periodoInscricaoSchema = z.object({
  inicio: dateValueSchema,
  fim: dateValueSchema,
});

const safeHttpUrlSchema = z
  .string()
  .trim()
  .refine((val) => isSafeHttpUrl(val), 'URL deve usar protocolo http ou https válido');

const safeImageUrlSchema = z
  .string()
  .trim()
  .refine((val) => isSafeImageUrl(val), 'URL de imagem inválida');

export const criarEditalSchema = z.object({
  nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  categoria: z.string().trim().min(1, 'A categoria é obrigatória'),
  organizacao: z.string().trim().min(3, 'A organização deve ter pelo menos 3 caracteres'),
  descricao: z.string().trim().min(1, 'A descrição é obrigatória'),
  periodoInscricao: periodoInscricaoSchema,
  link: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || isSafeHttpUrl(val), 'O link do edital deve ser uma URL HTTP ou HTTPS válida.'),
  anexos: z.array(safeHttpUrlSchema).optional(),
  imagem: z.array(safeImageUrlSchema).optional(),
});

export const atualizarEditalSchema = z
  .object({
    nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres').optional(),
    categoria: z.string().trim().min(1, 'A categoria é obrigatória').optional(),
    organizacao: z.string().trim().min(3, 'A organização deve ter pelo menos 3 caracteres').optional(),
    descricao: z.string().trim().min(1, 'A descrição é obrigatória').optional(),
    periodoInscricao: z
      .object({
        inicio: dateValueSchema.optional(),
        fim: dateValueSchema.optional(),
      })
      .optional(),
    link: z
      .string()
      .trim()
      .optional()
      .or(z.literal(''))
      .refine((val) => !val || isSafeHttpUrl(val), 'O link do edital deve ser uma URL HTTP ou HTTPS válida.'),
    anexos: z.array(safeHttpUrlSchema).optional(),
    imagem: z.array(safeImageUrlSchema).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export const moderarEditalSchema = z.object({
  acao: z.enum(['aprovar', 'arquivar']),
});

export type CriarEditalInput = z.infer<typeof criarEditalSchema>;
export type AtualizarEditalInput = z.infer<typeof atualizarEditalSchema>;
export type ModerarEditalInput = z.infer<typeof moderarEditalSchema>;

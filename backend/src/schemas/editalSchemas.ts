import { z } from 'zod';
import { isSafeHttpUrl, isSafeImageUrl } from '../utils/urlValidator';

export const CATEGORIAS_VALIDAS = [
  'Audiovisual',
  'Causa Social',
  'Ciência',
  'Cultura',
  'Educação',
  'Emprego',
  'Esporte',
  'Inovação',
  'Meio Ambiente',
  'Saúde',
  'Tecnologia',
  'Outros',
] as const;

const dateValueSchema = z.union([z.string(), z.date()]).refine(
  (val) => !Number.isNaN(new Date(val).getTime()),
  'Data inválida'
);

const periodoInscricaoSchema = z
  .object({
    inicio: dateValueSchema,
    fim: dateValueSchema,
  })
  .refine(
    (periodo) => new Date(periodo.fim).getTime() >= new Date(periodo.inicio).getTime(),
    { message: 'A data de fim deve ser posterior à data de início', path: ['fim'] }
  );

const safeHttpUrlSchema = z
  .string()
  .trim()
  .refine((val) => isSafeHttpUrl(val), 'URL deve usar protocolo http ou https válido');

const safeImageUrlSchema = z
  .string()
  .trim()
  .refine((val) => isSafeImageUrl(val), 'URL de imagem inválida');

export const criarEditalSchema = z.object({
  nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres').max(200, 'O nome deve ter no máximo 200 caracteres'),
  categoria: z.enum(CATEGORIAS_VALIDAS, { message: 'Categoria inválida.' }),
  organizacao: z.string().trim().min(3, 'A organização deve ter pelo menos 3 caracteres').max(200, 'A organização deve ter no máximo 200 caracteres'),
  descricao: z.string().trim().min(1, 'A descrição é obrigatória').max(2000, 'A descrição deve ter no máximo 2000 caracteres'),
  periodoInscricao: periodoInscricaoSchema,
  link: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || isSafeHttpUrl(val), 'O link do edital deve ser uma URL HTTP ou HTTPS válida.'),
  anexos: z.array(safeHttpUrlSchema).max(10, 'Máximo de 10 anexos permitidos.').optional(),
  imagem: z.array(safeImageUrlSchema).max(5, 'Máximo de 5 imagens permitidas.').optional(),
});

export const atualizarEditalSchema = z
  .object({
    nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres').max(200, 'O nome deve ter no máximo 200 caracteres').optional(),
    categoria: z.enum(CATEGORIAS_VALIDAS, { message: 'Categoria inválida.' }).optional(),
    organizacao: z.string().trim().min(3, 'A organização deve ter pelo menos 3 caracteres').max(200, 'A organização deve ter no máximo 200 caracteres').optional(),
    descricao: z.string().trim().min(1, 'A descrição é obrigatória').max(2000, 'A descrição deve ter no máximo 2000 caracteres').optional(),
    periodoInscricao: z
      .object({
        inicio: dateValueSchema.optional(),
        fim: dateValueSchema.optional(),
      })
      .refine(
        (periodo) => {
          if (periodo.inicio && periodo.fim) {
            return new Date(periodo.fim).getTime() >= new Date(periodo.inicio).getTime();
          }
          return true;
        },
        { message: 'A data de fim deve ser posterior à data de início', path: ['fim'] }
      )
      .optional(),
    link: z
      .string()
      .trim()
      .optional()
      .or(z.literal(''))
      .refine((val) => !val || isSafeHttpUrl(val), 'O link do edital deve ser uma URL HTTP ou HTTPS válida.'),
    anexos: z.array(safeHttpUrlSchema).max(10, 'Máximo de 10 anexos permitidos.').optional(),
    imagem: z.array(safeImageUrlSchema).max(5, 'Máximo de 5 imagens permitidas.').optional(),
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

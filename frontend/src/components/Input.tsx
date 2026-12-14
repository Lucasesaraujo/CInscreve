import React, { useId, type InputHTMLAttributes, type ReactNode } from 'react';

type InputTamanho = 'pequeno' | 'medio' | 'grande' | 'quadrado' | 'pesquisa';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  titulo?: string;
  tipo?: string;
  valor?: string | number;
  onChange?: InputHTMLAttributes<HTMLInputElement>['onChange'];
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  tamanho?: InputTamanho;
  erro?: string;
  rightAdornment?: ReactNode;
}

export default function Input({
  titulo = '',
  tipo = 'text',
  valor,
  onChange,
  placeholder = '',
  className = '',
  containerClassName = '',
  tamanho = 'medio',
  erro,
  rightAdornment,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const base =
    'bg-white text-ink placeholder:text-slate-400 px-4 py-2.5 border border-slate-300 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-700 focus:border-brand-700 text-sm transition';

  const largura: Record<InputTamanho, string> = {
    pequeno: 'w-36',
    medio: 'w-full',
    grande: 'w-full px-4 py-3 text-base',
    quadrado: 'w-full py-3 rounded-xl border-slate-300',
    pesquisa: 'w-full px-4 py-2.5 text-sm rounded-xl border-slate-300 bg-white',
  };

  const errorClasses = erro ? '!border-danger focus:!ring-danger' : '';
  const paddingAdornment = rightAdornment ? 'pr-11' : '';
  const estiloFinal = `${base} ${largura[tamanho] || largura.medio} ${errorClasses} ${paddingAdornment} ${className}`;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {titulo && (
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {titulo}
        </label>
      )}

      <div className="relative flex items-center">
        <input
          id={inputId}
          type={tipo}
          value={valor}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={Boolean(erro)}
          className={estiloFinal}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute right-3 flex items-center">{rightAdornment}</div>
        )}
      </div>

      {erro && (
        <p role="alert" className="text-xs font-medium text-danger">
          {erro}
        </p>
      )}
    </div>
  );
}

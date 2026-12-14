import React, { useId, type InputHTMLAttributes } from 'react';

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
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const base =
    'px-4 py-2 border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#108cf0] focus:border-transparent text-sm';

  const largura: Record<InputTamanho, string> = {
    pequeno: 'w-36',
    medio: 'w-full',
    grande: 'w-full px-6 py-3 text-base',
    quadrado: 'w-full py-3 border !border-gray-300 !border-l-4 !border-l-blue-600 rounded-none',
    pesquisa: 'w-full px-4 py-2 text-sm rounded-full border !border-gray-100 focus:ring-[#108cf0] focus:ring-2 shadow focus:shadow-md bg-white',
  };

  const estiloFinal = `${base} ${largura[tamanho] || largura.medio} ${className}`;

  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      {titulo && (
        <label htmlFor={inputId} className="text-sm font-semibold text-zinc-700">
          {titulo}
        </label>
      )}

      <input
        id={inputId}
        type={tipo}
        value={valor}
        onChange={onChange}
        placeholder={placeholder}
        className={estiloFinal}
        {...props}
      />
    </div>
  );
}

import { createLogger, format, transports } from 'winston';
import type TransportStream from 'winston-transport';

const { combine, timestamp, printf, colorize, errors, json } = format;

const devLogFormat = printf(({ level, message, timestamp: ts, stack, requestId }) => {
  const reqPrefix = requestId ? ` [req:${String(requestId)}]` : '';
  return `${String(ts)}${reqPrefix} [${level}]: ${String(stack || message)}`;
});

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production';

const loggerTransports: TransportStream[] = [
  new transports.Console({
    silent: isTest,
    format: isProduction
      ? combine(timestamp(), errors({ stack: true }), json())
      : combine(colorize(), devLogFormat),
  }),
];

if (!isTest) {
  loggerTransports.push(
    new transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new transports.File({
      filename: 'logs/combined.log',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    })
  );
}

const logger = createLogger({
  level: isProduction ? 'info' : 'debug',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    isProduction ? json() : devLogFormat
  ),
  transports: loggerTransports,
});

export default logger;

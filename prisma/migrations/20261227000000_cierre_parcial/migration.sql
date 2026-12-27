-- Cierre del centro como tipo de fecha (ej. 31 de diciembre). El cierre parcial por horas
-- se guarda en holidays.extra como { "h1": 13, "h2": 22 }: no necesita columnas nuevas.
ALTER TYPE "holiday_type" ADD VALUE IF NOT EXISTS 'cierre';

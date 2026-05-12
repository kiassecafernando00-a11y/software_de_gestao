-- Script de correção rápida para login
-- Execute este SQL no Prisma Studio ou pgAdmin

-- 1. Verificar o usuário
SELECT id, email, name, role, status, "employeeOnly", "isEmployee" 
FROM "User" 
WHERE email = 'kiassecafernando00@gmail.com';

-- 2. Corrigir se necessário (descomente para executar)
UPDATE "User" 
SET "employeeOnly" = false 
WHERE email = 'kiassecafernando00@gmail.com';

-- 3. Garantir que é ADMIN
UPDATE "User" 
SET role = 'ADMIN', status = 'APPROVED'
WHERE email = 'kiassecafernando00@gmail.com';

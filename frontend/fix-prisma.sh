#!/bin/bash
# Script para regenerar o Prisma Client corretamente

echo "🔧 Parando servidor (se estiver rodando)..."
echo "Por favor, pare o npm run dev (Ctrl+C) e execute este script"
echo ""

echo "🗑️  Limpando cache do Prisma..."
rm -rf node_modules/.prisma

echo "📦 Regerando Prisma Client..."
npx prisma generate

echo "✅ Pronto! Agora execute: npm run dev"

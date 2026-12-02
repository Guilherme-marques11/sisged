# SISGED

Projeto em grupo, desenvolvido como trabalho final do curso Técnico em Informática para Internet (SESI SENAI), que **moderniza e melhora um sistema web do SENAI**, com foco em interface, usabilidade e acesso.

## Sobre o projeto

O ponto de partida foi um site já existente do SENAI. Nosso trabalho foi evoluir esse sistema, deixando-o mais moderno, prático e fácil de usar.

## O que foi feito

- **Nova interface:** redesenho das telas, com layout mais limpo e moderno.
- **Novas formas de login:** mais opções de acesso para os usuários.
- **Novos filtros:** busca e filtragem de informações de forma mais rápida e organizada.
- **Melhorias gerais** de usabilidade e organização do sistema.

## Tecnologias

- PHP
- Laravel
- JavaScript
- Vite
- Composer e npm
- PHPUnit (testes)
- Git e GitHub

## Como rodar o projeto

Pré-requisitos: PHP, Composer, Node.js e npm instalados.

```bash
# 1. Clone o repositório
git clone https://github.com/Guilherme-marques11/sisged.git
cd sisged

# 2. Instale as dependências
composer install
npm install

# 3. Configure o ambiente
cp .env.example .env
php artisan key:generate
# Abra o arquivo .env e configure os dados do banco de dados

# 4. Crie as tabelas do banco
php artisan migrate

# 5. Inicie o projeto
npm run dev
php artisan serve
```

Depois, acesse `http://localhost:8000` no navegador.

## Equipe

Projeto desenvolvido em grupo por alunos do curso Técnico em Informática para Internet, SESI SENAI Horto.

- Guilherme Ferreira Marques - [GitHub](https://github.com/Guilherme-marques11)

## Observação

Este é um projeto acadêmico, criado para fins de aprendizado.

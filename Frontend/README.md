# CadastroFormulario

## 📌 Visão Geral

O **CadastroFormulario** é uma plataforma web desenvolvida para o cadastro e monitoramento de formulário. O sistema permite que associados e colaboradores da registrem informações em um formulário. Além disso, a plataforma também conta com funcionalidades para notificações automáticas e geração de relatórios detalhados.

## 🚀 Funcionalidades

- 📌 Cadastro de formulário
- 📊 Dashboard interativo com estatísticas e gráficos
- 🔔 Notificações para os associados sobre preenchimento de formulários e atualizações
- 📄 Geração de relatórios detalhados
- 🔐 Autenticação e controle de acesso

## 🛠️ Tecnologias Utilizadas

### Frontend:

- **Angular 19**
- **Bootstrap** para estilização e responsividade

### Backend:

- **Node.js** com **Express** para a API

### Banco de Dados:

- PostgreSQL

## 📂 Estrutura do Projeto

```
reflore/
├── src/
│   ├── app/
│   │   ├── core/              # Essencial para o funcionamento do sistema
│   │   │   ├── models/        # Modelos de dados usados na aplicação (interfaces e classes de tipagem)
│   │   │   ├── components/    # Componentes reutilizáveis e universais da aplicação, como cabeçalhos e rodapés
│   │   │   ├── guards/        # Guard de rotas, responsável por proteger rotas que exigem autenticação ou autorização
│   │   │   ├── interceptors/  # Interceptadores de requisições HTTP, como para anexar tokens de autenticação
│   │   │   └── theme.scss     # Arquivo de tema que customiza o visual da interface de usuário
│   │   ├── features/          # Componentes principais da aplicação, específicos para cada funcionalidade
│   │   ├── layout/            # Estrutura de layout da aplicação
│   │   ├── shared/            # Tudo que é compartilhado e reutilizado em toda a aplicação
│   │   │   ├── components/    # Componentes que são usados em múltiplas partes da aplicação
│   │   │   ├── directives/    # Diretivas personalizadas para manipulação do DOM
│   │   │   ├── services/      # Serviços compartilhados que fornecem funcionalidades como comunicação com APIs
│   │   │   ├── enums/         # Enumerações globais utilizadas na aplicação
│   │   │   └── validators/    # Validadores reutilizáveis para formulários e dados
│   │   └── ...                # Outros diretórios e arquivos essenciais
│   ├── assets/                # Recursos estáticos como imagens, ícones e fontes
│   └── environments/          # Arquivos de configuração para diferentes ambientes (desenvolvimento e produção)
├── angular.json               # Configuração do Angular CLI
├── package.json               # Dependências do projeto e scripts de execução
└── README.md                  # Documentação do projeto
```

## 🚀 Como Rodar o Projeto

### 🔧 Pré-requisitos

Antes de iniciar, você precisará ter instalado:

- **Node.js** (v16+ recomendado)
- **Angular CLI** (v19+)
- **Gerenciador de pacotes**: npm ou yarn

### 📦 Instalação

1. Clone o repositório:
   ```sh
   git clone
   ```
2. Acesse a pasta do projeto:
   ```sh
   cd
   ```
3. Instale as dependências:
   ```sh
   npm install
   ```
4. Inicie o servidor frontend:
   ```sh
   npm start
   ```
5. O sistema estará disponível em `http://localhost:4200`

## 🔑 Autenticação e Permissões

- O acesso às funcionalidades do sistema é baseado em perfis de usuário:
  - **Membros**: podem cadastrar e visualizar formulários e recebem notificações e podem gerenciar formulários
  - **Administradores**: têm acesso ao dashboard e relatórios completos

---

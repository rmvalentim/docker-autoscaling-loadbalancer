# App Load Balancer - Exemplos de Auto-scaling e Escalonamento Manual no Docker

Este repositório contém dois exemplos de servidores de aplicação e um servidor de banco de dados para demonstrar estratégias de balanceamento de carga e escalonamento de aplicações utilizando containers docker. Simulamos um ambiente de nuvem que permite o escalonamento de servidores de aplicação conforme a necessidade:

- `app-server-autoscaling/` — Exemplo que demonstra comportamento pensado para auto-escalonamento (via execução do docker compose).
- `app-server-manual/` — Exemplo que demonstra escalonamento manual de instâncias (via edição de arquivos docker compose e nginx.conf).
- `db-server/` — Servidor de banco de dados e script de criação de tabela (`create-table.sql`) (simula um banco gerenciado pelo provedor de cloud).

Estrutura do projeto

- app-server-autoscaling/
  - `app.js` - código do servidor
  - `docker-compose.yaml` - define template de servidor de aplicação para build do docker, além do nginx.
  - `Dockerfile`
  - `nginx.conf` - configuração do reverse proxy e load balancer para descoberta automática de containers de aplicação.
  - `package.json`
  - db/
    - `db.js`

- app-server-manual/
  - `app.js` - código do servidor
  - `docker-compose.yaml` - define manualmente servidores de aplicação para build do docker, além nginx.
  - `Dockerfile`
  - `nginx.conf` - configuração do reverse proxy e load balancer definindo manualmente containers de aplicação.
  - `package.json`
  - db/
    - `db.js`

- db-server/
  - `create-table.sql` - script de criação de tabelas
  - `docker-compose.yaml` - composição do banco de dados

Objetivo

Fornecer um ambiente reproduzível para comparar:

- Execução de servidores de aplicação com comportamento pensado para auto-escalonamento.
- Escalonamento manual de múltiplas instâncias e comparação de rotas/balanceamento.

Como executar (local)

1. Subir o banco de dados (recomendado iniciar antes das aplicações):

```bash
cd db-server
docker-compose up -d --build
```
Acesso o pgAdmin e crie a tabela presente no script `create-table.sql` no `db-server` 

2. Subir o servidor de aplicação que deseja testar:

- Para o exemplo **autoscaling**:

```bash
cd ../app-server-autoscaling
docker-compose up -d --build --scale app=3
```
Sendo app=3 o numero de containers de aplicação

- Para o exemplo **manual**:

```bash
cd ../app-server-manual
docker-compose up -d --build
```

Rotas disponíveis e como testar

Os dois servidores de aplicação (`app-server-autoscaling` e `app-server-manual`) expõem as mesmas rotas HTTP básicas. Abaixo há exemplos de como testá-las via `curl`. 
- **GET /** — Retorna o nome do servidor

```bash
curl http://HOST/
```

Resposta esperada (JSON):

```json
{"server-name":"app-server-<hostname>"}
```
Demonsta que o load balancer está funcionando, cada requisição é respondida por um container.

- **POST /log** — Insere um novo registro na tabela `logs`

Envie um JSON com a propriedade `info` no corpo da requisição:

```bash
curl -X POST http://HOST/log \
  -H "Content-Type: application/json" \
  -d '{"info":"mensagem de teste"}'
```

Resposta esperada: HTTP Status 200

- **GET /list** — Lista todas as entradas da tabela `logs` do banco

```bash
curl http://HOST/list
```

Resposta esperada: JSON com um array de objetos (linhas da tabela `logs`). Um campo registra de qual container partiu a requisição que criou o registro.

Observação: as rotas interagem com o banco de dados definido em `db-server` — certifique-se de que o banco esteja funcionando e que a tabela `logs` exista (veja `db-server/create-table.sql`).

Observações

- Os `docker-compose.yaml` em cada pasta definem serviços e portas — verifique os nomes dos serviços e portas antes de executar comandos de scale.
- Os arquivos `nginx.conf` presentes nos exemplos atuam como reverse proxy; ajustes podem ser necessários dependendo das portas escolhidas.
- O script `create-table.sql` em `db-server` contém a DDL inicial — execute-o conforme necessário contra o container do banco.
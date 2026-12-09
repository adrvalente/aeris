# AERIS V1.3.4 — configuração

## XAMPP
1. Faz backup de C:\xampp\htdocs\atm. Extrai o ZIP nessa pasta, substituindo ficheiros, sem apagar .git.
2. Inicia Apache; confirma que PHP cURL está ativo. Abre http://localhost/atm/ e testa demonstração e localização.
3. O modo local usa api.php e routes.php, sem configuração Cloudflare.

## Cloudflare Workers
1. Cria conta em https://dash.cloudflare.com/ e abre Workers & Pages. Cria um Worker chamado aeris-api (ou outro nome disponível), usando o editor de código. Substitui o código pelo conteúdo integral de worker/src/index.js e faz Deploy.
2. Em Settings / Variables and Secrets, define ALLOWED_ORIGIN como https://adrvalente.github.io (sem caminho /aeris/). Alternativamente, com Node.js instalado, abre terminal na pasta worker e executa `npx wrangler login` e `npx wrangler deploy` (configuração incluída).
3. Copia o URL HTTPS atribuído pelo Cloudflare (workers.dev). Abre esse URL seguido de /health: deve devolver JSON com ok:true. Não é um teste da API externa.
4. Edita cloud-config.js: substitui a string vazia de workerUrl pelo URL real, sem barra final. Não coloques tokens ou segredos neste ficheiro.
5. Publica os ficheiros da raiz do ZIP no repositório aeris, branch main. Settings > Pages > Deploy from a branch > main > /(root). Abre https://adrvalente.github.io/aeris/ depois da publicação. O modo Cloud é selecionado automaticamente em github.io; domínios personalizados exigem adaptação da deteção em connectivity.js.
6. Testa demonstração, localização, radar, mapa e rotas. Em caso de erro, abre DevTools > Network e verifica os pedidos /aircraft e /route. 403 indica origem não autorizada; 429 indica limite do fornecedor; 502 indica falha a montante. Aguarda Retry-After; não repitas pedidos continuamente.

## Limitações
Cache Cloudflare por centro de dados: 30 s para aeronaves e 15 min para rotas (incluindo ausência de rota). Pedidos simultâneos iguais são agregados dentro do mesmo isolate; cooldown em memória não é global nem persistente. O frontend mantém backoff e retenção de dados da versão anterior. CORS não é autenticação: o Worker é público e pode receber pedidos de clientes não-browser. Para exposição pública ampla, considera rate limiting adicional e confirma termos dos fornecedores. Coordenadas são transmitidas ao Worker e ADS-B.lol; rotas são indicativas. GitHub Pages não executa PHP. Não há PWA nesta versão. Preferências são locais a cada origem do browser.

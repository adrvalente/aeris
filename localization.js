(()=>{
const rows=`Configurações|Settings|Configuración|Paramètres
Idioma|Language|Idioma|Langue
Sobre AERIS|About AERIS|Acerca de AERIS|À propos d’AERIS
Ecrã completo|Fullscreen|Pantalla completa|Plein écran
Sair do ecrã completo|Exit fullscreen|Salir de pantalla completa|Quitter le plein écran
Modo demonstração|Demo mode|Modo demostración|Mode démonstration
Usar localização|Use location|Usar ubicación|Utiliser la position
Alternar radar / LED|Toggle radar / LED|Alternar radar / LED|Basculer radar / LED
Visualização|View|Vista|Affichage
Radar e divisão do ecrã|Radar and split view|Radar y pantalla dividida|Radar et écran partagé
Painel LED|LED panel|Panel LED|Panneau LED
Identificadores|Labels|Identificadores|Identifiants
Círculos de distância|Range rings|Círculos de distancia|Cercles de distance
Varrimento animado|Animated sweep|Barrido animado|Balayage animé
Temas e personalização|Themes and personalization|Temas y personalización|Thèmes et personnalisation
Tema|Theme|Tema|Thème
Brilho|Brightness|Brillo|Luminosité
Efeito LED|LED effect|Efecto LED|Effet LED
Fino|Fine|Fino|Fin
Normal|Normal|Normal|Normal
Tipo de letra|Font|Fuente|Police
Monoespaçada|Monospace|Monoespaciada|Monospace
Moderna|Modern|Moderna|Moderne
Logótipo|Logo|Logotipo|Logo
Bússola|Compass|Brújula|Boussole
Companhia|Airline|Aerolínea|Compagnie
Moldura|Frame|Marco|Cadre
Fundo|Background|Fondo|Fond
Texto|Text|Texto|Texte
Destaque|Accent|Acento|Accent
Repor personalização|Reset personalization|Restablecer personalización|Réinitialiser la personnalisation
Modo de ecrã completo|Fullscreen mode|Modo de pantalla completa|Mode plein écran
Atualização|Refresh|Actualización|Actualisation
Raio (km)|Radius (km)|Radio (km)|Rayon (km)
Rotação (s)|Rotation (s)|Rotación (s)|Rotation (s)
Latitude|Latitude|Latitud|Latitude
Longitude|Longitude|Longitud|Longitude
Aplicar localização manual|Apply manual location|Aplicar ubicación manual|Appliquer la position manuelle
A AGUARDAR|WAITING|EN ESPERA|EN ATTENTE
A LOCALIZAR|LOCATING|LOCALIZANDO|LOCALISATION
SEM LOCALIZAÇÃO|NO LOCATION|SIN UBICACIÓN|POSITION INCONNUE
SEM AERONAVES|NO AIRCRAFT|SIN AERONAVES|AUCUN AVION
Sem aeronaves|No aircraft|Sin aeronaves|Aucun avion
aeronaves|aircraft|aeronaves|avions
Mais próxima:|Nearest:|Más cercana:|Le plus proche :
Autoriza a localização para iniciar.|Allow location access to start.|Autoriza la ubicación para empezar.|Autorisez la localisation pour commencer.
Nenhuma aeronave detetada neste raio.|No aircraft detected within this radius.|No se detectan aeronaves en este radio.|Aucun avion détecté dans ce rayon.
Atualizado:|Updated:|Actualizado:|Actualisé :
DEMONSTRAÇÃO|DEMO|DEMOSTRACIÓN|DÉMONSTRATION
Dados fictícios|Demo data|Datos ficticios|Données fictives
Rota indisponível|Route unavailable|Ruta no disponible|Route indisponible
A consultar rota…|Looking up route…|Consultando ruta…|Recherche de route…
Modelo indisponível|Model unavailable|Modelo no disponible|Modèle indisponible
Solo|Ground|Tierra|Sol
DADOS DESATUALIZADOS|STALE DATA|DATOS DESACTUALIZADOS|DONNÉES OBSOLÈTES
Dados expirados|Expired data|Datos caducados|Données expirées
A aguardar API|Waiting for API|Esperando API|Attente API
Limite temporário da API|Temporary API limit|Límite temporal de API|Limite temporaire API
Falha de ligação:|Connection failed:|Error de conexión:|Échec de connexion :
Nova tentativa em|Retry in|Nuevo intento en|Nouvel essai dans
Coordenadas inválidas.|Invalid coordinates.|Coordenadas inválidas.|Coordonnées invalides.
Ecrã completo não suportado.|Fullscreen not supported.|Pantalla completa no compatible.|Plein écran non pris en charge.
Geolocalização indisponível. Usa HTTPS ou localhost.|Geolocation unavailable. Use HTTPS or localhost.|Geolocalización no disponible. Usa HTTPS o localhost.|Géolocalisation indisponible. Utilisez HTTPS ou localhost.
podes inserir coordenadas manualmente.|you can enter coordinates manually.|puedes introducir coordenadas manualmente.|vous pouvez saisir les coordonnées manuellement.
NORTE|NORTH|NORTE|NORD
NORDESTE|NORTHEAST|NORESTE|NORD-EST
ESTE|EAST|ESTE|EST
SUDESTE|SOUTHEAST|SURESTE|SUD-EST
SUL|SOUTH|SUR|SUD
SUDOESTE|SOUTHWEST|SUROESTE|SUD-OUEST
OESTE|WEST|OESTE|OUEST
NOROESTE|NORTHWEST|NOROESTE|NORD-OUEST
Dados:|Data:|Datos:|Données :
atualização configurável|configurable refresh|actualización configurable|actualisation configurable
logótipos:|logos:|logotipos:|logos :
rotas indicativas:|indicative routes:|rutas orientativas:|routes indicatives :
(não confirmadas em tempo real).|(not confirmed in real time).|(no confirmadas en tiempo real).|(non confirmées en temps réel).
Alguns mosaicos do mapa indisponíveis.|Some map tiles unavailable.|Algunos mosaicos no disponibles.|Certaines tuiles indisponibles.
Mapa indisponível: não foi possível carregar Leaflet. O radar continua disponível.|Map unavailable: Leaflet could not load. Radar remains available.|Mapa no disponible: no se pudo cargar Leaflet. El radar sigue disponible.|Carte indisponible : Leaflet n’a pas pu être chargé. Le radar reste disponible.`.split('\n').map(x=>x.split('|')).sort((a,b)=>b[0].length-a[0].length);
const sel=document.getElementById('language'), langs=['pt','en','es','fr'];let saved;try{saved=localStorage.getItem('aeris.language')}catch{}sel.value=langs.includes(saved)?saved:langs.includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'pt';const originals=new WeakMap();const pattern=new RegExp(rows.map(r=>r[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');const lookup=new Map(rows.map(r=>[r[0],r]));function translate(n){if(n.parentElement?.closest('script,style,#language,#flight,#airline,#model:not(:empty)') && n.parentElement?.id!=='model')return;let v=n.nodeValue,old=originals.get(n);let source=old&&old.out===v?old.source:v;let out=source.replace(pattern,m=>lookup.get(m)[langs.indexOf(sel.value)]||m);originals.set(n,{source,out});if(v!==out)n.nodeValue=out}function walk(root){if(root.nodeType===3){translate(root);return}const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode())translate(w.currentNode)}function apply(){document.documentElement.lang=sel.value==='pt'?'pt-PT':sel.value;walk(document.body);try{localStorage.setItem('aeris.language',sel.value)}catch{}}sel.addEventListener('change',apply);apply();new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')translate(r.target);else for(const n of r.addedNodes)walk(n)}}).observe(document.body,{subtree:true,childList:true,characterData:true});})();

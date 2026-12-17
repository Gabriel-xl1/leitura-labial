// Categorias do jogo. Para acrescentar palavras, é só escrever na lista, separando por vírgula.
const lista = texto => texto.split(",").map(p => p.trim().replace(/\s+/g, " ")).filter(Boolean);

export const CATEGORIAS = [
  { id: "animais", nome: "Animais", emoji: "🐾", palavras: lista(`
    Cachorro, Gato, Elefante, Girafa, Jacaré, Macaco, Papagaio, Tartaruga, Borboleta, Formiga,
    Cavalo, Galinha, Pinguim, Golfinho, Tubarão, Baleia, Coelho, Raposa, Leão, Tigre,
    Zebra, Camelo, Canguru, Coruja, Morcego, Sapo, Cobra, Lagartixa, Polvo, Caranguejo,
    Ovelha, Porco, Vaca, Bode, Urso, Lobo, Capivara, Tamanduá, Tatu, Onça-pintada,
    Bicho-preguiça, Hipopótamo, Rinoceronte, Avestruz, Pavão, Pombo, Beija-flor, Abelha, Barata, Pernilongo,
    Hamster, Esquilo, Gambá, Arara, Tucano`) },
  { id: "comidas", nome: "Comidas e bebidas", emoji: "🍕", palavras: lista(`
    Pizza, Feijoada, Lasanha, Hambúrguer, Batata frita, Macarrão, Churrasco, Coxinha, Pastel, Pão de queijo,
    Brigadeiro, Pudim, Sorvete, Bolo de chocolate, Pipoca, Arroz e feijão, Farofa, Strogonoff, Tapioca, Acarajé,
    Moqueca, Sushi, Salada, Sopa, Omelete, Panqueca, Queijo, Presunto, Salsicha, Cachorro-quente,
    Café com leite, Suco de laranja, Caipirinha, Cerveja, Refrigerante, Água de coco, Chimarrão, Vitamina de banana, Chocolate quente, Iogurte,
    Paçoca, Beijinho, Goiabada, Doce de leite, Pamonha, Canjica, Empadinha, Torta de limão, Misto-quente, Bife à milanesa`) },
  { id: "frutas", nome: "Frutas e verduras", emoji: "🍉", palavras: lista(`
    Banana, Maçã, Abacaxi, Melancia, Morango, Laranja, Limão, Uva, Manga, Mamão,
    Pera, Pêssego, Ameixa, Kiwi, Goiaba, Maracujá, Jabuticaba, Caju, Abacate, Coco,
    Cereja, Framboesa, Melão, Figo, Caqui, Acerola, Graviola, Tangerina, Alface, Tomate,
    Cenoura, Batata, Cebola, Alho, Beterraba, Brócolis, Couve-flor, Repolho, Pepino, Abobrinha,
    Abóbora, Berinjela, Pimentão, Espinafre, Rúcula, Mandioca, Quiabo, Chuchu, Milho, Ervilha`) },
  { id: "objetos", nome: "Objetos da casa", emoji: "🛋️", palavras: lista(`
    Geladeira, Fogão, Micro-ondas, Liquidificador, Panela de pressão, Frigideira, Garfo, Colher, Faca, Prato,
    Copo, Xícara, Garrafa, Mesa, Cadeira, Sofá, Televisão, Controle remoto, Almofada, Tapete,
    Cortina, Espelho, Travesseiro, Cobertor, Colchão, Guarda-roupa, Cabide, Gaveta, Abajur, Vela,
    Vassoura, Balde, Rodo, Aspirador de pó, Ferro de passar, Máquina de lavar, Varal, Pregador, Sabonete, Escova de dente,
    Papel higiênico, Chuveiro, Toalha, Pente, Tesoura, Martelo, Chave de fenda, Escada, Guarda-chuva, Ventilador,
    Relógio, Tomada, Lixeira, Saca-rolhas, Abridor de lata`) },
  { id: "profissoes", nome: "Profissões", emoji: "👷", palavras: lista(`
    Médico, Professora, Advogado, Contador, Engenheira, Dentista, Enfermeira, Bombeiro, Policial, Motorista,
    Pedreiro, Eletricista, Encanador, Pintor, Marceneiro, Cozinheiro, Garçom, Padeiro, Açougueiro, Confeiteira,
    Cabeleireiro, Manicure, Barbeiro, Costureira, Sapateiro, Jornalista, Fotógrafo, Ator, Cantora, Bailarina,
    Palhaço, Mágico, Piloto de avião, Astronauta, Cientista, Veterinário, Farmacêutico, Psicóloga, Juiz, Político,
    Carteiro, Porteiro, Faxineira, Jardineiro, Agricultor, Pescador, Mecânico, Frentista, Salva-vidas, Detetive,
    Programador, Arquiteta, Bibliotecária, Vendedor, Taxista`) },
  { id: "lugares", nome: "Lugares", emoji: "🏖️", palavras: lista(`
    Praia, Shopping, Supermercado, Hospital, Escola, Igreja, Cinema, Teatro, Museu, Aeroporto,
    Rodoviária, Estação de trem, Padaria, Farmácia, Restaurante, Lanchonete, Banco, Delegacia, Cemitério, Parque de diversões,
    Zoológico, Circo, Estádio de futebol, Academia, Piscina, Fazenda, Sítio, Floresta, Deserto, Montanha,
    Cachoeira, Ilha, Castelo, Caverna, Biblioteca, Salão de beleza, Barbearia, Oficina mecânica, Posto de gasolina, Lava-rápido,
    Elevador, Banheiro, Cozinha, Garagem, Quintal, Varanda, Hotel, Acampamento, Feira livre, Sala de espera`) },
  { id: "mundo", nome: "Países e cidades", emoji: "🌍", palavras: lista(`
    Brasil, Argentina, Portugal, Espanha, França, Itália, Alemanha, Inglaterra, Japão, China,
    Estados Unidos, Canadá, México, Austrália, Egito, África do Sul, Índia, Rússia, Grécia, Holanda,
    Suíça, Chile, Uruguai, Paraguai, Colômbia, Peru, Cuba, Jamaica, Marrocos, Turquia,
    São Paulo, Rio de Janeiro, Salvador, Brasília, Belo Horizonte, Curitiba, Porto Alegre, Florianópolis, Recife, Fortaleza,
    Manaus, Gramado, Foz do Iguaçu, Campos do Jordão, Fernando de Noronha, Paris, Londres, Nova York, Roma, Tóquio,
    Lisboa, Veneza, Las Vegas, Buenos Aires, Dubai`) },
  { id: "filmes", nome: "Filmes e séries", emoji: "🎬", palavras: lista(`
    Titanic, O Rei Leão, Harry Potter, Star Wars, Vingadores, Homem-Aranha, Batman, Avatar, Frozen, Shrek,
    Procurando Nemo, Toy Story, Jurassic Park, Matrix, Forrest Gump, De Volta para o Futuro, E.T., Rocky, Rambo,
    O Poderoso Chefão, King Kong, Gladiador, Piratas do Caribe, Velozes e Furiosos, Missão Impossível, Esqueceram de Mim, Cidade de Deus, Tropa de Elite, O Auto da Compadecida, Central do Brasil,
    Minha Mãe é uma Peça, Barbie, Meu Malvado Favorito, A Era do Gelo, Madagascar, Friends, Game of Thrones, Stranger Things, Breaking Bad, La Casa de Papel,
    Round 6, Grey's Anatomy, Os Simpsons, Chaves, A Grande Família, Sai de Baixo, Wandinha, Black Mirror, The Office, Todo Mundo em Pânico`) },
  { id: "personagens", nome: "Personagens", emoji: "🦸", palavras: lista(`
    Mickey, Pato Donald, Pateta, Branca de Neve, Cinderela, Bela Adormecida, Chapeuzinho Vermelho, Lobo Mau, Três Porquinhos, Peter Pan,
    Pinóquio, Aladim, Pequena Sereia, Mônica, Cebolinha, Cascão, Magali, Chico Bento, Saci-Pererê, Curupira,
    Super-Homem, Mulher-Maravilha, Hulk, Capitão América, Homem de Ferro, Thor, Coringa, Darth Vader, Bob Esponja, Scooby-Doo,
    Pica-Pau, Pernalonga, Tom e Jerry, Popeye, Pantera Cor-de-Rosa, Garfield, Snoopy, Pikachu, Super Mario, Sonic,
    Seu Madruga, Dona Florinda, Kiko, Chapolin Colorado, Visconde de Sabugosa, Emília, Papai Noel, Coelhinho da Páscoa, Drácula, Frankenstein,
    Sherlock Holmes, James Bond, Zorro, Robin Hood, Tarzan`) },
  { id: "famosos", nome: "Famosos", emoji: "⭐", palavras: lista(`
    Silvio Santos, Xuxa, Faustão, Luciano Huck, Ana Maria Braga, Hebe Camargo, Gugu Liberato, Ratinho, Rodrigo Faro, Fátima Bernardes,
    Pelé, Neymar, Ronaldinho Gaúcho, Romário, Ayrton Senna, Marta, Guga, Messi, Cristiano Ronaldo, Michael Jordan,
    Roberto Carlos, Ivete Sangalo, Anitta, Caetano Veloso, Gilberto Gil, Elis Regina, Tim Maia, Raul Seixas, Rita Lee, Cazuza,
    Marília Mendonça, Gusttavo Lima, Zeca Pagodinho, Chitãozinho e Xororó, Zezé Di Camargo, Michael Jackson, Madonna, Beyoncé, Lady Gaga, Elvis Presley,
    Fernanda Montenegro, Tony Ramos, Rodrigo Santoro, Wagner Moura, Paulo Gustavo, Tatá Werneck, Charlie Chaplin, Brad Pitt, Angelina Jolie, Leonardo DiCaprio,
    Albert Einstein, Santos Dumont, Tarsila do Amaral, Machado de Assis, Maurício de Sousa`) },
  { id: "musicas", nome: "Músicas", emoji: "🎵", palavras: lista(`
    Garota de Ipanema, Aquarela do Brasil, Evidências, Parabéns pra Você, Hino Nacional, Atirei o Pau no Gato, Ciranda Cirandinha, Asa Branca, Ai Se Eu Te Pego, Macarena,
    Ilariê, Detalhes, Emoções, Eduardo e Mônica, Faroeste Caboclo, Pais e Filhos, Tempo Perdido, Metamorfose Ambulante, Maluco Beleza, Anna Júlia,
    Mulher de Fases, Trem das Onze, Trem-Bala, Águas de Março, Como Nossos Pais, País Tropical, Mas Que Nada, Sozinho, Fio de Cabelo, Boate Azul,
    O Menino da Porteira, É o Amor, Pense em Mim, Infiel, Show das Poderosas, Festa, Poeira, Descobridor dos Sete Mares, Primavera, Borbulhas de Amor,
    Thriller, Billie Jean, Imagine, Yesterday, Hey Jude, Bohemian Rhapsody, Dancing Queen, Despacito, Noite Feliz, Jingle Bells`) },
  { id: "instrumentos", nome: "Instrumentos e ritmos", emoji: "🎸", palavras: lista(`
    Violão, Guitarra, Bateria, Piano, Teclado, Flauta, Saxofone, Trompete, Violino, Violoncelo,
    Harpa, Sanfona, Gaita, Pandeiro, Cavaquinho, Berimbau, Tambor, Triângulo, Cuíca, Tamborim,
    Chocalho, Contrabaixo, Clarinete, Trombone, Banjo, Ukulele, Agogô, Atabaque, Surdo, Castanhola,
    Samba, Forró, Pagode, Sertanejo, Funk, Axé, Frevo, Bossa nova, Rock, Reggae,
    Valsa, Tango, Salsa, Lambada, Jazz, Ópera, Maracatu, Baião, Hip-hop, Música clássica`) },
  { id: "esportes", nome: "Esportes", emoji: "⚽", palavras: lista(`
    Futebol, Vôlei, Basquete, Tênis, Natação, Ginástica, Judô, Karatê, Boxe, Capoeira,
    Surfe, Skate, Ciclismo, Corrida, Maratona, Atletismo, Handebol, Beisebol, Golfe, Hipismo,
    Esgrima, Tiro com arco, Halterofilismo, Patinação, Esqui, Hóquei, Rugby, Futebol americano, Pingue-pongue, Peteca,
    Xadrez, Sinuca, Boliche, Fórmula 1, Paraquedismo, Asa-delta, Mergulho, Remo, Vela olímpica, Escalada,
    Salto com vara, Cabo de guerra, Queimada, Futsal, Vôlei de praia, Copa do Mundo, Olimpíadas, Pênalti, Gol de bicicleta, Cartão vermelho`) },
  { id: "acoes", nome: "Ações", emoji: "🏃", palavras: lista(`
    Correr, Pular, Dançar, Cantar, Dormir, Acordar, Comer, Beber, Cozinhar, Lavar a louça,
    Varrer a casa, Passar roupa, Tomar banho, Escovar os dentes, Pentear o cabelo, Fazer a barba, Chorar, Rir, Gritar, Cochichar,
    Espirrar, Tossir, Bocejar, Roncar, Beijar, Abraçar, Aplaudir, Assobiar, Nadar, Pescar,
    Dirigir, Estacionar, Andar de bicicleta, Empinar pipa, Jogar bola, Soltar pum, Tirar foto, Mandar mensagem, Pagar boleto, Fazer compras,
    Trocar o pneu, Trocar fralda, Passear com o cachorro, Regar as plantas, Pintar a parede, Subir a escada, Escorregar, Tropeçar, Pedir carona, Furar a fila`) },
  { id: "expressoes", nome: "Expressões e ditados", emoji: "💬", palavras: lista(`
    Pagar o pato, Chutar o balde, Engolir sapo, Viajar na maionese, Pisar na bola, Quebrar o galho, Pagar mico, Segurar vela, Dar bolo, Enfiar o pé na jaca,
    Cara de pau, Pão-duro, Mão de vaca, Dedo-duro, Puxa-saco, Pé-frio, Maria vai com as outras, Amigo da onça, Conversa fiada, História pra boi dormir,
    Lágrimas de crocodilo, Com a faca e o queijo na mão, Abrir o coração, Cabeça nas nuvens, Barata tonta, Tempestade em copo d'água, A vaca foi pro brejo, Água mole em pedra dura, Quem ri por último ri melhor, Deus ajuda quem cedo madruga,
    Cada macaco no seu galho, Filho de peixe peixinho é, Quem não tem cão caça com gato, Santo de casa não faz milagre, Mais vale um pássaro na mão, A pressa é inimiga da perfeição, Quem canta seus males espanta, Casa de ferreiro espeto de pau, De grão em grão, Em boca fechada não entra mosca,
    Onde há fumaça há fogo, Pimenta nos olhos dos outros, Saudade não tem idade, Bater as botas, Dar com a língua nos dentes, Fazer vaquinha, Lavar roupa suja, Matar dois coelhos, Procurar pelo em ovo, Soltar a franga`) },
  { id: "frases", nome: "Frases do dia a dia", emoji: "🗣️", palavras: lista(`
    Bom dia, Boa noite, Tudo bem com você?, Que horas são?, Estou com fome, Estou com sono, Quero ir embora, Cadê meu celular?, Passa o sal, Fecha a porta,
    Apaga a luz, Aumenta o som, Abaixa o volume, Me dá um abraço, Eu te amo, Feliz aniversário, Feliz Ano Novo, Parabéns, Muito obrigado, Com licença,
    Me desculpa, Não fui eu, Foi sem querer, Deixa comigo, Estou chegando, Espera um pouco, Vem comer, A comida está pronta, Acabou a água, Acabou o papel,
    Qual é a senha do wi-fi?, Aceita cartão?, Divide no crédito, Faz um pix, Que calor, Que frio, Vai chover, Bora pra praia, Hoje é sexta-feira, Amanhã é segunda,
    Não aguento mais, Deu ruim, Deu certo, Você está linda, Fala mais devagar, Não entendi nada, Repete por favor, Olha o passarinho, Sextou, Saudade de você`) },
  { id: "corpo", nome: "Corpo e roupas", emoji: "👕", palavras: lista(`
    Cabeça, Cabelo, Orelha, Nariz, Boca, Língua, Dente, Pescoço, Ombro, Cotovelo,
    Mão, Dedo, Unha, Barriga, Umbigo, Costas, Bumbum, Joelho, Tornozelo, Pé,
    Sobrancelha, Bigode, Barba, Coração, Pulmão, Cérebro, Camiseta, Calça jeans, Bermuda, Vestido,
    Saia, Blusa de frio, Jaqueta, Terno, Gravata, Cueca, Calcinha, Sutiã, Meia, Sapato,
    Tênis de corrida, Chinelo, Bota, Salto alto, Boné, Chapéu, Óculos de sol, Brinco, Colar, Pulseira,
    Biquíni, Sunga, Pijama, Luva, Cachecol`) },
  { id: "marcas", nome: "Marcas", emoji: "🏷️", palavras: lista(`
    Coca-Cola, Guaraná Antarctica, McDonald's, Burger King, Habib's, Nestlé, Garoto, Cacau Show, Sadia, Perdigão,
    Havaianas, Nike, Adidas, Olympikus, Natura, O Boticário, Avon, Renner, Riachuelo, Casas Bahia,
    Magazine Luiza, Mercado Livre, Americanas, Shopee, Netflix, YouTube, WhatsApp, Instagram, Facebook, TikTok,
    Google, Apple, Samsung, Motorola, Microsoft, Volkswagen, Fiat, Chevrolet, Toyota, Ferrari,
    Petrobras, Banco do Brasil, Itaú, Bradesco, Nubank, Uber, iFood, Bombril, Omo, Danone`) },
  { id: "transportes", nome: "Transportes", emoji: "🚗", palavras: lista(`
    Carro, Ônibus, Caminhão, Moto, Bicicleta, Avião, Helicóptero, Navio, Barco, Canoa,
    Jangada, Submarino, Trem, Metrô, Bonde, Táxi, Ambulância, Carro de bombeiro, Viatura, Trator,
    Foguete, Patinete, Patins, Carroça, Charrete, Balão, Teleférico, Jet ski, Lancha, Iate,
    Kombi, Fusca, Van escolar, Triciclo, Carrinho de bebê, Cadeira de rodas, Carrinho de mão, Escada rolante, Trio elétrico, Nave espacial`) },
];

/** Aceita uma palavra por linha ou separadas por vírgula; tira repetidas. */
export function lerMinhasPalavras(texto) {
  const vistas = new Set();
  return texto.split(/[\n,;]/).map(p => p.trim().replace(/\s+/g, " ").slice(0, 60)).filter(p => {
    const chave = p.toLocaleLowerCase("pt-BR");
    if (!p || vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
}

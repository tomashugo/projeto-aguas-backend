# Backend Arias

_Otimizando sua força de trabalho operacional_

---

## Sobre

O Arias é uma ferramenta de gestão de notas de serviço de campo além de um motor de otimização de rotas de serviços de _utilities_ diminuindo o km rodado, garantindo a execução dos serviços prioritários e utilizando da melhor forma os _skills_ da mão-de-obra utilizada em campo.

A ferramenta implementa os seguintes algoritmos:

### 1. TSP – Travelling Salesman Problem (Problema do Caixeiro Viajante)

O TSP é o problema base da otimização de rotas. Dado um conjunto de n endereços e as distâncias entre cada par delas, o objetivo é encontrar o caminho mais curto que visita todas os endereços exatamente uma vez e retorna ao ponto de origem.

Exemplo: Planejar uma rota única de um técnico, vendedor ou entregador que precisa visitar vários pontos e voltar à base.

### 2. CVRP – Capacitated Vehicle Routing Problem (Problema de Roteamento de Veículos com Capacidade)

É uma generalização do TSP. Agora há vários veículos, cada um com uma capacidade máxima de carga (ou volume). Todos partem de um depósito central e devem atender a um conjunto de clientes, respeitando a capacidade do veículo e minimizando o custo total das rotas.

Exemplo: Um centro de distribuição precisa atender clientes com diferentes demandas, usando caminhões que não podem ultrapassar certa tonelagem.

### 3. VRPTW – Vehicle Routing Problem with Time Windows (Roteamento de Veículos com Janelas de Tempo)

É o CVRP com uma restrição adicional de horário: cada cliente só pode ser atendido dentro de um intervalo de tempo específico (janela de tempo).
O veículo pode chegar antes e esperar, mas não pode chegar depois do horário limite.

Exemplos: Entregas que só podem ocorrer entre 8h e 12h. Leitura de medidores, manutenções, coletas agendadas, etc.

### 4. MDHVRPTW – Multi-Depot Heterogeneous Vehicle Routing Problem with Time Windows

É a versão mais completa e realista do problema de roteamento.
Ela combina múltiplas variações:

| Sigla   | Significado               | Explicação                                                                                                                                 |
| ------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **MD**  | *Multi-Depot*             | Existem **vários depósitos ou bases** de onde os veículos partem (ex: várias garagens regionais).                                          |
| **H**   | *Heterogeneous Fleet*     | A frota é **heterogênea**, ou seja, há veículos diferentes — vans, caminhões, motos — com **custos, capacidades e velocidades distintas**. |
| **VRP** | *Vehicle Routing Problem* | O núcleo é o problema de roteamento clássico.                                                                                              |
| **TW**  | *Time Windows*            | Cada cliente ainda possui **restrições de horário** para atendimento.                                                                      |

Exemplo: Empresa de serviços elétricos com bases em várias cidades, frota mista (carros, caminhonetes, motos), e clientes que devem ser visitados em horários específicos.

### 5. PDPTW – Pickup and Delivery Problem with Time Windows

Este modelo adiciona o conceito de coletas e entregas pareadas — ou seja, cada rota deve pegar um item (ou passageiro) em um ponto A e entregá-lo em outro ponto B, respeitando a ordem (pickup antes do delivery) e as janelas de tempo de ambos.

Exemplos: 

- Aplicativos de transporte de passageiros (Uber, 99): o motorista precisa buscar e deixar cada passageiro no horário.
- Logística reversa: coleta de produtos usados em clientes e entrega na fábrica dentro de horários definidos.

### Resumo Comparativo de todos os Algoritmos

| Problema     | Múltiplos veículos | Capacidade | Múltiplos depósitos | Frota heterogênea | Janelas de tempo | Coleta e entrega |
| ------------ | ------------------ | ---------- | ------------------- | ----------------- | ---------------- | ---------------- |
| **TSP**      | ❌                  | ❌          | ❌                   | ❌                 | ❌                | ❌                |
| **CVRP**     | ✅                  | ✅          | ❌                   | ❌                 | ❌                | ❌                |
| **VRPTW**    | ✅                  | ✅          | ❌                   | ❌                 | ✅                | ❌                |
| **MDHVRPTW** | ✅                  | ✅          | ✅                   | ✅                 | ✅                | ❌                |
| **PDPTW**    | ✅                  | ✅          | ❌                   | ❌                 | ✅                | ✅                |

export default {
  // mongoUrl: 'mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority',
  // mongoUrl: 'mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/light-manutencao-telemetria?retryWrites=true&w=majority',
  mongoUrl:
    process.env.MONGO_URL ??
    "mongodb://localhost:27017/light-manutencao-telemetria",
  // mongoUrl: process.env.MONGO_URL ?? 'mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/light-manutencao-telemetria?retryWrites=true&w=majority',
  port: 5050,
  jwtSecret: process.env.JWT_SECRET ?? "kkis84$855asd990234na-##0ka@odj24",
  fullPath: process.env.FULL_PATH ?? "/home/tomas/dev/backend-aguas",
  vroomApiUrl: process.env.VROOM_API_URL ?? "http://localhost:3000",
  vroomApiKey: process.env.VROOM_API_KEY ?? "",
  geocodingApiKey: process.env.GEOCODING_API_KEY ?? "",
};

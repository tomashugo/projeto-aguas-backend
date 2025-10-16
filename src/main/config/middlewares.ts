import { type Express } from "express";
import { cors, myUrlEncoded } from "../middlewares";

export default (app: Express): void => {
  app.use(cors);
  // app.use(myBodyParser) // Removido para evitar conflito com multipart/form-data
  // app.use(contentType)
  app.use(myUrlEncoded);
};

import { ServerError } from "../../errors/server-error";
import { UnauthorizedError } from "../../errors/unauthorized-error";

import { type HttpResponse } from "../../protocols";

export const download = (file: any): HttpResponse => ({
  statusCode: 200,
  file,
  body: "download",
});

export const badRequest = (error: Error): HttpResponse => ({
  statusCode: 400,
  body: error,
});

export const unauthorized = (): HttpResponse => ({
  statusCode: 401,
  body: new UnauthorizedError(),
});

export const serverError = (error: Error): HttpResponse => ({
  statusCode: 500,
  body: new ServerError(error.stack),
});

export const ok = (data: any): HttpResponse => ({
  statusCode: 200,
  body: data,
});

export const notFound = (error: Error): HttpResponse => ({
  statusCode: 404,
  body: error,
});

export const forbidden = (error: Error): HttpResponse => ({
  statusCode: 403,
  body: error,
});

export const conflict = (error: Error): HttpResponse => ({
  statusCode: 409,
  body: error,
});

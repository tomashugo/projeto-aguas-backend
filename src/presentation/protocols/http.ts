export interface HttpRequest {
  file?: any
  files?: any[] | undefined
  body?: any
  params?: any
}

export interface HttpResponse {
  statusCode: number
  body: any
  file?: any
}

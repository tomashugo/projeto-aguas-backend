export interface HttpRequest {
  file?: any
  files?: any[]
  body?: any
  params?: any
}

export interface HttpResponse {
  statusCode: number
  body: any
  file?: any
}

export interface AsyncValidation {
  validate (input: any): Promise<Error | null>
}

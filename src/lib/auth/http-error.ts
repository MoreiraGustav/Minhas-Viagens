// Erro com status HTTP, convertido em resposta JSON por `withAdmin`
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

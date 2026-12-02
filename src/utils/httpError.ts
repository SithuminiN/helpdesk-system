// Error format agreed in docs/api-contract.md: { error: { code, message } }
export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

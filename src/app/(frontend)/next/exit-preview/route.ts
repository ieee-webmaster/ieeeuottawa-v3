import { setDraftMode } from '../setDraftMode'

export async function GET(): Promise<Response> {
  await setDraftMode(false)
  return new Response('Draft mode is disabled')
}

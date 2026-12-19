import { catalog } from '../site';
export function GET() {
  return Response.json({ revision: catalog.revision });
}

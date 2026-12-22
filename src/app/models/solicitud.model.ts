export interface Solicitud {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export type SolicitudInput = Pick<Solicitud, 'userId' | 'title' | 'body'>;

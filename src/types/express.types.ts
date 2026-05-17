import type { Request, Response, NextFunction } from 'express';

export type TypedRequestBody<B> = Request<Record<string, string>, unknown, B>;
export type TypedRequestQuery<Q extends Record<string, string>> = Request<
  Record<string, string>,
  unknown,
  unknown,
  Q
>;
export type TypedRequestParams<P extends Record<string, string>> = Request<P>;
export type TypedRequest<P extends Record<string, string>, B, Q extends Record<string, string>> =
  Request<P, unknown, B, Q>;

export type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;
export type SyncHandler = (req: Request, res: Response, next: NextFunction) => void;
export type RequestHandler = AsyncHandler | SyncHandler;

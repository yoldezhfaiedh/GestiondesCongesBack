import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  use(req: Request, res: Response, next: NextFunction) {
    try {
      const { authorization }: any = req.headers;
      if (!authorization || authorization.trim() === '') {
        throw new UnauthorizedException('Please provide token');
      }
      const token = authorization.replace(/bearer/gim, '').trim();

      // Vérifiez et décodez le token JWT
      const decoded = this.jwtService.verify(token);
      
      // Stockez les informations de l'utilisateur dans req.user
      req.user = decoded?.user;
      
      // Passez au prochain middleware
      next();
   
    } catch (err) {
      // Si le token est invalide, lancez une exception UnauthorizedException
      throw new UnauthorizedException('Invalid token');
    }
  }
}

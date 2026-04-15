import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = request.headers.authorization?.split(' ')[1]; // Extraction du token JWT depuis l'en-tête Authorization

        if (!token) {
            throw new UnauthorizedException('Token is missing');
        }

        try {
            const jwtOptions = {
                secret:"secret", // Clé secrète pour la vérification du JWT
            };
            console.log(process.env.JWT_KEY)
            const decodedToken = this.jwtService.verify(token, jwtOptions); // Vérification et décodage du token JWT
            // Vérification si le token contient la revendication de rôle et si le rôle est "admin"
            if (decodedToken?.user?.Role !== 'admin') {
                throw new UnauthorizedException('Unauthorized access');
            }
            // Si le rôle est "admin", autorise l'accès
            return true;
        } catch (error) {
            console.error('Error decoding or verifying JWT token:', error);
            throw new UnauthorizedException('Invalid token');
        }
    }
}


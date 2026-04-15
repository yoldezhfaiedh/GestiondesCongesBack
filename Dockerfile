# Utiliser l'image officielle de Node.js avec la version spécifiée comme image de base
FROM node:20.10.0

# Définir le répertoire de travail dans le conteneur
WORKDIR /src

# Copier package.json et package-lock.json (s'ils existent) dans le répertoire de travail
COPY package*.json ./

# Installer les dépendances de l'application
RUN npm install

# Copier le reste du code de l'application dans le répertoire de travail
COPY . .

# Exposer le port sur lequel votre application NestJS écoute (par défaut 5000)
EXPOSE 5000

# Commande pour exécuter votre application NestJS en mode développement
CMD [ "npm", "run", "start" ]

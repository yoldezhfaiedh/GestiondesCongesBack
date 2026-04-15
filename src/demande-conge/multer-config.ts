import { diskStorage } from 'multer';
import { extname } from 'path';

const storage = diskStorage({
    destination: './uploads', // Répertoire de stockage des fichiers
    filename: (req, file, cb) => {
        // Générez un nom de fichier unique avec son extension
        const uniqueSuffix = Date.now() + '-' + Math.random().toString(36).substring(2, 15);
        const extension = extname(file.originalname);
        const filename = `${file.fieldname}-${uniqueSuffix}${extension}`;
        cb(null, filename);
    },
});

const multerOptions = {
    storage,
};

export default multerOptions;

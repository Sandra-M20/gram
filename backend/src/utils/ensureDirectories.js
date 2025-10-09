import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Ensure required directories exist
 */
export const ensureDirectories = () => {
  const directories = [
    path.join(__dirname, '../../uploads'),
    path.join(__dirname, '../../uploads/complaints'),
    path.join(__dirname, '../../uploads/permits'),
    path.join(__dirname, '../../uploads/profiles'),
    path.join(__dirname, '../../uploads/certificates'),
    path.join(__dirname, '../../uploads/payments'),
    path.join(__dirname, '../../uploads/resumes'),
    path.join(__dirname, '../../uploads/logos'),
    path.join(__dirname, '../../uploads/waste'),
    path.join(__dirname, '../../uploads/weather')
  ];

  directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`✅ Created directory: ${dir}`);
    }
  });
};

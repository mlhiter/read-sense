import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const publicDir = path.join(projectRoot, 'public');

// 复制 manifest.json 到 dist 目录
const manifestSrc = path.join(publicDir, 'manifest.json');
const manifestDest = path.join(distDir, 'manifest.json');

if (fs.existsSync(manifestSrc)) {
  fs.copyFileSync(manifestSrc, manifestDest);
  console.log('✓ Copied manifest.json to dist/');
} else {
  console.error('✗ manifest.json not found in public/');
}

// 创建简单的图标文件（如果不存在）
const iconsDir = path.join(distDir, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// 创建占位符图标
const iconSizes = [16, 32, 48, 128];
iconSizes.forEach(size => {
  const iconPath = path.join(iconsDir, `icon-${size}.png`);
  if (!fs.existsSync(iconPath)) {
    // 创建一个简单的SVG图标并转换为PNG的占位符
    // 这里我们只创建一个空文件作为占位符
    fs.writeFileSync(iconPath, '');
    console.log(`✓ Created placeholder icon-${size}.png`);
  }
});

console.log('✓ Extension build prepared!');
console.log(`✓ Load the extension from: ${distDir}`);
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

/**
 * 默认集合目录名。
 *
 * 历史：产品早期版本（Bruno）把默认集合放在 ~/Documents/bruno。
 * 现在产品名为 TanyunAPI，默认目录随之改为 ~/Documents/TanyunAPI。
 *
 * 兼容策略（一次性迁移，不丢数据）：
 *   1. 新目录已存在 → 直接用新目录
 *   2. 旧目录存在、新目录不存在 → 把旧目录整体改名为新目录（同盘 rename，原子操作）
 *      - 改名失败（跨设备/占用/权限）时回落到沿用旧目录，保证数据可见
 *   3. 两者都不存在 → 创建新目录
 *   4. 新目录不可写 → 回落到应用数据目录
 */
const LEGACY_DIR_NAME = 'bruno';
const APP_DIR_NAME = 'TanyunAPI';

const isDirectory = (target) => {
  try {
    return fs.existsSync(target) && fs.statSync(target).isDirectory();
  } catch (error) {
    console.warn(`Failed to inspect directory at ${target}:`, error.message);
    return false;
  }
};

const isWritableDirectory = (target) => {
  try {
    fs.mkdirSync(target, { recursive: true });
    fs.accessSync(target, fs.constants.W_OK);
    return true;
  } catch (error) {
    console.warn(`Failed to prepare directory at ${target}:`, error.message);
    return false;
  }
};

/**
 * 把旧品牌目录迁移到新名称。
 *
 * 触发条件：旧目录存在。
 *   - 新目录不存在            → 直接改名
 *   - 新目录存在但是【空目录】→ 先删掉这个空壳再改名（避免升级时新目录被别处提前创建导致数据没跟过来）
 *   - 新目录存在且非空        → 不动，沿用新目录（防止覆盖用户已有数据）
 *
 * rename 是同一文件系统内的原子改名，不复制字节，因此快且不会产生半截状态。
 *
 * @returns {string|null} 迁移后应使用的目录；无需迁移时返回 null
 */
const migrateLegacyDirectory = (legacyPath, preferredPath) => {
  if (!isDirectory(legacyPath)) {
    return null;
  }

  if (fs.existsSync(preferredPath)) {
    if (!isDirectory(preferredPath)) {
      // 同名文件占位：无法迁移，保留旧目录，避免误删用户文件
      console.warn(`Preferred location ${preferredPath} exists but is not a directory, keeping legacy path`);
      return legacyPath;
    }
    let isEmpty = false;
    try {
      isEmpty = fs.readdirSync(preferredPath).length === 0;
    } catch (error) {
      console.warn(`Failed to inspect ${preferredPath}:`, error.message);
    }
    if (!isEmpty) {
      return null;
    }
    try {
      // 只删空目录，不递归，绝不会波及其他内容
      fs.rmdirSync(preferredPath);
    } catch (error) {
      console.warn(`Could not remove empty placeholder ${preferredPath}:`, error.message);
      return legacyPath;
    }
  }

  try {
    fs.renameSync(legacyPath, preferredPath);
    console.info(`Migrated default location: ${legacyPath} -> ${preferredPath}`);
    return preferredPath;
  } catch (error) {
    // EXDEV（跨设备）、EPERM/EBUSY（被占用）等：改名不可行时保留旧目录继续用，避免用户找不到集合
    console.warn(`Could not migrate ${legacyPath} to ${preferredPath}, keeping legacy path:`, error.message);
    return legacyPath;
  }
};

/**
 * 返回新建工作区/集合的默认位置。
 */
function resolveDefaultLocation() {
  const documentsPath = app.getPath('documents');
  const legacyPath = path.join(documentsPath, LEGACY_DIR_NAME);
  const preferredPath = path.join(documentsPath, APP_DIR_NAME);

  const migrated = migrateLegacyDirectory(legacyPath, preferredPath);
  if (migrated) {
    return migrated;
  }

  if (isWritableDirectory(preferredPath)) {
    return preferredPath;
  }

  const userDataPath = app.getPath('userData');
  if (isWritableDirectory(userDataPath)) {
    return userDataPath;
  }

  throw new Error('Failed to create default location');
}

/**
 * 判断给定路径是否仍是旧品牌的默认目录（用于刷新已持久化的历史值）。
 * 只认「旧默认目录」这一个精确形态，不影响用户自选的其它路径。
 */
function isLegacyDefaultLocation(dirPath) {
  if (!dirPath) {
    return false;
  }
  const normalized = path.normalize(dirPath);
  const legacyDefault = path.join(app.getPath('documents'), LEGACY_DIR_NAME);
  return normalized.toLowerCase() === path.normalize(legacyDefault).toLowerCase();
}

module.exports = { resolveDefaultLocation, isLegacyDefaultLocation, APP_DIR_NAME, LEGACY_DIR_NAME };

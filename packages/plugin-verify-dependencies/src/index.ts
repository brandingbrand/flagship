import {
  AlignDepsOptions,
  definePlugin,
  fs,
  logger,
  path,
} from '@brandingbrand/code-cli-kit';
import semver from 'semver';

/**
 * Profile configuration containing dependency requirements and restrictions based on React Native version.
 * @see ./profile
 */
import profile, { getProfile } from './profile';
import type { DependencySpec, PackageJsonType } from './types';

async function getPackageJson(
  packageName: string,
): Promise<PackageJsonType | null> {
  try {
    let currentDir = process.cwd();
    while (currentDir !== path.parse(currentDir).root) {
      const packagePath = path.join(
        currentDir,
        'node_modules',
        packageName,
        'package.json',
      );
      if (await fileExists(packagePath)) {
        const packageJsonContent = await fs.readFile(packagePath, 'utf-8');
        return JSON.parse(packageJsonContent) as PackageJsonType;
      }
      currentDir = path.dirname(currentDir);
    }
    // signal null without reporting error if package isn't found. let caller handle it.
    return null;
  } catch (error) {
    logger.error(
      `Error retrieving package.json for ${packageName}`,
      'verify-deps',
    );
    logger.error(error as any, 'verify-deps');
    return null;
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function getPackageKey(
  devOnly: boolean = false,
): 'dependencies' | 'devDependencies' {
  return devOnly ? 'devDependencies' : 'dependencies';
}

function updateDependency(
  pkgJson: PackageJsonType,
  packageName: string,
  profile: DependencySpec,
): void {
  const key = getPackageKey(profile.devOnly);
  pkgJson[key] = pkgJson[key] || {};
  pkgJson[key][packageName] = profile.updateVersion ?? profile.version;
  logger.info(`Set ${packageName} to version ${pkgJson[key][packageName]} in ${key}`, 'verify-deps');
  // As a safety, remove from the dependency type it shouldn't belong to.
  const inverseKey = getPackageKey(!profile.devOnly);
  delete pkgJson[inverseKey]?.[packageName];
}

function removeDependency(pkgJson: PackageJsonType, packageName: string): void {
  if (pkgJson.dependencies && packageName in pkgJson.dependencies) {
    delete pkgJson.dependencies[packageName];
    logger.info(`Removed dependency ${packageName} from dependencies`, 'verify-deps');
  }
  if (pkgJson.devDependencies && packageName in pkgJson.devDependencies) {
    delete pkgJson.devDependencies[packageName];
    logger.info(`Removed dependency ${packageName} from devDependencies`, 'verify-deps');
  }
}

export default definePlugin<{}, AlignDepsOptions>({
  common: async (_: any, options: AlignDepsOptions): Promise<void> => {
    const rnProfile = getProfile(options.profile) || profile;
    const rootPkgPath = path.project.resolve('package.json');
    const rootPkgJson: PackageJsonType = JSON.parse(
      await fs.readFile(rootPkgPath, 'utf-8'),
    );


    function getDeclaredVersion(
      packageName: string,
    ): unknown {
      const isDevOnly = !!rnProfile[packageName]?.devOnly;
      return rootPkgJson[getPackageKey(isDevOnly)]?.[packageName]
        ?? rootPkgJson[getPackageKey(!isDevOnly)]?.[packageName];
    }

    function isDeclared(
      packageName: string,
    ): boolean {
      return Boolean(getDeclaredVersion(packageName));
    }

    logger.info(`Verifying project dependencies for React Native version: ${options.profile}`, 'verify-deps');

    for (const [depName, depConfig] of Object.entries(rnProfile)) {
      if (!semver.validRange(depConfig.version)) {
        throw new Error(
          `Invalid version range in profile for '${depName}'. Please report this as a bug.`,
        );
      }
    }

    // First handle capabilities for required or existing dependencies
    for (const [depName, depConfig] of Object.entries(rnProfile)) {
      // Only process capabilities if the package is required or already exists
      if (
        depConfig.capabilities?.length &&
        (depConfig.required || isDeclared(depName))
      ) {
        logger.debug(`Checking capabilities of '${depName}'`, 'verify-deps');
        for (const capability of depConfig.capabilities) {
          const capabilityConfig = rnProfile[
            capability
          ];
          if (capabilityConfig && !isDeclared(capability)) {
            logger.warn(
              `Missing capability '${capability}' required by '${depName}'`,
              'verify-deps',
            );
            if (options.fix) {
              updateDependency(
                rootPkgJson,
                capability,
                capabilityConfig,
              );
            }
          }
        }
      }
    }

    // Then handle regular dependency checks
    for (const [depName, depConfig] of Object.entries(rnProfile)) {
      try {
        logger.debug(`Checking package: '${depName}'`, 'verify-deps');

        if (!isDeclared(depName)) {
          if (depConfig.required) {
            logger.warn(`Missing required dependency '${depName}'.`, 'verify-deps');
            if (options.fix) {
              updateDependency(rootPkgJson, depName, depConfig);
            }
          }

          continue;
        }

        if (depConfig.banned) {
          logger.warn(`Found disallowed package '${depName}'.`, 'verify-deps');
          if (options.fix) {
            removeDependency(rootPkgJson, depName);
          }

          continue;
        }

        const expectedKey = getPackageKey(depConfig.devOnly);
        const otherKey = getPackageKey(!depConfig.devOnly);

        const sectionMismatch =
          !rootPkgJson[expectedKey]?.[depName]
          || Boolean(rootPkgJson[otherKey]?.[depName]);
        if (sectionMismatch) {
          logger.warn(
            `Expected '${depName}' to be declared as '${expectedKey}', but found in '${otherKey}'.`,
            'verify-deps',
          );
        }

        const declaredVersion = getDeclaredVersion(depName);
        const declaredRange = typeof declaredVersion === 'string'
          ? semver.validRange(declaredVersion)
          : null;
        // validRange check for the profile before dependency checks ensure this will return non-null
        const profileRange = semver.validRange(depConfig.version)!;

        const rangeMismatch = declaredRange && !semver.subset(declaredRange, profileRange);
        if (rangeMismatch) {
          logger.warn(
            `Dependency range mismatch for '${depName}': expected '${depConfig.version}', found '${String(declaredVersion)}'.`,
            'verify-deps',
          );
        }

        const depPkgData = await getPackageJson(depName);
        const installedVersion = depPkgData?.version;
        const coercedInstalledVersion = installedVersion
          ? semver.coerce(installedVersion)?.version
          : null;
        if (!coercedInstalledVersion) {
          logger.warn(
            `Unable to determine installed version for '${depName}'. Ensure 'node_modules' is up to date.`,
            'verify-deps',
          );
        }

        const versionMismatch = installedVersion &&
          coercedInstalledVersion &&
          !semver.satisfies(
            coercedInstalledVersion,
            depConfig.version,
          );

        if (versionMismatch) {
          logger.warn(
            `Dependency version mismatch for '${depName}': expected '${depConfig.version}', found '${installedVersion}'.`,
            'verify-deps',
          );
        }

        if (sectionMismatch || rangeMismatch || versionMismatch) {
          if (options.fix) {
            updateDependency(
              rootPkgJson,
              depName,
              depConfig,
            );
          }
        } else {

          logger.debug(`Project satisfies requirement for '${depName}': '${depConfig.version}'`, 'verify-deps');
        }

      } catch (error) {
        logger.error(
          `Error checking package: ${depName} - ${(error as any).message}`,
          'verify-deps',
        );
      }
    }


    if (options.fix) {
      // sort dependencies and add trailing newline to align with yarn's formatting
      rootPkgJson.dependencies = Object.fromEntries(
        Object.entries(rootPkgJson.dependencies || {}).sort(([a], [b]) => a.localeCompare(b))
      );
      rootPkgJson.devDependencies = Object.fromEntries(
        Object.entries(rootPkgJson.devDependencies || {}).sort(([a], [b]) => a.localeCompare(b))
      );
      const pkgJsonStr = JSON.stringify(rootPkgJson, null, 2) + '\n';

      await fs.writeFile(
        rootPkgPath,
        pkgJsonStr,
        'utf-8',
      );
      logger.info('Dependency verification and package.json update complete.', 'verify-deps');
    } else {
      logger.info(`Dependency verification complete.`, 'verify-deps');
    }

  },
});
